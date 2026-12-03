"use client";

import { ExternalLink } from "lucide-react";
import { ADDRESSES } from "@/lib/contracts";

const contracts = [
  {
    label: "PriceFeed",
    address: ADDRESSES.priceFeed,
    network: "Base Sepolia",
    explorer: `https://sepolia.basescan.org/address/${ADDRESSES.priceFeed}`,
    color: "text-blue-light",
  },
  {
    label: "GuardedVault",
    address: ADDRESSES.vault,
    network: "Base Sepolia",
    explorer: `https://sepolia.basescan.org/address/${ADDRESSES.vault}`,
    color: "text-emerald-400",
  },
  {
    label: "CrashBreaker",
    address: ADDRESSES.crashBreaker,
    network: "Reactive Lasna",
    explorer: `https://lasna.reactscan.net/address/${ADDRESSES.crashBreaker}`,
    color: "text-purple-400",
  },
];

function short(addr: string) {
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

export function ContractChips() {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {contracts.map((c) => (
        <a
          key={c.label}
          href={c.explorer}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full border border-white/10 bg-onyx px-3 py-1.5 text-xs transition hover:border-white/20 hover:bg-charcoal"
        >
          <span className="text-ocean">{c.label}</span>
          <span className={`font-mono ${c.color}`}>{short(c.address)}</span>
          <span className="text-ocean/50">{c.network}</span>
          <ExternalLink size={10} className="text-ocean/40" />
        </a>
      ))}
    </div>
  );
}
