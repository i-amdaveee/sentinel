import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#05070B",
          900: "#070A10",
          850: "#0A0E15",
          800: "#0C1119",
          750: "#111726",
        },
        accent: {
          DEFAULT: "#4C86FF",
          soft: "#8FB2FF",
          cyan: "#38E1D4",
        },
        mint: "#2FD8A8",
        coral: "#FF5D6E",
        amber: "#F5B759",
        mist: "#E8EEF9",
        muted: "#8493AA",
        faint: "#6B7A93",
      },
      fontFamily: {
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 rgba(255,255,255,0.04) inset, 0 24px 48px -24px rgba(0,0,0,0.9)",
        glow: "0 0 40px -8px rgba(76,134,255,0.5)",
      },
      animation: {
        "spin-slow": "spin 18s linear infinite",
        "spin-reverse": "spin 26s linear infinite reverse",
        float: "float 7s ease-in-out infinite",
        blink: "blink 1.1s steps(1) infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-7px)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
