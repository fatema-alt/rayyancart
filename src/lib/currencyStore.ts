"use client";

import { useState, useEffect } from "react";

export type CountryCode = "BGD" | "AUS" | "CA" | "GER" | "SIN" | "UAE" | "UK" | "USA" | string;

export interface CountryConfig {
  code: CountryCode;
  name: string;
  currency: string;
  symbol: string;
  flag: string;
  phonePrefix: string;
  rateAgainstBdt: number;
  deliveryFee: number;
  deliveryFeeBdt: number;
  deliveryCourier: string;
  deliveryTime: string;
  advanceFeeNotice: string;
}

export const COUNTRIES: Record<string, CountryConfig> = {
  BGD: {
    code: "BGD",
    name: "Bangladesh",
    currency: "BDT",
    symbol: "৳",
    flag: "🇧🇩",
    phonePrefix: "+880",
    rateAgainstBdt: 1,
    deliveryFee: 70,
    deliveryFeeBdt: 70,
    deliveryCourier: "Steadfast & Pathao Courier",
    deliveryTime: "24-48 hours",
    advanceFeeNotice: "Pay only ৳70 Advance Delivery Fee to confirm order. Rest in Cash!",
  },
  AUS: {
    code: "AUS",
    name: "Australia",
    currency: "AUD",
    symbol: "A$",
    flag: "🇦🇺",
    phonePrefix: "+61",
    rateAgainstBdt: 80,
    deliveryFee: 35,
    deliveryFeeBdt: 2800,
    deliveryCourier: "Australia Post & DHL Express",
    deliveryTime: "5-7 business days",
    advanceFeeNotice: "Australia Express: Pay A$35 advance delivery to confirm dispatch!",
  },
  CA: {
    code: "CA",
    name: "Canada",
    currency: "CAD",
    symbol: "C$",
    flag: "🇨🇦",
    phonePrefix: "+1",
    rateAgainstBdt: 88,
    deliveryFee: 32,
    deliveryFeeBdt: 2816,
    deliveryCourier: "Canada Post & FedEx Express",
    deliveryTime: "5-7 business days",
    advanceFeeNotice: "Canada Express: Pay C$32 advance delivery to confirm dispatch!",
  },
  GER: {
    code: "GER",
    name: "Germany (Europe)",
    currency: "EUR",
    symbol: "€",
    flag: "🇩🇪",
    phonePrefix: "+49",
    rateAgainstBdt: 130,
    deliveryFee: 24,
    deliveryFeeBdt: 3120,
    deliveryCourier: "DHL European Express",
    deliveryTime: "5-7 business days",
    advanceFeeNotice: "Europe Express: Pay €24 advance delivery to confirm dispatch!",
  },
  SIN: {
    code: "SIN",
    name: "Singapore",
    currency: "SGD",
    symbol: "S$",
    flag: "🇸🇬",
    phonePrefix: "+65",
    rateAgainstBdt: 90,
    deliveryFee: 28,
    deliveryFeeBdt: 2520,
    deliveryCourier: "Singapore Post & DHL Express",
    deliveryTime: "3-5 business days",
    advanceFeeNotice: "Singapore Express: Pay S$28 advance delivery to confirm dispatch!",
  },
  UAE: {
    code: "UAE",
    name: "United Arab Emirates",
    currency: "AED",
    symbol: "AED ",
    flag: "🇦🇪",
    phonePrefix: "+971",
    rateAgainstBdt: 32.7,
    deliveryFee: 85,
    deliveryFeeBdt: 2780,
    deliveryCourier: "Aramex & DHL Express Gulf",
    deliveryTime: "3-5 business days",
    advanceFeeNotice: "UAE Express: Pay AED 85 advance delivery to confirm dispatch!",
  },
  UK: {
    code: "UK",
    name: "United Kingdom",
    currency: "GBP",
    symbol: "£",
    flag: "🇬🇧",
    phonePrefix: "+44",
    rateAgainstBdt: 152,
    deliveryFee: 20,
    deliveryFeeBdt: 3040,
    deliveryCourier: "Royal Mail & DHL International",
    deliveryTime: "4-6 business days",
    advanceFeeNotice: "UK Express: Pay £20 advance delivery to confirm dispatch!",
  },
  USA: {
    code: "USA",
    name: "United States",
    currency: "USD",
    symbol: "$",
    flag: "🇺🇸",
    phonePrefix: "+1",
    rateAgainstBdt: 120,
    deliveryFee: 25,
    deliveryFeeBdt: 3000,
    deliveryCourier: "DHL Express & FedEx Worldwide",
    deliveryTime: "5-7 business days",
    advanceFeeNotice: "USA Express: Pay $25 advance delivery to confirm dispatch!",
  },
};

