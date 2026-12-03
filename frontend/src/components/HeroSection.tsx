"use client";

import { SentinelLogo } from "./Logo";
import { Shield, Eye, Zap } from "lucide-react";

export function HeroSection() {
  return (
    <div className="relative mb-8 overflow-hidden rounded-2xl border border-blue-mid/20 bg-gradient-to-br from-blue-deep/40 via-noir to-noir px-6 py-8 sm:px-10 sm:py-10">
      {/* Background glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-mid/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-dark-azure/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <SentinelLogo size={48} className="animate-float" />
            <div>
              <h1 className="text-2xl font-bold tracking-wide text-white sm:text-3xl">
                Sentinel
              </h1>
              <p className="text-xs font-medium text-blue-light/70 tracking-widest uppercase">
                Flash-Crash Circuit Breaker
              </p>
            </div>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ocean">
            A reactive on-chain guardian that watches the price feed and automatically pauses the vault when a flash crash is detected — powered by the Reactive Network.
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
          {[
            { icon: Eye, label: "Always watching" },
            { icon: Shield, label: "Auto circuit break" },
            { icon: Zap, label: "Reactive Network" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 rounded-full border border-blue-mid/20 bg-blue-deep/20 px-3 py-1.5 text-xs font-medium text-blue-light"
            >
              <Icon size={12} />
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
