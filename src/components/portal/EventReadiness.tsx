import { Link } from "@tanstack/react-router";

import {
  REMINDER_SEND_AT,
  comms,
  currentEvent,
  eventStats,
  placesLeft,
  readinessStages,
  type PortalEvent,
  type StepState,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const dot: Record<StepState, string> = {
  done: "bg-success",
  scheduled: "bg-gold",
  ready: "bg-wine",
  manual: "bg-warning",
  waiting: "bg-muted-foreground/40",
};

/** "Are we ready?" — confirmations against limits, questionnaires, matching and reminder. */
export function EventReadiness({ event = currentEvent }: { event?: PortalEvent }) {
  const s = eventStats;
  const metrics = [
    { label: "Валидни анкети", value: `${s.validQuestionnaires} / ${s.registrations}`, sub: `${s.needsReview} за преглед`, tone: "text-plum" },
    ...(event.matchingEnabled
      ? [{ label: "Готови за matching", value: String(s.matchReady), sub: `${s.matchReview} чакат преглед`, tone: "text-wine" }]
      : []),
    { label: "Напомняне", value: String(comms.reminderScheduled), sub: `планирани · ${REMINDER_SEND_AT}`, tone: "text-plum" },
  ];
  const stages = event.matchingEnabled ? readinessStages : readinessStages.filter((r) => r.label !== "Matching");

  return (
    <section className="panel min-w-0 overflow-hidden">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 border-b border-border px-5 py-4 sm:flex sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2 className="font-display text-2xl text-plum">Готовност за събитието</h2>
          <span className="text-xs text-muted-foreground">Потвърждения, анкети и етапи</span>
        </div>
        <Link to="/participants" className="shrink-0 text-xs font-medium text-wine hover:underline">
          Участници →
        </Link>
      </div>

      <div className="grid lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4 px-5 py-4">
          <BalanceRow label="Жени" confirmed={s.confirmedWomen} registered={event.women} capacity={event.womenCapacity} bar="bg-wine" />
          <BalanceRow label="Мъже" confirmed={s.confirmedMen} registered={event.men} capacity={event.menCapacity} bar="bg-gold" />
          <BalanceStatus
            event={event}
            pendingWomen={(event.women ?? 0) - s.confirmedWomen}
            pendingMen={(event.men ?? 0) - s.confirmedMen}
          />
        </div>

        <dl className="-mb-px grid grid-cols-1 border-t border-border min-[420px]:grid-cols-3 lg:border-t-0 lg:border-l">
          {metrics.map((m) => (
            <div key={m.label} className="min-w-0 border-b border-border bg-card px-4 py-4 min-[420px]:border-l min-[420px]:first:border-l-0 sm:px-5">
              <dt className="text-[11px] leading-tight text-muted-foreground">{m.label}</dt>
              <dd className={cn("num mt-1 text-2xl", m.tone)}>{m.value}</dd>
              <dd className="mt-0.5 text-[11px] text-muted-foreground">{m.sub}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ol className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border bg-muted/40 px-5 py-3">
        {stages.map((st) => (
          <li key={st.label} className="inline-flex items-center gap-2 text-xs">
            <span className={cn("size-2 rounded-full", dot[st.state])} />
            <span className="font-medium text-foreground">{st.label}</span>
            <span className="text-muted-foreground">{st.note}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function BalanceRow({
  label,
  confirmed,
  registered,
  capacity,
  bar,
}: {
  label: string;
  confirmed: number;
  registered: number | null;
  capacity: number | null;
  bar: string;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm">
          <span className="num text-plum">{confirmed}</span>
          <span className="num text-muted-foreground"> / {capacity ?? "—"}</span>
          <span className="text-muted-foreground"> потвърдени</span>
        </span>
      </div>
      <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full", bar)} style={{ width: capacity ? `${(confirmed / capacity) * 100}%` : "0%" }} />
      </div>
      <div className="mt-1 text-[11px] tabular-nums text-muted-foreground">
        {registered ?? "—"} регистрирани · {confirmed} потвърдени · Лимит: {capacity ?? "—"}
      </div>
    </div>
  );
}

function BalanceStatus({ event, pendingWomen, pendingMen }: { event: PortalEvent; pendingWomen: number; pendingMen: number }) {
  const left = placesLeft(event);
  const parts: string[] = [];
  if (left.women) parts.push(`${left.women} ${left.women === 1 ? "място" : "места"} за жени`);
  if (left.men) parts.push(`${left.men} ${left.men === 1 ? "място" : "места"} за мъже`);
  const free = parts.length ? `Свободни регистрации: ${parts.join(" · ")}.` : "Всички регистрации са запълнени.";
  const pending =
    pendingWomen || pendingMen ? ` Непотвърдени (за преглед): ${pendingWomen} жени и ${pendingMen} мъже.` : "";
  const balanced = event.women !== null && event.women === event.men;
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      <span className={cn("font-semibold", balanced ? "text-success" : "text-warning")}>
        {balanced ? "Балансирана група." : "Групата не е балансирана."}
      </span>{" "}
      {free}
      {pending}
    </p>
  );
}
