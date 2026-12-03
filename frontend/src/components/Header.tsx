"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { SentinelWordmark } from "./Logo";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-black/80 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between">
          <SentinelWordmark />

          <div className="flex items-center gap-3">
            {/* Network badge */}
            <span className="hidden sm:flex items-center gap-1.5 rounded-full border border-blue-mid/30 bg-blue-deep/20 px-3 py-1 text-xs font-medium text-blue-light">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-bright animate-pulse" />
              Base Sepolia
            </span>

            <ConnectButton
              showBalance={false}
              chainStatus="none"
              accountStatus="avatar"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
