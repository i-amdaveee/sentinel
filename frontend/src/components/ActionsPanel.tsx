"use client";

import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { parseEther } from "viem";
import { ADDRESSES, PRICE_FEED_ABI, VAULT_ABI } from "@/lib/contracts";
import { Zap, TrendingDown, ArrowDownCircle, ArrowUpCircle, RotateCcw, AlertTriangle } from "lucide-react";

type Log = { icon: string; text: string; time: string };

interface ActionsPanelProps {
  onLog: (log: Log) => void;
  onRefresh: () => void;
}

function ActionCard({
  title,
  description,
  icon: Icon,
  iconColor,
  children,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  iconColor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="gradient-border p-4 sm:p-5">
      <div className="mb-3 flex items-start gap-3">
        <div className={`rounded-lg p-2 ${iconColor}`}>
          <Icon size={16} />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <p className="text-xs text-ocean mt-0.5">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function TxButton({
  label,
  loadingLabel,
  isPending,
  isConfirming,
  onClick,
  variant = "primary",
  disabled,
}: {
  label: string;
  loadingLabel: string;
  isPending: boolean;
  isConfirming: boolean;
  onClick: () => void;
  variant?: "primary" | "danger" | "success" | "outline";
  disabled?: boolean;
}) {
  const styles = {
    primary: "bg-blue-mid hover:bg-blue-bright text-white",
    danger: "bg-red-600 hover:bg-red-500 text-white",
    success: "bg-emerald-600 hover:bg-emerald-500 text-white",
    outline: "border border-white/20 hover:border-white/40 text-white bg-transparent",
  };

  const loading = isPending || isConfirming;

  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${styles[variant]} ${loading ? "animate-pulse" : ""}`}
    >
      {loading ? loadingLabel : label}
    </button>
  );
}

export function ActionsPanel({ onLog, onRefresh }: ActionsPanelProps) {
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

  const { isLoading: setPriceConfirming } = useWaitForTransactionReceipt({ hash: setPriceHash });
  const { isLoading: crashConfirming } = useWaitForTransactionReceipt({ hash: crashHash });
  const { isLoading: depositConfirming } = useWaitForTransactionReceipt({ hash: depositHash });
  const { isLoading: withdrawConfirming } = useWaitForTransactionReceipt({ hash: withdrawHash });
  const { isLoading: resumeConfirming } = useWaitForTransactionReceipt({ hash: resumeHash });

  const now = () => new Date().toLocaleTimeString();

  if (!isConnected) {
    return (
      <div className="gradient-border flex flex-col items-center justify-center gap-3 py-16 text-center">
        <div className="rounded-full bg-blue-deep/30 p-4">
          <Zap size={28} className="text-blue-mid" />
        </div>
        <p className="text-sm font-medium text-white">Connect your wallet</p>
        <p className="text-xs text-ocean max-w-xs">Connect MetaMask on Base Sepolia to interact with the contracts</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {/* Set Price */}
      <ActionCard title="Set Price" description="Owner only — manually update the price feed" icon={Zap} iconColor="bg-blue-deep/40 text-blue-light">
        <div className="flex gap-2">
          <input
            type="number"
            value={setPriceVal}
            onChange={(e) => setSetPriceVal(e.target.value)}
            placeholder="e.g. 95000"
            className="flex-1 rounded-xl border border-white/10 bg-noir px-3 py-2.5 text-sm text-white placeholder-ocean outline-none focus:border-blue-mid/50 transition"
          />
          <TxButton
            label="Set"
            loadingLabel="..."
            isPending={setPricePending}
            isConfirming={setPriceConfirming}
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
            variant="primary"
            disabled={!setPriceVal}
          />
        </div>
      </ActionCard>

      {/* Trigger Crash */}
      <ActionCard title="Trigger Crash" description="Owner only — drop price by basis points (1000 = 10%)" icon={TrendingDown} iconColor="bg-red-900/40 text-red-400">
        <div className="flex gap-2">
          <input
            type="number"
            value={crashBps}
            onChange={(e) => setCrashBps(e.target.value)}
            placeholder="e.g. 1000"
            min="1"
            max="9999"
            className="flex-1 rounded-xl border border-white/10 bg-noir px-3 py-2.5 text-sm text-white placeholder-ocean outline-none focus:border-red-500/50 transition"
          />
          <TxButton
            label="Crash"
            loadingLabel="..."
            isPending={crashPending}
            isConfirming={crashConfirming}
            onClick={() => {
              if (!crashBps) return;
              writeCrash({
                address: ADDRESSES.priceFeed,
                abi: PRICE_FEED_ABI,
                functionName: "crash",
                args: [BigInt(crashBps)],
              });
              onLog({ icon: "💥", text: `Crash triggered — ${crashBps} bps drop`, time: now() });
            }}
            variant="danger"
            disabled={!crashBps}
          />
        </div>
        <p className="mt-2 flex items-center gap-1 text-xs text-ocean/70">
          <AlertTriangle size={10} />
          Reactive Network will auto-pause the vault if threshold is exceeded
        </p>
      </ActionCard>

      {/* Deposit */}
      <ActionCard title="Deposit ETH" description="Add ETH to the vault (blocked when paused)" icon={ArrowDownCircle} iconColor="bg-emerald-900/40 text-emerald-400">
        <div className="flex gap-2">
          <input
            type="number"
            value={depositAmt}
            onChange={(e) => setDepositAmt(e.target.value)}
            placeholder="0.01"
            step="0.001"
            min="0"
            className="flex-1 rounded-xl border border-white/10 bg-noir px-3 py-2.5 text-sm text-white placeholder-ocean outline-none focus:border-emerald-500/50 transition"
          />
          <TxButton
            label="Deposit"
            loadingLabel="..."
            isPending={depositPending}
            isConfirming={depositConfirming}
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
            variant="success"
            disabled={!depositAmt}
          />
        </div>
      </ActionCard>

      {/* Withdraw */}
      <ActionCard title="Withdraw ETH" description="Always available — even when vault is paused" icon={ArrowUpCircle} iconColor="bg-sky-900/40 text-sky-400">
        <div className="flex gap-2">
          <input
            type="number"
            value={withdrawAmt}
            onChange={(e) => setWithdrawAmt(e.target.value)}
            placeholder="0.01"
            step="0.001"
            min="0"
            className="flex-1 rounded-xl border border-white/10 bg-noir px-3 py-2.5 text-sm text-white placeholder-ocean outline-none focus:border-sky-500/50 transition"
          />
          <TxButton
            label="Withdraw"
            loadingLabel="..."
            isPending={withdrawPending}
            isConfirming={withdrawConfirming}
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
            variant="outline"
            disabled={!withdrawAmt}
          />
        </div>
      </ActionCard>

      {/* Resume Vault — full width */}
      <div className="sm:col-span-2">
        <ActionCard title="Resume Vault" description="Owner only — re-open vault after circuit break. CrashBreaker re-arms automatically on Lasna." icon={RotateCcw} iconColor="bg-purple-900/40 text-purple-400">
          <TxButton
            label="Resume Vault"
            loadingLabel="Resuming..."
            isPending={resumePending}
            isConfirming={resumeConfirming}
            onClick={() => {
              writeResume({
                address: ADDRESSES.vault,
                abi: VAULT_ABI,
                functionName: "resume",
              });
              onLog({ icon: "🔄", text: "Resuming vault — CrashBreaker will re-arm on Lasna", time: now() });
            }}
            variant="outline"
          />
        </ActionCard>
      </div>
    </div>
  );
}
