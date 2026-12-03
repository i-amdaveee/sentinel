"use client";

import { useReadContract, useAccount } from "wagmi";
import { formatEther } from "viem";
import { ADDRESSES, PRICE_FEED_ABI, VAULT_ABI } from "@/lib/contracts";
import { RefreshCw } from "lucide-react";

interface StatsRowProps {
  onRefresh: () => void;
}

export function StatsRow({ onRefresh }: StatsRowProps) {
  const { address } = useAccount();

  const { data: price } = useReadContract({
    address: ADDRESSES.priceFeed,
    abi: PRICE_FEED_ABI,
    functionName: "currentPrice",
  });

  const { data: round } = useReadContract({
    address: ADDRESSES.priceFeed,
    abi: PRICE_FEED_ABI,
    functionName: "round",
  });

  const { data: paused } = useReadContract({
    address: ADDRESSES.vault,
    abi: VAULT_ABI,
    functionName: "paused",
  });

  const { data: balance } = useReadContract({
    address: ADDRESSES.vault,
    abi: VAULT_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const isActive = paused === false;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-ocean">Overview</h2>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-onyx px-3 py-1.5 text-xs text-ocean transition hover:border-blue-mid/40 hover:text-white active:scale-95"
        >
          <RefreshCw size={11} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* Price */}
        <div className="gradient-border p-4">
          <p className="mb-1 text-xs text-ocean">Current Price</p>
          <p className="text-2xl font-bold text-white count-up">
            {price !== undefined ? price.toString() : "—"}
          </p>
          <p className="mt-1 text-xs text-charcoal">Round {round?.toString() ?? "—"}</p>
        </div>

        {/* Vault status */}
        <div className="gradient-border p-4">
          <p className="mb-1 text-xs text-ocean">Vault Status</p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`h-2.5 w-2.5 rounded-full ${isActive ? "bg-emerald-400 pulse-green" : "bg-red-500 pulse-red"}`}
            />
            <span className={`text-sm font-bold ${isActive ? "text-emerald-400" : "text-red-400"}`}>
              {paused === undefined ? "—" : isActive ? "ACTIVE" : "PAUSED"}
            </span>
          </div>
          <p className="mt-1 text-xs text-charcoal">
            {paused === undefined ? "Connect wallet" : isActive ? "Accepting deposits" : "Withdrawals open"}
          </p>
        </div>

        {/* Your balance */}
        <div className="gradient-border p-4">
          <p className="mb-1 text-xs text-ocean">Your Balance</p>
          <p className="text-2xl font-bold text-white count-up">
            {balance !== undefined ? parseFloat(formatEther(balance)).toFixed(4) : "—"}
          </p>
          <p className="mt-1 text-xs text-charcoal">ETH in vault</p>
        </div>

        {/* CrashBreaker status */}
        <div className="gradient-border p-4">
          <p className="mb-1 text-xs text-ocean">Circuit Breaker</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-bright animate-pulse-slow" />
            <span className="text-sm font-bold text-blue-light">WATCHING</span>
          </div>
          <p className="mt-1 text-xs text-charcoal">Reactive Lasna</p>
        </div>
      </div>
    </div>
  );
}
