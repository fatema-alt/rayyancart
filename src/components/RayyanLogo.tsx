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

  const brandName = config?.brand?.name || siteConfig.brand.name;
  const nameHighlight = config?.brand?.nameHighlight ?? siteConfig.brand.nameHighlight;
  const logoImage = config?.brand?.logoImage || siteConfig.brand.logoImage;
  const currentTagline = config?.brand?.tagline || t?.navbar?.tagline || siteConfig.brand.tagline;

  const iconBoxSize =
    size === "sm" ? "w-8 h-8 rounded-lg p-1.5" : size === "lg" ? "w-12 h-12 rounded-2xl p-2.5" : "w-10 h-10 rounded-xl p-2";
  const iconSvgSize = size === "sm" ? "w-4 h-4" : size === "lg" ? "w-7 h-7" : "w-5 h-5";
  const textTitleSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-xl sm:text-2xl";
  const taglineSize = size === "sm" ? "text-[8px]" : size === "lg" ? "text-[10px]" : "text-[9px]";

  return (
    <div className={`flex items-center gap-2.5 group select-none ${className}`}>
      {logoImage ? (
        <div className="relative h-10 w-auto">
          <Image
            src={logoImage}
            alt={brandName}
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
                ? "bg-white/10 border border-white/15 text-stone-100"
                : "bg-stone-900 border border-stone-900 text-stone-50"
            }`}
          >
            <RayyanCartIcon
              className={iconSvgSize}
              sparkleColor={isDark ? "#E5A93C" : "#D97706"}
              wheelColor={isDark ? "#E5A93C" : "#F5F2EC"}
              wheelBorder={isDark ? "#E5A93C" : "#D97706"}
            />
          </div>

          <div className="text-left leading-none">
            <div
              className={`${textTitleSize} font-semibold tracking-tight flex items-center leading-none ${
                isDark ? "text-stone-100" : "text-stone-900"
              }`}
            >
              <span className="tracking-tight">{brandName}</span>
              {nameHighlight && (
                <span className={`ml-1 font-semibold ${isDark ? "text-[#E5A93C]" : "text-amber-700"}`}>
                  {nameHighlight}
                </span>
              )}
            </div>
            {showTagline && currentTagline && (
              <div
                className={`${taglineSize} font-medium tracking-normal mt-1 ${
                  isDark ? "text-stone-400" : "text-stone-500"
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
