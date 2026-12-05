"use client";

import { useEffect, useState } from "react";
import type { ElementType, ReactNode } from "react";
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { parseEther } from "viem";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ADDRESSES, PRICE_FEED_ABI, VAULT_ABI } from "@/lib/contracts";
import type { ToastInput } from "./Toast";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Loader2,
  Lock,
  RotateCcw,
  TrendingDown,
  Unlock,
  Zap,
} from "lucide-react";

type Log = { icon: string; text: string; time: string };

interface ActionsPanelProps {
  onLog: (log: Log) => void;
  onToast: (toast: ToastInput) => void;
}

function getTxError(error: unknown): string {
  if (error && typeof error === "object" && "shortMessage" in error) {
    const short = (error as { shortMessage?: unknown }).shortMessage;
    if (typeof short === "string") return short;
  }
  if (error instanceof Error) return error.message;
  return "The transaction was reverted.";
}

function useTxStatus(
  hash: `0x${string}` | undefined,
  label: string,
  onToast: (toast: ToastInput) => void
) {
  const { isLoading, isSuccess, isError, error } = useWaitForTransactionReceipt({ hash });
  const errorMessage = getTxError(error);

  useEffect(() => {
    if (isSuccess && hash) {
      onToast({
        variant: "success",
        title: `${label} confirmed`,
        description: "Transaction mined on Base Sepolia.",
        hash,
      });
    }
  }, [isSuccess, hash, label, onToast]);

  useEffect(() => {
    if (isError) {
      onToast({
        variant: "error",
        title: `${label} failed`,
        description: errorMessage,
      });
    }
  }, [isError, errorMessage, label, onToast]);

  return { isLoading };
}

function ActionButton({
  label,
  loadingLabel,
  isPending,
  isConfirming,
  onClick,
  variant = "primary",
  disabled,
  full,
}: {
  label: string;
  loadingLabel: string;
  isPending: boolean;
  isConfirming: boolean;
  onClick: () => void;
  variant?: "primary" | "danger" | "success" | "outline";
  disabled?: boolean;
  full?: boolean;
}) {
  const loading = isPending || isConfirming;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      className={`btn btn-${variant} ${full ? "w-full" : "shrink-0"}`}
    >
      {loading ? (
        <>
          <Loader2 size={14} className="animate-spin" />
          {loadingLabel}
        </>
      ) : (
        label
      )}
    </button>
  );
}

