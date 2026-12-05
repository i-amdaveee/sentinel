"use client";

import { useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Menu, X } from "lucide-react";
import { SentinelWordmark } from "./Logo";

const NAV = [
  { label: "How it works", href: "#how" },
  { label: "Telemetry", href: "#telemetry" },
  { label: "Control", href: "#control" },
  { label: "Contracts", href: "#contracts" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50">
      <div className="absolute inset-0 border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <SentinelWordmark />

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="mono text-[10px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-mist"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 sm:flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="status-ping bg-mint" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
            </span>
            <span className="mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Base Sepolia
            </span>
          </span>

          <ConnectButton showBalance={false} chainStatus="none" accountStatus="avatar" />

          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted transition-colors hover:text-mist lg:hidden"
          >
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="relative border-t border-white/[0.06] bg-ink-950/95 backdrop-blur-xl lg:hidden"
        >
          <nav className="mx-auto flex max-w-6xl flex-col px-4 py-3 sm:px-6">
            {NAV.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="mono flex items-center justify-between rounded-lg px-2 py-3 text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:bg-white/[0.03] hover:text-mist"
              >
                {item.label}
                <span aria-hidden="true" className="text-faint">
                  &rarr;
                </span>
              </a>
            ))}
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-white/[0.06] px-3 py-2 sm:hidden">
              <span className="relative flex h-1.5 w-1.5">
                <span className="status-ping bg-mint" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
              </span>
              <span className="mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Base Sepolia
              </span>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
