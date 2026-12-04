import { Fragment } from "react";
import { Activity, ArrowDown, ArrowRight, ShieldCheck, Zap } from "lucide-react";

const STEPS = [
  {
    name: "PriceFeed",
    network: "Base Sepolia",
    icon: Activity,
    tone: "text-accent",
    dot: "bg-accent",
    desc: "Publishes a new price and emits PriceUpdated.",
  },
  {
    name: "CrashBreaker",
    network: "Reactive Lasna",
    icon: Zap,
    tone: "text-accent-cyan",
    dot: "bg-accent-cyan",
    desc: "Subscribes to the event and checks the drop against its rule.",
  },
  {
    name: "GuardedVault",
    network: "Base Sepolia",
    icon: ShieldCheck,
    tone: "text-mint",
    dot: "bg-mint",
    desc: "Receives the callback and pauses before funds can move.",
  },
];

function Connector() {
  return (
    <div className="flex items-center justify-center lg:w-20 lg:shrink-0">
      <div className="flex flex-col items-center lg:hidden" aria-hidden="true">
        <span className="h-4 w-px bg-gradient-to-b from-transparent to-accent/40" />
        <ArrowDown size={12} className="text-accent/70" />
      </div>
      <div className="hidden w-full items-center lg:flex" aria-hidden="true">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-accent/40" />
        <ArrowRight size={12} className="mx-1 text-accent/80" />
        <span className="h-px flex-1 bg-gradient-to-r from-accent/40 to-transparent" />
      </div>
    </div>
  );
}

export function ArchitectureFlow() {
  return (
    <div className="panel relative overflow-hidden p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_200px_at_50%_0%,rgba(76,134,255,0.10),transparent_70%)]"
      />

      <div className="relative flex flex-col gap-3 lg:flex-row lg:items-stretch lg:gap-0">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <Fragment key={step.name}>
              <div className="group relative flex-1 overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-950/50 p-5 transition-colors hover:border-white/[0.14]">
                <span className="mono absolute right-4 top-4 text-[10px] text-faint">
                  0{i + 1}
                </span>
                <div
                  className={`w-fit rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 ${step.tone}`}
                >
                  <Icon size={18} />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-mist">
                  {step.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{step.desc}</p>
                <div className="mt-4 flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${step.dot}`} />
                  <span className="mono text-[9px] uppercase tracking-[0.14em] text-faint">
                    {step.network}
                  </span>
                </div>
              </div>
              {i < STEPS.length - 1 && <Connector />}
            </Fragment>
          );
        })}
      </div>

      <div className="relative mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/[0.06] pt-4">
        {["One event", "One reaction", "Same block sequence"].map((label) => (
          <span key={label} className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-accent/70" />
            <span className="mono text-[10px] uppercase tracking-[0.14em] text-faint">
              {label}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
