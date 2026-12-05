"use client";

import type { CSSProperties } from "react";
import { useReadContract } from "wagmi";
import { ADDRESSES, PRICE_FEED_ABI, VAULT_ABI } from "@/lib/contracts";
import { SentinelLogo } from "./Logo";
import { Skeleton } from "./Skeleton";

export function GuardianRadar() {
  const { data: paused } = useReadContract({
    address: ADDRESSES.vault,
    abi: VAULT_ABI,
    functionName: "paused",
  });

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

  const syncing = paused === undefined;
  const tripped = paused === true;
  const status = syncing ? "SYNCING" : tripped ? "TRIPPED" : "WATCHING";
  const color = syncing ? "#8493AA" : tripped ? "#FF5D6E" : "#2FD8A8";
  const rgb = syncing ? "132,147,170" : tripped ? "255,93,110" : "47,216,168";

  return (
    <div className="panel relative overflow-hidden p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="eyebrow">Guardian status</span>
        <span className="mono text-[10px] uppercase tracking-[0.18em] text-faint">
          Reactive Lasna
        </span>
      </div>

      <div className="relative mx-auto mt-1 flex aspect-square w-full max-w-[330px] items-center justify-center">
        <div
          className="absolute inset-8 rounded-full blur-2xl"
          style={{ background: `radial-gradient(circle, rgba(${rgb},0.18), transparent 68%)` }}
        />

        <div className="absolute inset-0 rounded-full border border-white/[0.07]" />
        <div className="absolute inset-[13%] rounded-full border border-white/[0.05]" />
        <div className="absolute inset-[28%] rounded-full border border-white/[0.06]" />
        <div className="absolute inset-[43%] rounded-full border border-white/[0.09]" />

        <div
          className="absolute inset-[1.5%] rounded-full opacity-40"
          style={{
            background:
              "repeating-conic-gradient(from 0deg, rgba(255,255,255,0.35) 0deg 0.5deg, transparent 0.5deg 6deg)",
            WebkitMaskImage: "radial-gradient(circle, transparent 93%, #000 93%)",
            maskImage: "radial-gradient(circle, transparent 93%, #000 93%)",
          }}
        />

        <div className="absolute inset-[4%]">
          <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/[0.06] to-transparent" />
          <div className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
        </div>

        <div
          className="radar-sweep absolute inset-[4%]"
          style={{ "--sweep-rgb": rgb } as CSSProperties}
        />

        <div className="absolute inset-[4%] animate-spin-reverse">
          <span
            className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full"
            style={{ background: color, boxShadow: `0 0 12px ${color}` }}
          />
        </div>

        <div className="relative flex flex-col items-center">
          <SentinelLogo
            size={62}
            className="animate-float drop-shadow-[0_0_24px_rgba(76,134,255,0.45)]"
          />
          <span
            className="mono mt-2 text-[10px] tracking-[0.34em]"
            style={{ color }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2">
          <p className="eyebrow">Live price</p>
          <p className="mono mt-1 text-sm font-medium text-mist">
            {price !== undefined ? price.toString() : <Skeleton className="h-4 w-16" />}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-ink-950/50 px-3 py-2">
          <p className="eyebrow">Round</p>
          <p className="mono mt-1 text-sm font-medium text-mist">
            {round !== undefined ? round.toString() : <Skeleton className="h-4 w-10" />}
          </p>
        </div>
      </div>
    </div>
  );
}
