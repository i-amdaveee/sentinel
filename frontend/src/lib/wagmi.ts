import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { baseSepolia } from "wagmi/chains";

export const wagmiConfig = getDefaultConfig({
  appName: "Sentinel — Flash-Crash Circuit Breaker",
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "sentinel-demo",
  chains: [baseSepolia],
  ssr: true,
});
