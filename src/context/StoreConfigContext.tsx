"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { PublicStorefrontBootstrap } from "@/lib/settingsStore";
import { registerDynamicCountries } from "@/lib/currencyStore";

interface StoreConfigContextValue {
  config: PublicStorefrontBootstrap | null;
  refreshConfig: () => Promise<void>;
}

const StoreConfigContext = createContext<StoreConfigContextValue>({
  config: null,
  refreshConfig: async () => {},
});

export function StoreConfigProvider({
  initialConfig,
  children,
}: {
  initialConfig: PublicStorefrontBootstrap;
  children: React.ReactNode;
}) {
  const [config, setConfig] = useState<PublicStorefrontBootstrap>(initialConfig);

  useEffect(() => {
    if (initialConfig?.currencies?.length) {
      registerDynamicCountries(initialConfig.currencies);
    }
  }, [initialConfig]);

  const refreshConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/storefront/config", { cache: "no-store" });
      if (res.ok) {
        const data: PublicStorefrontBootstrap = await res.json();
        setConfig(data);
        if (data?.currencies?.length) {
          registerDynamicCountries(data.currencies);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (config?.currencies?.length) {
      registerDynamicCountries(config.currencies);
    }
  }, [config]);

  return (
    <StoreConfigContext.Provider value={{ config, refreshConfig }}>
      {children}
    </StoreConfigContext.Provider>
  );
}

export function useStoreConfig() {
  return useContext(StoreConfigContext);
}
