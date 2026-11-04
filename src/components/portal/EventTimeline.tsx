import { Check, Clock, Hand, Sparkles } from "lucide-react";

import { currentEvent, getWorkflow, type PortalEvent, type StepState } from "@/lib/mock-data";
import { useMatchingStatus, useTimeline } from "@/lib/prototype-state";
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

export function EventTimeline({ event = currentEvent }: { event?: PortalEvent }) {
  const matching = useMatchingStatus(event);
  const { now } = useTimeline();
  const workflow = getWorkflow(event, now).map((st) =>
    st.title === "Matching" && matching === "ready_for_review" && event.matching === "ready_to_start"
      ? { ...st, status: "Готово за преглед", state: "done" as StepState }
      : st,
  );
  const n = workflow.length;
  const doneCount = workflow.filter((s) => s.state === "done").length;
  const pct = doneCount === n ? 100 : Math.max(0, ((doneCount - 0.5) / (n - 1)) * 100);
  const half = `100% / ${n * 2}`;

  return (
    <div className="panel min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-border px-5 py-4 md:px-6">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2 className="font-display text-2xl text-plum">Пътят на събитието</h2>
          <span className="text-xs text-muted-foreground">
            {event.matchingEnabled ? "С matching · от регистрация до последваща връзка" : "Без matching · от регистрация до последваща връзка"}
          </span>
        </div>
        <span className="text-xs text-muted-foreground">
          <span className="font-semibold text-wine">{doneCount}</span> от {n} етапа завършени
        </span>
      </div>

      {/* Phones: vertical journey */}
      <ol className="relative px-5 py-5 md:hidden">
        {workflow.map((step, i) => (
          <li key={step.n} className="relative grid grid-cols-[36px_minmax(0,1fr)] gap-x-4 pb-5 last:pb-0">
            {i < n - 1 && (
              <span
                aria-hidden
                className={cn("absolute top-9 bottom-0 left-[17.5px] w-px", step.state === "done" ? "bg-wine" : "bg-border")}
              />
            )}
            <StepIcon state={step.state} />
            <div className="min-w-0 pt-0.5">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-mono text-[10px] tracking-widest text-gold">{step.n}</span>
                <span className="font-display text-xl leading-tight text-plum">{step.title}</span>
              </div>
              <div className="mt-1.5">
                <StatusPill tone={stateTone[step.state]}>{step.status}</StatusPill>
              </div>
              {step.detail && <p className="mt-1.5 text-xs leading-snug text-muted-foreground">{step.detail}</p>}
            </div>
          </li>
        ))}
      </ol>

      {/* Tablet & desktop: horizontal journey */}
      <div className="hidden overflow-x-auto md:block">
        <div
          className="relative grid min-w-[720px] px-6 pt-7 pb-6 lg:min-w-0"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {/* rail */}
          <div
            className="absolute top-[46px] h-px bg-border"
            style={{ left: `calc(${half} + 12px)`, right: `calc(${half} + 12px)` }}
          />
          <div
            className="absolute top-[46px] h-px bg-wine"
            style={{ left: `calc(${half} + 12px)`, width: `calc((100% - 100% / ${n} - 24px) * ${pct / 100})` }}
          />
          {workflow.map((step) => (
            <div key={step.n} className="flex min-w-0 flex-col items-center px-2 text-center">
              <StepIcon state={step.state} />
              <div className="mt-3 font-mono text-[10px] tracking-widest text-gold">{step.n}</div>
              <div className="mt-0.5 font-display text-xl leading-tight text-plum">{step.title}</div>
              <div className="mt-2 max-w-full">
                <StatusPill tone={stateTone[step.state]} className="max-w-full justify-center rounded-lg px-2 py-0.5 text-center leading-4 whitespace-normal">
                  {step.status}
                </StatusPill>
              </div>
              {step.detail && <p className="mt-2 max-w-[150px] text-[11px] leading-snug text-muted-foreground">{step.detail}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
