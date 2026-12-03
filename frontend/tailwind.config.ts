import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        noir: "#000000",
        onyx: "#141414",
        charcoal: "#2B2B2B",
        midnight: "#122C4F",
        "dark-azure": "#00638E",
        ocean: "#5B88B2",
        "light-azure": "#BFD8E3",
        "blue-deep": "#03195b",
        "blue-mid": "#1951fc",
        "blue-bright": "#3781fc",
        "blue-light": "#cbe9fd",
        "pearl": "#FBF9E4",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #000000 0%, #004A6B 50%, #00638E 75%, #8CB9CC 100%)",
        "blue-gradient": "linear-gradient(135deg, #03195b 0%, #1951fc 60%, #cbe9fd 100%)",
        "card-gradient": "linear-gradient(145deg, #141414 0%, #1a1a2e 100%)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px #1951fc44, 0 0 10px #1951fc22" },
          "100%": { boxShadow: "0 0 20px #1951fc88, 0 0 40px #1951fc44" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      boxShadow: {
        "blue-glow": "0 0 20px rgba(25, 81, 252, 0.3)",
        "card": "0 4px 24px rgba(0,0,0,0.4)",
      },
    },
  },
  plugins: [],
};

export default config;
