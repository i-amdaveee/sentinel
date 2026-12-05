"use client";

import { Activity, ExternalLink, ShieldCheck, Zap } from "lucide-react";
import { ADDRESSES } from "@/lib/contracts";

const contracts = [
  {
    label: "PriceFeed",
    address: ADDRESSES.priceFeed,
    network: "Base Sepolia",
    explorer: `https://sepolia.basescan.org/address/${ADDRESSES.priceFeed}`,
    icon: Activity,
    tone: "text-accent",
    dot: "bg-accent",
  },
  {
    label: "GuardedVault",
    address: ADDRESSES.vault,
    network: "Base Sepolia",
    explorer: `https://sepolia.basescan.org/address/${ADDRESSES.vault}`,
    icon: ShieldCheck,
    tone: "text-mint",
    dot: "bg-mint",
  },
  {
    label: "CrashBreaker",
    address: ADDRESSES.crashBreaker,
    network: "Reactive Lasna",
    explorer: `https://lasna.reactscan.net/address/${ADDRESSES.crashBreaker}`,
    icon: Zap,
    tone: "text-accent-cyan",
    dot: "bg-accent-cyan",
  },
];

function short(addr: string) {
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

export function ContractChips() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {contracts.map((c) => {
        const Icon = c.icon;
        return (
          <a
            key={c.label}
            href={c.explorer}
            target="_blank"
            rel="noopener noreferrer"
            className="panel panel-interactive group flex flex-col gap-4 p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 ${c.tone}`}
                >
                  <Icon size={14} />
                </div>
                <span className="text-sm font-medium text-mist">{c.label}</span>
              </div>
              <ExternalLink
                size={13}
                className="text-faint transition-colors group-hover:text-accent"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="mono flex items-center gap-2 text-[11px] text-muted">
                <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
                {short(c.address)}
              </span>
              <span className="mono rounded-full border border-white/[0.08] px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-faint">
                {c.network}
              </span>
            </div>
          </a>
        );
      })}
    </div>
  );
}
