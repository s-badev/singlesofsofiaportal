import { Check, Clock, Hand, Sparkles } from "lucide-react";

import { workflow, type StepState } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { StatusPill } from "./StatusPill";

const stateTone: Record<StepState, "success" | "gold" | "wine" | "warning" | "neutral"> = {
  done: "success",
  scheduled: "gold",
  ready: "wine",
  manual: "warning",
  waiting: "neutral",
};

function StepIcon({ state }: { state: StepState }) {
  const base = "relative z-10 flex size-9 items-center justify-center rounded-full border";
  if (state === "done")
    return (
      <div className={cn(base, "border-wine bg-wine text-primary-foreground")}>
        <Check className="size-4" strokeWidth={2} />
      </div>
    );
  if (state === "ready")
    return (
      <div className={cn(base, "border-wine bg-card text-wine ring-4 ring-wine/10")}>
        <Sparkles className="size-4" strokeWidth={1.6} />
      </div>
    );
  if (state === "manual")
    return (
      <div className={cn(base, "border-warning bg-warning-soft text-warning")}>
        <Hand className="size-4" strokeWidth={1.6} />
      </div>
    );
  return (
    <div className={cn(base, "border-gold/60 bg-card text-gold")}>
      <Clock className="size-4" strokeWidth={1.6} />
    </div>
  );
}

export function EventTimeline() {
  const doneCount = workflow.filter((s) => s.state === "done").length;
  const pct = ((doneCount - 0.5) / (workflow.length - 1)) * 100;

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-6 py-4">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-2xl text-plum">Пътят на събитието</h2>
          <span className="text-xs text-muted-foreground">От регистрация до последваща връзка</span>
        </div>
        <span className="text-xs text-muted-foreground">
          <span className="font-semibold text-wine">{doneCount}</span> от {workflow.length} етапа завършени
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="relative grid min-w-[880px] grid-cols-6 px-6 pt-7 pb-6">
          {/* rail */}
          <div className="absolute top-[46px] right-[calc(100%/12+12px)] left-[calc(100%/12+12px)] h-px bg-border" />
          <div
            className="absolute top-[46px] left-[calc(100%/12+12px)] h-px bg-wine"
            style={{ width: `calc((100% - 100%/6 - 24px) * ${pct / 100})` }}
          />
          {workflow.map((step) => (
            <div key={step.n} className="flex flex-col items-center px-2 text-center">
              <StepIcon state={step.state} />
              <div className="mt-3 font-mono text-[10px] tracking-widest text-gold">{step.n}</div>
              <div className="mt-0.5 font-display text-xl leading-tight text-plum">{step.title}</div>
              <div className="mt-2">
                <StatusPill tone={stateTone[step.state]}>{step.status}</StatusPill>
              </div>
              <p className="mt-2 max-w-[150px] text-[11px] leading-snug text-muted-foreground">{step.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
