import type { Metadata } from "next";
import { Providers } from "./providers";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sentinel — Flash-Crash Circuit Breaker",
  description: "A reactive on-chain guardian that auto-pauses a vault on flash crashes, powered by Reactive Network on Base Sepolia.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-noir text-white antialiased">
        <Providers>
          <Header />
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
          <footer className="border-t border-white/5 py-6 text-center text-xs text-ocean/50">
            Sentinel · Reactive Omni Buildathon · Base Sepolia + Reactive Lasna
          </footer>
        </Providers>
      </body>
    </html>
  );
}
