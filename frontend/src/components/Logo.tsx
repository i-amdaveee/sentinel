"use client";

interface LogoProps {
  size?: number;
  className?: string;
}

export function SentinelLogo({ size = 40, className = "" }: LogoProps) {
  const id = `grad-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#03195b" />
          <stop offset="45%" stopColor="#1951fc" />
          <stop offset="100%" stopColor="#cbe9fd" />
        </linearGradient>
        <filter id={`glow-${size}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Shield body */}
      <path
        d="M24 3L5 11v13c0 11.05 8.15 21.37 19 23.95C34.85 45.37 43 35.05 43 24V11L24 3z"
        fill={`url(#${id})`}
        opacity="0.95"
      />

      {/* Shield inner highlight */}
      <path
        d="M24 7L9 14v10c0 8.5 6.3 16.5 15 18.5C32.7 40.5 39 32.5 39 24V14L24 7z"
        fill="rgba(255,255,255,0.06)"
      />

      {/* Eye outline */}
      <ellipse
        cx="24"
        cy="24"
        rx="9"
        ry="5.5"
        stroke="white"
        strokeWidth="1.5"
        fill="none"
        filter={`url(#glow-${size})`}
        opacity="0.9"
      />

      {/* Iris */}
      <circle cx="24" cy="24" r="3.2" fill="white" opacity="0.95" />

      {/* Pupil */}
      <circle cx="24" cy="24" r="1.4" fill="#1951fc" />

      {/* Eye glint */}
      <circle cx="25.2" cy="22.8" r="0.6" fill="white" opacity="0.8" />
    </svg>
  );
}

export function SentinelWordmark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <SentinelLogo size={36} />
      <span
        className="text-xl font-bold tracking-wide"
        style={{
          background: "linear-gradient(90deg, #ffffff 0%, #cbe9fd 60%, #3781fc 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        SENTINEL
      </span>
    </div>
  );
}
