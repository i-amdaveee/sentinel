"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ExternalLink, Info, X, XCircle } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export type ToastInput = {
  variant: ToastVariant;
  title: string;
  description?: string;
  hash?: string;
};

export type ToastItem = ToastInput & { id: number };

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    accent: "text-mint",
    border: "border-mint/25",
    bg: "bg-mint/[0.06]",
    bar: "bg-mint",
  },
  error: {
    icon: XCircle,
    accent: "text-coral",
    border: "border-coral/25",
    bg: "bg-coral/[0.06]",
    bar: "bg-coral",
  },
  info: {
    icon: Info,
    accent: "text-accent",
    border: "border-accent/25",
    bg: "bg-accent/[0.06]",
    bar: "bg-accent",
  },
} as const;

function Toast({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: (id: number) => void;
}) {
  const v = VARIANTS[toast.variant];
  const Icon = v.icon;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 6500);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.98 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      role="status"
      className={`pointer-events-auto relative overflow-hidden rounded-xl border ${v.border} ${v.bg} bg-ink-900/95 p-3.5 shadow-panel backdrop-blur-xl`}
    >
      <span className={`absolute inset-y-0 left-0 w-0.5 ${v.bar}`} />
      <div className="flex items-start gap-3 pl-1.5">
        <Icon size={16} className={`mt-0.5 shrink-0 ${v.accent}`} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-mist">{toast.title}</p>
          {toast.description && (
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
              {toast.description}
            </p>
          )}
          {toast.hash && (
            <a
              href={`https://sepolia.basescan.org/tx/${toast.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mono mt-1.5 inline-flex items-center gap-1 text-[10px] text-accent-soft transition-colors hover:text-accent"
            >
              View on Basescan
              <ExternalLink size={9} />
            </a>
          )}
        </div>
        <button
          onClick={() => onDismiss(toast.id)}
          aria-label="Dismiss notification"
          className="rounded-md p-1 text-faint transition-colors hover:bg-white/5 hover:text-mist"
        >
          <X size={12} />
        </button>
      </div>
    </motion.div>
  );
}

export function Toaster({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4 sm:w-full sm:max-w-sm"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}
