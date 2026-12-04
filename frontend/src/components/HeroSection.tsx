"use client";

import { motion } from "framer-motion";
import { ArrowRight, Eye, ShieldCheck, Zap } from "lucide-react";
import { GuardianRadar } from "./GuardianRadar";

const FEATURES = [
  { icon: Eye, label: "Always watching", sub: "24 / 7" },
  { icon: Zap, label: "Same-block reaction", sub: "Reactive" },
  { icon: ShieldCheck, label: "Exits stay open", sub: "Withdrawals" },
];

export function HeroSection() {
  return (
    <section className="relative">
      <div className="grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="status-ping bg-mint" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
            </span>
            <span className="mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Autonomous defense · Live on Base Sepolia
            </span>
          </div>

          <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.03] tracking-tight text-mist sm:text-5xl lg:text-[3.5rem]">
            The vault that
            <br />
            <span className="text-gradient">defends itself.</span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]">
            Sentinel is an on-chain guardian that watches the price feed and trips the
            circuit the instant a flash crash is detected. No keeper, no bot, no human in
            the loop.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#control" className="btn btn-primary">
              Open control deck
              <ArrowRight size={15} />
            </a>
            <a href="#contracts" className="btn btn-ghost">
              View contracts
            </a>
          </div>

          <div className="mt-9 grid max-w-lg grid-cols-1 gap-4 sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex items-start gap-2.5">
                <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 text-accent">
                  <Icon size={14} />
                </div>
                <div>
                  <p className="text-xs font-medium text-mist">{label}</p>
                  <p className="mono mt-0.5 text-[9px] uppercase tracking-[0.16em] text-faint">
                    {sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }}
        >
          <GuardianRadar />
        </motion.div>
      </div>
    </section>
  );
}
