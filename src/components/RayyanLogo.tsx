"use client";

import React from "react";
import Image from "next/image";
import { siteConfig } from "@/config/siteConfig";
import { useTranslation } from "@/lib/i18n";
import { useStoreConfig } from "@/context/StoreConfigContext";

interface RayyanLogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

export function splitBrandTitle(
  name: string,
  highlight?: string | null
): { base: string; accent: string } {
  const cleanName = (name || "RayyanCart").trim();
  const cleanHighlight = (highlight || "").trim();

  if (!cleanHighlight) {
    if (cleanName.toLowerCase().endsWith("cart") && cleanName.length > 4) {
      return {
        base: cleanName.slice(0, -4),
        accent: cleanName.slice(-4),
      };
    }
    return { base: cleanName, accent: "" };
  }

  if (cleanName.toLowerCase().endsWith(cleanHighlight.toLowerCase())) {
    const idx = cleanName.length - cleanHighlight.length;
    if (idx > 0) {
      return {
        base: cleanName.slice(0, idx).trim(),
        accent: cleanName.slice(idx),
      };
    }
    return { base: cleanName, accent: "" };
  }

  return { base: cleanName, accent: cleanHighlight };
}

export function RayyanCartIcon({
  className = "w-6 h-6",
  sparkleColor = "#FBBF24",
  wheelColor = "#F59E0B",
  wheelBorder = "#FEF08A",
}: {
  className?: string;
  sparkleColor?: string;
  wheelColor?: string;
  wheelBorder?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Store Logo Mark"
    >
      <path
        d="M4 8H9L13.5 24H31L35 12H11"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 13L23.2 16.2L26.5 17.5L23.2 18.8L22 22L20.8 18.8L17.5 17.5L20.8 16.2L22 13Z"
        fill={sparkleColor}
      />
      <circle
        cx="15.5"
        cy="30.5"
        r="3"
        fill={wheelColor}
        stroke={wheelBorder}
        strokeWidth="1.2"
      />
      <circle
        cx="28.5"
        cy="30.5"
        r="3"
        fill={wheelColor}
        stroke={wheelBorder}
        strokeWidth="1.2"
      />
    </svg>
  );
}

export default function RayyanLogo({
  variant = "dark",
  size = "md",
  showTagline = true,
  className = "",
}: RayyanLogoProps) {
  const isDark = variant === "dark";
  const { t } = useTranslation();
  const { config } = useStoreConfig();

  const rawBrandName = config?.brand?.name || siteConfig.brand.name;
  const rawHighlight = config?.brand?.nameHighlight ?? siteConfig.brand.nameHighlight;
  const { base, accent } = splitBrandTitle(rawBrandName, rawHighlight);

  const logoImage = config?.brand?.logoImage || siteConfig.brand.logoImage;
  const currentTagline = config?.brand?.tagline || t?.navbar?.tagline || siteConfig.brand.tagline;

  const iconBoxSize =
    size === "sm" ? "w-8 h-8 rounded-lg p-1.5" : size === "lg" ? "w-12 h-12 rounded-2xl p-2.5" : "w-10 h-10 rounded-xl p-2";
  const iconSvgSize = size === "sm" ? "w-4 h-4" : size === "lg" ? "w-7 h-7" : "w-5 h-5";
  const textTitleSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl sm:text-2xl";
  const taglineSize = size === "sm" ? "text-[9px]" : size === "lg" ? "text-[11px]" : "text-[10px]";

  return (
    <div className={`flex items-center gap-2.5 group select-none ${className}`}>
      {logoImage ? (
        <div className="relative h-10 w-auto">
          <Image
            src={logoImage}
            alt={rawBrandName}
            width={140}
            height={40}
            className="h-9 w-auto object-contain"
          />
        </div>
      ) : (
        <>
          <div
            className={`${iconBoxSize} flex items-center justify-center transition-colors duration-150 ${
              isDark
                ? "bg-[#240046] border border-amber-400/35 text-white"
                : "bg-[#240046] border border-[#240046] text-white"
            }`}
          >
            <RayyanCartIcon className={iconSvgSize} />
          </div>

          <div className="text-left leading-none">
            <div
              className={`${textTitleSize} font-semibold tracking-tight flex items-center leading-none ${
                isDark ? "text-white" : "text-[#240046]"
              }`}
            >
              <span>{base}</span>
              {accent && (
                <span className={`font-semibold ${isDark ? "text-amber-400" : "text-amber-600"}`}>
                  {accent}
                </span>
              )}
            </div>
            {showTagline && currentTagline && (
              <div
                className={`${taglineSize} font-medium mt-1 ${
                  isDark ? "text-purple-200/70" : "text-purple-800/70"
                }`}
              >
                {currentTagline}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
