"use client";

import { useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { HeroSection } from "@/components/HeroSection";
import { ContractChips } from "@/components/ContractChips";
import { StatsRow } from "@/components/StatsRow";
import { ActionsPanel } from "@/components/ActionsPanel";
import { EventLog, type LogEntry } from "@/components/EventLog";

export default function Home() {
  const queryClient = useQueryClient();
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback((log: LogEntry) => {
    setLogs((prev) => [log, ...prev].slice(0, 50));
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries();
    addLog({ icon: "↻", text: "Data refreshed", time: new Date().toLocaleTimeString() });
  }, [queryClient, addLog]);

  return (
    <div className="flex flex-col gap-6">
      <HeroSection />
      <ContractChips />
      <StatsRow onRefresh={handleRefresh} />

      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-ocean">Actions</h2>
        <ActionsPanel onLog={addLog} onRefresh={handleRefresh} />
      </div>

      <EventLog logs={logs} onClear={() => setLogs([])} />
    </div>
  );
}