function ControlCard({
  title,
  description,
  icon: Icon,
  tone,
  owner,
  children,
}: {
  title: string;
  description: string;
  icon: ElementType;
  tone: string;
  owner?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-ink-950/40 p-4 transition-colors hover:border-white/[0.14]">
      <div className="mb-3 flex items-start gap-3">
        <div className={`rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 ${tone}`}>
          <Icon size={16} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-mist">{title}</h3>
            {owner && (
              <span className="mono inline-flex items-center gap-1 rounded-full border border-amber/20 bg-amber/[0.06] px-1.5 py-0.5 text-[8px] uppercase tracking-[0.1em] text-amber">
                <Lock size={8} />
                Owner
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

export function ActionsPanel({ onLog, onToast }: ActionsPanelProps) {
  const { isConnected } = useAccount();
  const [setPriceVal, setSetPriceVal] = useState("");
  const [crashBps, setCrashBps] = useState("");
  const [depositAmt, setDepositAmt] = useState("");
  const [withdrawAmt, setWithdrawAmt] = useState("");

  const { writeContract: writeSetPrice, data: setPriceHash, isPending: setPricePending } = useWriteContract();
  const { writeContract: writeCrash, data: crashHash, isPending: crashPending } = useWriteContract();
  const { writeContract: writeDeposit, data: depositHash, isPending: depositPending } = useWriteContract();
  const { writeContract: writeWithdraw, data: withdrawHash, isPending: withdrawPending } = useWriteContract();
  const { writeContract: writeResume, data: resumeHash, isPending: resumePending } = useWriteContract();

  const { isLoading: setPriceConfirming } = useTxStatus(setPriceHash, "Set price", onToast);
  const { isLoading: crashConfirming } = useTxStatus(crashHash, "Trigger crash", onToast);
  const { isLoading: depositConfirming } = useTxStatus(depositHash, "Deposit", onToast);
  const { isLoading: withdrawConfirming } = useTxStatus(withdrawHash, "Withdraw", onToast);
  const { isLoading: resumeConfirming } = useTxStatus(resumeHash, "Resume vault", onToast);

  const now = () => new Date().toLocaleTimeString();

  if (!isConnected) {
    return (
      <div className="panel relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
        />

        <div className="relative flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
          <div className="relative">
            <span aria-hidden="true" className="absolute inset-0 rounded-2xl bg-accent/20 blur-xl" />
            <div className="relative rounded-2xl border border-white/[0.08] bg-ink-950/70 p-4 text-accent">
              <Zap size={26} />
            </div>
          </div>

          <div>
            <p className="font-display text-base font-semibold text-mist">Wallet not connected</p>
            <p className="mt-1 max-w-xs text-xs text-muted">
              Connect MetaMask on Base Sepolia to operate the vault and the guardian.
            </p>
          </div>

          <ConnectButton showBalance={false} chainStatus="none" />

          <div className="mt-2 grid w-full max-w-md grid-cols-3 gap-2">
            {[
              { icon: ArrowDownToLine, label: "Deposit" },
              { icon: ArrowUpFromLine, label: "Withdraw" },
              { icon: Lock, label: "Owner controls" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-2"
              >
                <Icon size={12} className="text-faint" />
                <span className="mono text-[9px] uppercase tracking-[0.1em] text-faint">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="eyebrow">Vault · open to all</span>
          <Unlock size={12} className="text-mint" />
        </div>

        <ControlCard
          title="Deposit ETH"
          description="Add ETH to the vault. Blocked automatically while paused."
          icon={ArrowDownToLine}
          tone="text-mint"
        >
          <div className="flex gap-2">
            <input
              type="number"
              inputMode="decimal"
              aria-label="Deposit amount in ETH"
              value={depositAmt}
              onChange={(e) => setDepositAmt(e.target.value)}
              placeholder="0.01"
              step="0.001"
              min="0"
              className="input"
            />
            <ActionButton
              label="Deposit"
              loadingLabel="Sending"
              isPending={depositPending}
              isConfirming={depositConfirming}
              variant="success"
              disabled={!depositAmt}
              onClick={() => {
                if (!depositAmt) return;
                writeDeposit({
                  address: ADDRESSES.vault,
                  abi: VAULT_ABI,
                  functionName: "deposit",
                  value: parseEther(depositAmt),
                });
                onLog({ icon: "⬇️", text: `Depositing ${depositAmt} ETH`, time: now() });
              }}
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-faint">
            <AlertTriangle size={10} />
            Deposits are rejected when the vault is paused.
          </p>
        </ControlCard>

        <ControlCard
          title="Withdraw ETH"
          description="Pull ETH out of the vault. Always available, even when paused."
          icon={ArrowUpFromLine}
          tone="text-accent-soft"
        >
          <div className="flex gap-2">
            <input
              type="number"
              inputMode="decimal"
              aria-label="Withdraw amount in ETH"
              value={withdrawAmt}
              onChange={(e) => setWithdrawAmt(e.target.value)}
              placeholder="0.01"
              step="0.001"
              min="0"
              className="input"
            />
            <ActionButton
              label="Withdraw"
              loadingLabel="Sending"
              isPending={withdrawPending}
              isConfirming={withdrawConfirming}
              variant="outline"
              disabled={!withdrawAmt}
              onClick={() => {
                if (!withdrawAmt) return;
                writeWithdraw({
                  address: ADDRESSES.vault,
                  abi: VAULT_ABI,
                  functionName: "withdraw",
                  args: [parseEther(withdrawAmt)],
                });
                onLog({ icon: "⬆️", text: `Withdrawing ${withdrawAmt} ETH`, time: now() });
              }}
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-faint">
            <Unlock size={10} />
            Exits stay open during a circuit break.
          </p>
        </ControlCard>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="eyebrow text-amber/70">Guardian · owner only</span>
          <Lock size={12} className="text-amber" />
        </div>

        <ControlCard
          title="Set Price"
          description="Manually update the on-chain price feed."
          icon={Zap}
          tone="text-accent"
          owner
        >
          <div className="flex gap-2">
            <input
              type="number"
              inputMode="numeric"
              aria-label="New price"
              value={setPriceVal}
              onChange={(e) => setSetPriceVal(e.target.value)}
              placeholder="e.g. 95000"
              className="input"
            />
            <ActionButton
              label="Set"
              loadingLabel="Sending"
              isPending={setPricePending}
              isConfirming={setPriceConfirming}
              disabled={!setPriceVal}
              onClick={() => {
                if (!setPriceVal) return;
                writeSetPrice({
                  address: ADDRESSES.priceFeed,
                  abi: PRICE_FEED_ABI,
                  functionName: "setPrice",
                  args: [BigInt(setPriceVal)],
                });
                onLog({ icon: "📡", text: `Setting price to ${setPriceVal}`, time: now() });
              }}
            />
          </div>
        </ControlCard>

        <ControlCard
          title="Trigger Crash"
          description="Drop the price by basis points (1000 = 10%)."
          icon={TrendingDown}
          tone="text-coral"
          owner
        >
          <div className="flex gap-2">
            <input
              type="number"
              inputMode="numeric"
              aria-label="Crash in basis points"
              value={crashBps}
              onChange={(e) => setCrashBps(e.target.value)}
              placeholder="e.g. 1000"
              min="1"
              max="9999"
              className="input"
            />
            <ActionButton
              label="Crash"
              loadingLabel="Sending"
              isPending={crashPending}
              isConfirming={crashConfirming}
              variant="danger"
              disabled={!crashBps}
              onClick={() => {
                if (!crashBps) return;
                writeCrash({
                  address: ADDRESSES.priceFeed,
                  abi: PRICE_FEED_ABI,
                  functionName: "crash",
                  args: [BigInt(crashBps)],
                });
                onLog({ icon: "💥", text: `Crash triggered: ${crashBps} bps drop`, time: now() });
              }}
            />
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-faint">
            <AlertTriangle size={10} />
            The guardian auto-pauses the vault if the threshold is crossed.
          </p>
        </ControlCard>

        <ControlCard
          title="Resume Vault"
          description="Re-open the vault after a circuit break. CrashBreaker re-arms automatically."
          icon={RotateCcw}
          tone="text-accent-cyan"
          owner
        >
          <ActionButton
            label="Resume vault"
            loadingLabel="Resuming"
            isPending={resumePending}
            isConfirming={resumeConfirming}
            variant="outline"
            full
            onClick={() => {
              writeResume({
                address: ADDRESSES.vault,
                abi: VAULT_ABI,
                functionName: "resume",
              });
              onLog({ icon: "🔄", text: "Resuming vault. CrashBreaker re-arms on Lasna", time: now() });
            }}
          />
        </ControlCard>

        <div className="flex items-start gap-2 rounded-xl border border-amber/15 bg-amber/[0.04] p-3">
          <AlertTriangle size={13} className="mt-0.5 shrink-0 text-amber" />
          <p className="text-[11px] leading-relaxed text-amber/80">
            Owner-only controls. Transactions from any other wallet will revert.
          </p>
        </div>
      </div>
    </div>
  );
}
