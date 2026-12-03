"use client";

import { Trash2 } from "lucide-react";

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
    <div className="gradient-border">
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-mid animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-widest text-ocean">Activity Log</span>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-ocean transition hover:border-white/20 hover:text-white"
        >
          <Trash2 size={10} />
          Clear
        </button>
      </div>

      <div className="max-h-56 overflow-y-auto px-3 py-2">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <span className="text-2xl opacity-30">👁</span>
            <p className="text-xs text-ocean/50">No activity yet — connect and interact to see events</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {logs.map((log, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-lg bg-onyx/60 px-3 py-2.5 text-sm"
              >
                <span className="text-base leading-tight">{log.icon}</span>
                <span className="flex-1 text-xs leading-relaxed text-white/80">{log.text}</span>
                <span className="shrink-0 text-xs text-ocean/60 font-mono">{log.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
