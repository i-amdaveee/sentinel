"use client";

import { useId } from "react";

interface LogoProps {
  size?: number;
  className?: string;
}

export function SentinelLogo({ size = 40, className = "" }: LogoProps) {
  const uid = useId().replace(/[:]/g, "");
  const grad = `sg-${uid}`;
  const glow = `sglow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={grad} x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A9C6FF" />
          <stop offset="0.5" stopColor="#4C86FF" />
          <stop offset="1" stopColor="#38E1D4" />
        </linearGradient>
        <filter id={glow} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        d="M24 3.5 41 10.5v12.2c0 10.6-6.9 18.9-17 22.3C13.9 41.6 7 33.3 7 22.7V10.5L24 3.5Z"
        fill="rgba(76,134,255,0.07)"
        stroke={`url(#${grad})`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M24 8.2 36.5 13.3v9.3c0 7.8-5.1 14-12.5 16.5C16.6 36.6 11.5 30.4 11.5 22.6v-9.3L24 8.2Z"
        stroke="rgba(255,255,255,0.10)"
        strokeWidth="1"
      />
      <ellipse
        cx="24"
        cy="23"
        rx="8.6"
        ry="5.2"
        stroke="#E8EEF9"
        strokeWidth="1.4"
        filter={`url(#${glow})`}
      />
      <circle cx="24" cy="23" r="3" fill="#4C86FF" />
      <circle cx="24" cy="23" r="1.3" fill="#05070B" />
      <circle cx="25.1" cy="21.9" r="0.6" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}

export function SentinelWordmark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <SentinelLogo size={34} />
      <div className="leading-none">
        <span className="block font-display text-[15px] font-semibold tracking-[0.24em] text-mist">
          SENTINEL
        </span>
        <span className="mono mt-1 block text-[7px] uppercase tracking-[0.32em] text-faint">
          Autonomous defense
        </span>
      </div>
    </div>
  );
}