export let COUNTRY_LIST: CountryConfig[] = Object.values(COUNTRIES);

export function registerDynamicCountries(list: CountryConfig[]) {
  if (!Array.isArray(list) || list.length === 0) return;
  const map: Record<string, CountryConfig> = {};
  list.forEach((c) => {
    map[c.code] = c;
    COUNTRIES[c.code] = c;
  });
  COUNTRY_LIST = list;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("countries-registry-updated"));
  }
}

export type Currency = "BDT" | "USD" | "GBP" | "AUD" | "CAD" | "EUR" | "SGD" | "AED" | string;

export const BDT_TO_USD_RATE = 120;
const COUNTRY_KEY = "rayyancart_selected_country";
const CURRENCY_KEY = "rayyancart_selected_currency";

export function getStoredCountry(): CountryCode {
  if (typeof window === "undefined") return "BGD";
  try {
    const val = localStorage.getItem(COUNTRY_KEY);
    if (val && COUNTRIES[val]) return val;
    const legacyCurr = localStorage.getItem(CURRENCY_KEY);
    if (legacyCurr === "USD") return "USA";
    return "BGD";
  } catch {
    return "BGD";
  }
}

export function setGlobalCountry(countryCode: CountryCode) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(COUNTRY_KEY, countryCode);
    const cfg = COUNTRIES[countryCode] || COUNTRIES.BGD;
    localStorage.setItem(CURRENCY_KEY, cfg.currency);
    window.dispatchEvent(new Event("country-updated"));
    window.dispatchEvent(new Event("currency-updated"));
  } catch {}
}

export function formatPrice(bdtAmount: number, countryCode: CountryCode = "BGD"): string {
  const cfg = COUNTRIES[countryCode] || COUNTRIES.BGD;
  if (cfg.code === "BGD" || cfg.currency === "BDT") {
    return `${cfg.symbol}${Math.round(bdtAmount).toLocaleString("en-US")}`;
  }
  const foreignVal = bdtAmount / (cfg.rateAgainstBdt || 1);
  const numStr = foreignVal < 100 ? foreignVal.toFixed(2) : Math.round(foreignVal).toLocaleString("en-US");
  return `${cfg.symbol}${numStr}`;
}

export function formatAdvanceFee(countryCode: CountryCode = "BGD", overrideBdt?: number): string {
  const cfg = COUNTRIES[countryCode] || COUNTRIES.BGD;
  if (overrideBdt !== undefined && (cfg.code === "BGD" || cfg.currency === "BDT")) {
    return `${cfg.symbol}${Math.round(overrideBdt)}`;
  }
  return `${cfg.symbol}${cfg.deliveryFee}`;
}

export function getStoredCurrency(): Currency {
  const country = getStoredCountry();
  return COUNTRIES[country]?.currency || "BDT";
}

export function setGlobalCurrency(currency: Currency) {
  const match = COUNTRY_LIST.find((c) => c.currency === currency);
  if (match) {
    setGlobalCountry(match.code);
  } else {
    setGlobalCountry("BGD");
  }
}

export function useCurrency() {
  const [country, setCountryState] = useState<CountryCode>("BGD");
  const [mounted, setMounted] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    setMounted(true);
    setCountryState(getStoredCountry());

    const handleUpdate = () => setCountryState(getStoredCountry());
    const handleRegistry = () => setTick((t) => t + 1);

    window.addEventListener("country-updated", handleUpdate);
    window.addEventListener("currency-updated", handleUpdate);
    window.addEventListener("countries-registry-updated", handleRegistry);
    return () => {
      window.removeEventListener("country-updated", handleUpdate);
      window.removeEventListener("currency-updated", handleUpdate);
      window.removeEventListener("countries-registry-updated", handleRegistry);
    };
  }, []);

  const config = COUNTRIES[country] || COUNTRIES.BGD;

  return {
    country,
    countryConfig: config,
    countries: COUNTRY_LIST,
    currency: config.currency as Currency,
    isMounted: mounted,
    isBD: country === "BGD",
    isInternational: country !== "BGD",
    setCountry: (code: CountryCode) => {
      setCountryState(code);
      setGlobalCountry(code);
    },
    setCurrency: (c: Currency) => {
      setGlobalCurrency(c);
      setCountryState(getStoredCountry());
    },
    format: (bdtAmount: number) => formatPrice(bdtAmount, country),
    formatAdvance: (overrideBdt?: number) => formatAdvanceFee(country, overrideBdt),
  };
}
