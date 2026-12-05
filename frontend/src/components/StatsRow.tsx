"use client";

import { useId } from "react";
import { useAccount, useReadContract } from "wagmi";
import { formatEther } from "viem";
import { ADDRESSES, PRICE_FEED_ABI, VAULT_ABI } from "@/lib/contracts";
import { Lock, Radar, TrendingUp, Unlock, Wallet } from "lucide-react";
import { Skeleton } from "./Skeleton";

export function StatsRow() {
  const sparkId = useId().replace(/[:]/g, "");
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
  const balanceStr =
    balance !== undefined ? parseFloat(formatEther(balance)).toFixed(4) : null;

  return (
    <div>
      {paused === true && (
        <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border border-coral/20 bg-coral/[0.06] px-4 py-3">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="status-ping bg-coral" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-coral" />
          </span>
          <p className="flex-1 text-xs text-coral/90">
            <span className="font-semibold">Circuit broken.</span> The vault is paused.
            Deposits are blocked and withdrawals remain open.
          </p>
          <a
            href="#control"
            className="mono text-[10px] uppercase tracking-[0.12em] text-coral/80 transition-colors hover:text-coral"
          >
            Resume →
          </a>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
      {/* Price */}
      <div className="panel panel-interactive relative overflow-hidden p-5 lg:col-span-5">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Current price</span>
          <TrendingUp size={14} className="text-accent" />
        </div>

        <div className="mt-3 flex items-end gap-2">
          <span className="mono text-3xl font-semibold tracking-tight text-mist">
            {price !== undefined ? price.toString() : <Skeleton className="h-8 w-28" />}
          </span>
          <span className="mono mb-1 text-[10px] text-faint">USD</span>
        </div>

        <div className="mt-1.5 flex items-center gap-2">
          <span className="mono flex items-center gap-1.5 text-[10px] text-muted">
            ROUND{" "}
            {round !== undefined ? round.toString() : <Skeleton className="h-3 w-8" />}
          </span>
          <span className="h-1 w-1 rounded-full bg-faint" />
          <span className="mono text-[10px] uppercase tracking-[0.14em] text-mint">
            Feed live
          </span>
        </div>

        <svg
          viewBox="0 0 220 48"
          preserveAspectRatio="none"
          className="mt-4 h-12 w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`spark-${sparkId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4C86FF" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#4C86FF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 36 L18 33 L36 34 L54 27 L72 30 L90 22 L108 25 L126 15 L144 19 L162 11 L180 14 L198 8 L220 10"
            fill="none"
            stroke="#4C86FF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M0 36 L18 33 L36 34 L54 27 L72 30 L90 22 L108 25 L126 15 L144 19 L162 11 L180 14 L198 8 L220 10 L220 48 L0 48 Z"
            fill={`url(#spark-${sparkId})`}
          />
        </svg>
      </div>

      {/* Vault status */}
      <div className="panel panel-interactive flex flex-col justify-between p-5 lg:col-span-3">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Vault status</span>
          {isActive ? (
            <Unlock size={14} className="text-mint" />
          ) : (
            <Lock size={14} className="text-coral" />
          )}
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            {isActive && <span className="status-ping bg-mint" />}
            <span
              className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                paused === undefined ? "bg-muted" : isActive ? "bg-mint" : "bg-coral"
              }`}
            />
          </span>
          <span
            className={`font-display text-xl font-semibold ${
              paused === undefined
                ? "text-muted"
                : isActive
                  ? "text-mint"
                  : "text-coral"
            }`}
          >
            {paused === undefined ? "SYNCING" : isActive ? "ACTIVE" : "PAUSED"}
          </span>
        </div>

        <p className="mt-2 text-xs text-muted">
          {paused === undefined
            ? "Reading on-chain state"
            : isActive
              ? "Accepting deposits"
              : "Withdrawals open"}
        </p>
      </div>

      {/* Position */}
      <div className="panel panel-interactive flex flex-col justify-between p-5 lg:col-span-2">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Your position</span>
          <Wallet size={14} className="text-accent-soft" />
        </div>
        <div className="mt-4">
          {address ? (
            balanceStr ? (
              <p className="mono text-2xl font-semibold text-mist">{balanceStr}</p>
            ) : (
              <Skeleton className="h-7 w-24" />
            )
          ) : (
            <p className="text-sm font-medium text-mist">Connect wallet</p>
          )}
          <p className="mono mt-1 text-[10px] uppercase tracking-[0.14em] text-faint">
            ETH in vault
          </p>
        </div>
      </div>

      {/* Guardian */}
      <div className="panel panel-interactive flex flex-col justify-between p-5 lg:col-span-2">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Guardian</span>
          <Radar size={14} className="text-accent-cyan" />
        </div>
        <div className="mt-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-accent-cyan shadow-[0_0_10px_#38E1D4] animate-pulse-soft" />
            <span className="font-display text-lg font-semibold text-mist">
              WATCHING
            </span>
          </div>
          <p className="mono mt-1 text-[10px] uppercase tracking-[0.14em] text-faint">
            Reactive Lasna
          </p>
        </div>
      </div>
      </div>
    </div>
  );
}
