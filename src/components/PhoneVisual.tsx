import React from "react";
import type { CameraStyle, PhoneColor } from "@/types/smartphone";

interface PhoneVisualProps {
  name: string;
  cameraStyle: CameraStyle;
  color: PhoneColor;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Renders a crisp, studio-lit smartphone hardware illustration (front + rear silhouette)
 * tailored to each phone's real camera module style and colorway. Loads instantly with zero external dependencies.
 */
export function PhoneVisual({
  name,
  cameraStyle,
  color,
  size = "md",
  className = "",
}: PhoneVisualProps) {
  const sizeClass =
    size === "sm"
      ? "h-16 w-14"
      : size === "lg"
      ? "h-64 w-56 sm:h-72 sm:w-64"
      : "h-44 w-40";

  const idSafe = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14);
  const screenGradId = `scr-${idSafe}-${size}-${color.hex.replace("#", "")}`;
  const backGradId = `bck-${idSafe}-${size}-${color.hex.replace("#", "")}`;

  return (
    <div
      className={`relative flex items-center justify-center select-none ${sizeClass} ${className}`}
      aria-label={`${name} in ${color.name}`}
    >
      <svg
        viewBox="0 0 180 210"
        className="h-full w-full drop-shadow-[0_14px_22px_rgba(15,23,42,0.14)]"
        role="img"
        aria-label={name}
      >
        <defs>
          <linearGradient id={screenGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color.wallpaperFrom} />
            <stop offset="100%" stopColor={color.wallpaperTo} />
          </linearGradient>
          <linearGradient id={backGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color.hex} />
            <stop offset="55%" stopColor={color.hex} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.28" />
          </linearGradient>
        </defs>

        {/* Ground studio shadow */}
        <ellipse cx="90" cy="196" rx="64" ry="8" fill="#0f172a" opacity="0.09" />

        {/* Back chassis (right, slightly behind) */}
        <g transform="translate(68, 12)">
          <rect
            x="0"
            y="0"
            width="92"
            height="176"
            rx="16"
            fill={color.frameHex}
          />
          <rect
            x="2.5"
            y="2.5"
            width="87"
            height="171"
            rx="14"
            fill={`url(#${backGradId})`}
          />
          {/* Subtle glass highlight streak */}
          <path
            d="M12 6 L38 6 L12 96 Z"
            fill="#ffffff"
            opacity="0.11"
          />

          {/* Camera island by brand style */}
          {cameraStyle === "iphone-pro" && (
            <g transform="translate(10, 12)">
              <rect width="38" height="39" rx="10" fill={color.frameHex} opacity="0.65" />
              <circle cx="11" cy="11" r="6.5" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
              <circle cx="11" cy="11" r="2.6" fill="#1e3a8a" />
              <circle cx="11" cy="28" r="6.5" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
              <circle cx="11" cy="28" r="2.6" fill="#1e3a8a" />
              <circle cx="27" cy="19.5" r="6.5" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
              <circle cx="27" cy="19.5" r="2.6" fill="#1e3a8a" />
              <circle cx="27" cy="8.5" r="2.2" fill="#fef3c7" />
              <circle cx="27" cy="30.5" r="2.2" fill="#1e293b" />
            </g>
          )}

          {cameraStyle === "samsung-triple" && (
            <g transform="translate(11, 13)">
              <circle cx="10" cy="9" r="7" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx="10" cy="9" r="2.8" fill="#1d4ed8" />
              <circle cx="10" cy="27" r="7" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx="10" cy="27" r="2.8" fill="#1d4ed8" />
              <circle cx="10" cy="45" r="7" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx="10" cy="45" r="2.8" fill="#1d4ed8" />
              <circle cx="25" cy="18" r="4" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
              <circle cx="25" cy="31" r="2" fill="#fef3c7" />
            </g>
          )}

          {(cameraStyle === "oneplus-ring" || cameraStyle === "vivo-circle") && (
            <g transform="translate(22, 14)">
              <circle
                cx="24"
                cy="24"
                r="22"
                fill="#0f172a"
                stroke="#94a3b8"
                strokeWidth="2"
              />
              <circle cx="24" cy="24" r="18.5" fill="#1e293b" />
              <circle cx="16" cy="17" r="5.5" fill="#020617" stroke="#64748b" strokeWidth="1" />
              <circle cx="16" cy="17" r="2.1" fill="#38bdf8" />
              <circle cx="32" cy="17" r="5.5" fill="#020617" stroke="#64748b" strokeWidth="1" />
              <circle cx="32" cy="17" r="2.1" fill="#2563eb" />
              <circle cx="16" cy="31" r="5.5" fill="#020617" stroke="#64748b" strokeWidth="1" />
              <circle cx="32" cy="31" r="3.4" fill="#fef3c7" />
            </g>
          )}

          {cameraStyle === "pixel-bar" && (
            <g transform="translate(8, 22)">
              <rect width="76" height="22" rx="11" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.2" />
              <rect x="6" y="4" width="44" height="14" rx="7" fill="#1e293b" />
              <circle cx="16" cy="11" r="5" fill="#020617" stroke="#64748b" strokeWidth="1" />
              <circle cx="16" cy="11" r="1.8" fill="#38bdf8" />
              <circle cx="29" cy="11" r="4.8" fill="#020617" stroke="#64748b" strokeWidth="1" />
              <circle cx="41" cy="11" r="4.2" fill="#020617" stroke="#64748b" strokeWidth="1" />
              <circle cx="62" cy="11" r="3" fill="#fef3c7" />
            </g>
          )}

          {cameraStyle === "xiaomi-square" && (
            <g transform="translate(10, 12)">
              <rect width="38" height="38" rx="9" fill="#0f172a" stroke="#64748b" strokeWidth="1.2" />
              <circle cx="11.5" cy="11.5" r="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.9" />
              <circle cx="11.5" cy="11.5" r="2.2" fill="#38bdf8" />
              <circle cx="26.5" cy="11.5" r="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.9" />
              <circle cx="26.5" cy="11.5" r="2.2" fill="#2563eb" />
              <circle cx="11.5" cy="26.5" r="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.9" />
              <circle cx="26.5" cy="26.5" r="3" fill="#fef3c7" />
            </g>
          )}

          {cameraStyle === "nothing-glyph" && (
            <g>
              {/* Subtle glyph LED arcs */}
              <circle cx="46" cy="40" r="24" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.65" strokeDasharray="34 18" />
              <circle cx="46" cy="40" r="17" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx="40" cy="36" r="4.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.8" />
              <circle cx="52" cy="36" r="4.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.8" />
              <circle cx="46" cy="47" r="4.8" fill="#1e293b" stroke="#cbd5e1" strokeWidth="0.8" />
              <line x1="46" y1="108" x2="46" y2="146" stroke="#ffffff" strokeWidth="2.2" opacity="0.7" strokeLinecap="round" />
            </g>
          )}

          {cameraStyle === "moto-minimal" && (
            <g transform="translate(10, 12)">
              <rect width="34" height="40" rx="10" fill={color.frameHex} opacity="0.7" />
              <circle cx="11" cy="11" r="5.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
              <circle cx="11" cy="28" r="5.5" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
              <circle cx="24" cy="19" r="4" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.8" />
              <circle cx="24" cy="29" r="1.8" fill="#fef3c7" />
            </g>
          )}

          {(cameraStyle === "dual-vertical" || cameraStyle === "pill-vertical") && (
            <g transform="translate(11, 13)">
              <rect width="24" height="50" rx="12" fill="#0f172a" opacity="0.85" />
              <circle cx="12" cy="13" r="6.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
              <circle cx="12" cy="13" r="2.2" fill="#38bdf8" />
              <circle cx="12" cy="33" r="6.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
              <circle cx="12" cy="33" r="2.2" fill="#2563eb" />
              <circle cx="31" cy="23" r="2.2" fill="#fef3c7" />
            </g>
          )}

          {/* Subtle minimal brand mark bar */}
          <rect x="34" y="138" width="24" height="2.4" rx="1.2" fill="#ffffff" opacity="0.28" />
        </g>

        {/* Front display chassis (left, overlapping cleanly) */}
        <g transform="translate(18, 18)">
          <rect
            x="0"
            y="0"
            width="92"
            height="174"
            rx="16"
            fill="#0f172a"
            stroke={color.frameHex}
            strokeWidth="2.2"
          />
          <rect
            x="4"
            y="4"
            width="84"
            height="166"
            rx="12.5"
            fill={`url(#${screenGradId})`}
          />
          {/* Elegant wallpaper geometric glow */}
          <circle cx="72" cy="126" r="46" fill="#60a5fa" opacity="0.28" />
          <circle cx="18" cy="60" r="34" fill="#ffffff" opacity="0.12" />
          {/* Clock readout */}
          <text
            x="46"
            y="48"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="18"
            fontWeight="700"
            fontFamily="system-ui, sans-serif"
            opacity="0.94"
          >
            10:08
          </text>
          <text
            x="46"
            y="60"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="6"
            fontWeight="500"
            fontFamily="system-ui, sans-serif"
            opacity="0.72"
          >
            SmartCompare
          </text>
          {/* Punch-hole or Dynamic Island */}
          {cameraStyle === "iphone-pro" ? (
            <rect x="33" y="9" width="26" height="7" rx="3.5" fill="#020617" />
          ) : (
            <circle cx="46" cy="11.5" r="2.7" fill="#020617" />
          )}
          {/* Home indicator */}
          <rect x="31" y="162" width="30" height="2.4" rx="1.2" fill="#ffffff" opacity="0.65" />
          {/* Glass reflection */}
          <path d="M12 6 L48 6 L12 108 Z" fill="#ffffff" opacity="0.08" />
        </g>
      </svg>
    </div>
  );
}
