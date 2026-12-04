import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import { Header } from "@/components/Header";
import { SentinelWordmark } from "@/components/Logo";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const description =
  "A reactive on-chain guardian that auto-pauses a vault on flash crashes, powered by Reactive Network on Base Sepolia.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sentinel: Flash-Crash Circuit Breaker",
  description,
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: "Sentinel",
    title: "Sentinel: Flash-Crash Circuit Breaker",
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Sentinel: autonomous vault defense",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sentinel: Flash-Crash Circuit Breaker",
    description,
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="relative min-h-screen bg-ink-950 text-mist antialiased">
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(1100px_560px_at_12%_-8%,rgba(76,134,255,0.16),transparent_60%),radial-gradient(820px_460px_at_100%_0%,rgba(56,225,212,0.07),transparent_55%),radial-gradient(900px_600px_at_50%_115%,rgba(76,134,255,0.06),transparent_60%)]" />
          <div className="absolute inset-0 bg-grid" />
          <div className="absolute inset-0 bg-grain" />
        </div>

        <div className="relative z-10">
          <Providers>
            <Header />
            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">{children}</main>
            <footer className="mt-10 border-t border-white/[0.06]">
              <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
                <SentinelWordmark />
                <p className="mono text-center text-[10px] uppercase tracking-[0.18em] text-faint">
                  Reactive Omni Buildathon · Base Sepolia + Reactive Lasna
                </p>
              </div>
            </footer>
          </Providers>
        </div>
      </body>
    </html>
  );
}
