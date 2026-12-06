import test from "node:test";
import assert from "node:assert/strict";
import {
  createAdminToken,
  verifyAdminToken,
  createCustomerToken,
  verifyCustomerToken,
  hashPassword,
  verifyPassword,
  hashOtpCode,
  normalizePhone,
  getLast10Digits,
} from "../src/lib/auth";
import { checkRateLimit } from "../src/lib/rateLimit";
import { formatPrice, formatAdvanceFee } from "../src/lib/currencyStore";

test("Admin HMAC token signs, verifies, and rejects tampering", async () => {
  const token = await createAdminToken({ username: "superadmin", role: "SUPER_ADMIN" });
  const verified = await verifyAdminToken(token);
  assert.deepEqual(verified, { username: "superadmin", role: "SUPER_ADMIN" });

  // Tamper payload
  const [payload, sig] = token.split(".");
  const tamperedPayload = Buffer.from(
    JSON.stringify({ username: "attacker", role: "SUPER_ADMIN", exp: Date.now() + 60000 })
  ).toString("base64url");
  assert.equal(await verifyAdminToken(`${tamperedPayload}.${sig}`), null);

  // Tamper signature
  const flippedSig = (sig[0] === "a" ? "b" : "a") + sig.slice(1);
  assert.equal(await verifyAdminToken(`${payload}.${flippedSig}`), null);
  assert.equal(await verifyAdminToken("invalid-token"), null);
  assert.equal(await verifyAdminToken(null), null);
});

test("Customer HMAC token signs, verifies, and rejects tampering", async () => {
  const token = await createCustomerToken("01712345678");
  assert.equal(await verifyCustomerToken(token), "01712345678");
  assert.equal(await verifyCustomerToken(`${token}x`), null);
});

test("PBKDF2 password hashing verifies correct password and rejects wrong password", async () => {
  const hash = await hashPassword("StrongPass#2026");
  assert.ok(hash.includes(":"));
  assert.equal(await verifyPassword("StrongPass#2026", hash), true);
  assert.equal(await verifyPassword("WrongPass", hash), false);
  assert.equal(await verifyPassword("anything", null), false);
});

test("OTP hash isolates phone numbers and codes", async () => {
  const h1 = await hashOtpCode("1712345678", "123456");
  const h2 = await hashOtpCode("1712345678", "123456");
  const h3 = await hashOtpCode("1712345679", "123456");
  const h4 = await hashOtpCode("1712345678", "654321");
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.notEqual(h1, h4);
});

test("Phone normalization and getLast10Digits reject short/bypass strings", () => {
  assert.equal(normalizePhone("+8801712345678"), "01712345678");
  assert.equal(normalizePhone("8801712345678"), "01712345678");
  assert.equal(normalizePhone("1712345678"), "01712345678");
  assert.equal(normalizePhone("01712345678"), "01712345678");

  assert.equal(getLast10Digits("01712345678"), "1712345678");
  assert.equal(getLast10Digits("+8801712345678"), "1712345678");
  assert.equal(getLast10Digits("+12125551234"), "12125551234".slice(-10));
  // Short / malformed inputs must return null to block tracking bypasses
  assert.equal(getLast10Digits(""), null);
  assert.equal(getLast10Digits("a"), null);
  assert.equal(getLast10Digits("0"), null);
  assert.equal(getLast10Digits("1234567"), null);
});

test("Rate limiter enforces threshold and bounds bucket size", () => {
  const key = `test-rl-${Date.now()}`;
  for (let i = 0; i < 3; i++) {
    const r = checkRateLimit(key, 3, 60_000);
    assert.equal(r.allowed, true);
  }
  const blocked = checkRateLimit(key, 3, 60_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSec >= 1);

  // Bounded memory check
  for (let i = 0; i < 2500; i++) {
    checkRateLimit(`flood-${i}`, 5, 60_000);
  }
  const afterFlood = checkRateLimit("flood-check-final", 5, 60_000);
  assert.equal(afterFlood.allowed, true);
});

test("Currency formatting handles BDT and foreign currencies", () => {
  assert.equal(formatPrice(1250, "BGD"), "৳1,250");
  assert.equal(formatPrice(1200, "USA"), "$10.00");
  assert.equal(formatAdvanceFee("BGD", 70), "৳70");
  assert.equal(formatAdvanceFee("USA"), "$25");
});
