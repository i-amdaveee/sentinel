"use client";

import { Terminal, Trash2 } from "lucide-react";

export type LogEntry = {
  icon: string;
  text: string;
  time: string;
};

interface EventLogProps {
  logs: LogEntry[];
  onClear: () => void;
}

export function EventLog({ logs, onClear }: EventLogProps) {
  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-coral/70" />
            <span className="h-2 w-2 rounded-full bg-amber/70" />
            <span className="h-2 w-2 rounded-full bg-mint/70" />
          </div>
          <span className="mono text-[10px] uppercase tracking-[0.2em] text-faint">
            Activity // live feed
          </span>
        </div>

        <button
          onClick={onClear}
          aria-label="Clear activity log"
          className="mono flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-white/20 hover:text-mist"
        >
          <Trash2 size={10} />
          Clear
        </button>
      </div>

      <div
        role="log"
        aria-live="polite"
        aria-label="Activity log"
        className="max-h-64 overflow-y-auto bg-ink-950/60 p-3"
      >
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-10">
            <Terminal size={20} className="text-faint/60" />
            <p className="mono text-[11px] text-faint">
              awaiting telemetry<span className="animate-blink">_</span>
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {logs.map((log, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-white/[0.02]"
              >
                <span className="mono shrink-0 pt-0.5 text-[10px] text-faint/70">
                  {log.time}
                </span>
                <span className="pt-0.5 text-sm leading-none">{log.icon}</span>
                <span className="flex-1 text-xs leading-relaxed text-mist/80">
                  {log.text}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
