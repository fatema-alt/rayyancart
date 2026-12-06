const SECRET =
  process.env.AUTH_SECRET ||
  (process.env.NODE_ENV === "production"
    ? ""
    : "rayyancart_dev_only_ephemeral_secret_2026");

if (process.env.NODE_ENV === "production" && !process.env.AUTH_SECRET) {
  console.warn("[AUTH] WARNING: AUTH_SECRET environment variable is not set in production!");
}

function getEffectiveSecret(): string {
  if (SECRET) return SECRET;
  throw new Error("AUTH_SECRET environment variable must be set in production.");
}

export function normalizePhone(raw: string): string {
  const trimmed = String(raw || "").trim();
  const digits = trimmed.replace(/[^0-9]/g, "");
  if (digits.startsWith("880") && digits.length >= 13) return "0" + digits.slice(3);
  if (digits.length === 10 && digits.startsWith("1")) return "0" + digits;
  if (digits.length === 11 && digits.startsWith("01")) return digits;
  return trimmed;
}

export function getLast10Digits(raw: string): string | null {
  const digits = String(raw || "").replace(/[^0-9]/g, "");
  if (digits.length < 8) return null;
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function toBase64Url(str: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str).toString("base64url");
  }
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "base64url").toString("utf-8");
  }
  const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  return atob(base64);
}

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getCryptoKey(secret: string) {
  const enc = new TextEncoder();
  return await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

// ======================== ADMIN SESSIONS ========================
export async function createAdminToken(payload: { username: string; role: string }): Promise<string> {
  const enc = new TextEncoder();
  const data = JSON.stringify({
    ...payload,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    iat: Date.now(),
  });
  const dataB64 = toBase64Url(data);
  const key = await getCryptoKey(getEffectiveSecret());
  const sigBuffer = await crypto.subtle.sign("HMAC", key, enc.encode(dataB64));
  const sigHex = bufferToHex(sigBuffer);
  return `${dataB64}.${sigHex}`;
}

export async function verifyAdminToken(
  token: string | undefined | null
): Promise<{ username: string; role: string } | null> {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  try {
    const [dataB64, providedSigHex] = token.split(".");
    if (!dataB64 || !providedSigHex) return null;

    const enc = new TextEncoder();
    const key = await getCryptoKey(getEffectiveSecret());
    const expectedSigBuffer = await crypto.subtle.sign("HMAC", key, enc.encode(dataB64));
    const expectedSigHex = bufferToHex(expectedSigBuffer);

    // Constant-time length and value check
    if (expectedSigHex.length !== providedSigHex.length) return null;
    let match = true;
    for (let i = 0; i < expectedSigHex.length; i++) {
      if (expectedSigHex[i] !== providedSigHex[i]) {
        match = false;
      }
    }
    if (!match) return null;

    const dataJson = fromBase64Url(dataB64);
    const payload = JSON.parse(dataJson);

    if (!payload.exp || Date.now() > payload.exp) {
      return null; // Expired
    }

    return { username: payload.username, role: payload.role || "ADMIN" };
  } catch (err) {
    return null;
  }
}

// ======================== CUSTOMER SESSIONS ========================
export async function createCustomerToken(phone: string): Promise<string> {
  const enc = new TextEncoder();
  const data = JSON.stringify({
    phone: phone.trim(),
    exp: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
    iat: Date.now(),
  });
  const dataB64 = toBase64Url(data);
  const key = await getCryptoKey(getEffectiveSecret());
  const sigBuffer = await crypto.subtle.sign("HMAC", key, enc.encode(dataB64));
  const sigHex = bufferToHex(sigBuffer);
  return `${dataB64}.${sigHex}`;
}

export async function verifyCustomerToken(token: string | undefined | null): Promise<string | null> {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  try {
    const [dataB64, providedSigHex] = token.split(".");
    if (!dataB64 || !providedSigHex) return null;

    const enc = new TextEncoder();
    const key = await getCryptoKey(getEffectiveSecret());
    const expectedSigBuffer = await crypto.subtle.sign("HMAC", key, enc.encode(dataB64));
    const expectedSigHex = bufferToHex(expectedSigBuffer);

    if (expectedSigHex.length !== providedSigHex.length) return null;
    let match = true;
    for (let i = 0; i < expectedSigHex.length; i++) {
      if (expectedSigHex[i] !== providedSigHex[i]) {
        match = false;
      }
    }
    if (!match) return null;

    const dataJson = fromBase64Url(dataB64);
    const payload = JSON.parse(dataJson);

    if (!payload.exp || Date.now() > payload.exp) {
      return null;
    }

    return payload.phone || null;
  } catch {
    return null;
  }
}

// ======================== PASSWORD HASHING (PBKDF2 SHA-256) ========================
export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );
  const derivedKey = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt"]
  );
  const exported = await crypto.subtle.exportKey("raw", derivedKey);
  const saltHex = bufferToHex(salt.buffer);
  const hashHex = bufferToHex(exported);
  return `${saltHex}:${hashHex}`;
}

export async function verifyPassword(password: string, storedHash: string | null | undefined): Promise<boolean> {
  if (!storedHash) return false;
  if (!storedHash.includes(":")) {
    // Legacy plaintext support for existing database rows
    return password === storedHash;
  }
  try {
    const [saltHex, originalHashHex] = storedHash.split(":");
    if (!saltHex || !originalHashHex) return false;

    const saltBytes = new Uint8Array(
      saltHex.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))
    );

    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits", "deriveKey"]
    );
    const derivedKey = await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: saltBytes,
        iterations: 100000,
        hash: "SHA-256",
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      true,
      ["encrypt"]
    );
    const exported = await crypto.subtle.exportKey("raw", derivedKey);
    const computedHashHex = bufferToHex(exported);

    return computedHashHex === originalHashHex;
  } catch {
    return false;
  }
}

export async function hashOtpCode(phone: string, code: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await getCryptoKey(getEffectiveSecret());
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`${phone.trim()}:${code.trim()}`));
  return bufferToHex(sig);
}

export function generateRandomToken(byteLength = 24): string {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  return bufferToHex(bytes.buffer);
}
