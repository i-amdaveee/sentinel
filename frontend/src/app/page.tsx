"use client";

import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { HeroSection } from "@/components/HeroSection";
import { ArchitectureFlow } from "@/components/ArchitectureFlow";
import { StatsRow } from "@/components/StatsRow";
import { ActionsPanel } from "@/components/ActionsPanel";
import { EventLog, type LogEntry } from "@/components/EventLog";
import { ContractChips } from "@/components/ContractChips";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { Toaster, type ToastInput, type ToastItem } from "@/components/Toast";

function RefreshButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group mono inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-muted transition hover:border-accent/40 hover:text-mist"
    >
      <RefreshCw size={11} className="transition-transform group-hover:rotate-90" />
      Refresh
    </button>
  );
}

export default function Home() {
  const queryClient = useQueryClient();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addLog = useCallback((log: LogEntry) => {
    setLogs((prev) => [log, ...prev].slice(0, 50));
  }, []);

  const addToast = useCallback((toast: ToastInput) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { ...toast, id }].slice(-4));
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries();
    addLog({ icon: "↻", text: "Data refreshed", time: new Date().toLocaleTimeString() });
  }, [queryClient, addLog]);

  return (
    <div className="flex flex-col gap-12 sm:gap-16">
      <HeroSection />

      <Reveal>
        <section id="how" className="scroll-mt-24">
          <SectionHeading
            index="00"
            title="How it works"
            description="One event, one reaction, same block sequence."
          />
          <ArchitectureFlow />
        </section>
      </Reveal>

      <Reveal>
        <section id="telemetry" className="scroll-mt-24">
          <SectionHeading
            index="01"
            title="Telemetry"
            description="Live state read directly from the contracts."
            action={<RefreshButton onClick={handleRefresh} />}
          />
          <StatsRow />
        </section>
      </Reveal>

      <Reveal>
        <section id="control" className="scroll-mt-24">
          <SectionHeading
            index="02"
            title="Control deck"
            description="Operate the vault and the autonomous guardian."
          />
          <ActionsPanel onLog={addLog} onToast={addToast} />
        </section>
      </Reveal>

      <Reveal>
        <section id="activity" className="scroll-mt-24">
          <SectionHeading
            index="03"
            title="Activity"
            description="Every action you take, streamed in real time."
          />
          <EventLog logs={logs} onClear={() => setLogs([])} />
        </section>
      </Reveal>

      <Reveal>
        <section id="contracts" className="scroll-mt-24">
          <SectionHeading
            index="04"
            title="Deployed contracts"
            description="Verified addresses across Base Sepolia and Reactive Lasna."
          />
          <ContractChips />
        </section>
      </Reveal>

      <Toaster toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
