import { Link } from "@tanstack/react-router";

import { currentEvent, eventStats, placesLeft, readinessStages, type PortalEvent, type StepState } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const dot: Record<StepState, string> = {
  done: "bg-success",
  scheduled: "bg-gold",
  ready: "bg-wine",
  manual: "bg-warning",
  waiting: "bg-muted-foreground/40",
};

/** Compact operational panel: profile readiness, gender balance and stage checklist. */
export function EventReadiness({ event = currentEvent }: { event?: PortalEvent }) {
  const s = eventStats;
  const metrics = [
    { label: "Регистрации", value: s.registrations, tone: "text-plum" },
    { label: "Валидни профила", value: s.valid, tone: "text-success" },
    { label: "За преглед", value: s.needsReview, tone: "text-warning", link: true },
    ...(event.matchingEnabled
      ? [
          { label: "Готови за matching", value: s.matchReady, tone: "text-wine" },
          { label: "Липсва задължителна информация", value: s.missingRequired, tone: "text-warning" },
        ]
      : []),
  ];
  const stages = event.matchingEnabled ? readinessStages : readinessStages.filter((r) => r.label !== "Matching");

  return (
    <section className="panel min-w-0 overflow-hidden">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 border-b border-border px-5 py-4 sm:flex sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2 className="font-display text-2xl text-plum">Готовност за събитието</h2>
          <span className="text-xs text-muted-foreground">Профили, баланс и етапи</span>
        </div>
        <Link to="/participants" className="shrink-0 text-xs font-medium text-wine hover:underline">
          Участници →
        </Link>
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr]">
        <dl className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 [&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-1">
          {metrics.map((m) => (
            <div key={m.label} className="min-w-0 border-r border-b border-border bg-card px-4 py-4 sm:px-5">
              <dt className="text-[11px] leading-tight text-muted-foreground">{m.label}</dt>
              <dd className={cn("mt-1 font-display text-3xl tabular-nums", m.tone)}>{m.value}</dd>
            </div>
          ))}
        </dl>

        <div className="space-y-3 border-t border-border px-5 py-4 lg:border-t-0 lg:border-l">
          <BalanceRow label="Жени" confirmed={s.validWomen} registered={event.women} capacity={event.womenCapacity} bar="bg-wine" />
          <BalanceRow label="Мъже" confirmed={s.validMen} registered={event.men} capacity={event.menCapacity} bar="bg-gold" />
          <BalanceStatus event={event} pendingWomen={(event.women ?? 0) - s.validWomen} pendingMen={(event.men ?? 0) - s.validMen} />
        </div>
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
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-[12px] tabular-nums sm:text-[13px]">
          <span className="text-plum">{confirmed}</span>
          <span className="text-muted-foreground"> / {capacity ?? "—"} потвърдени</span>
          {registered !== null && <span className="text-muted-foreground"> · {registered} рег.</span>}
        </span>
      </div>
      <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full", bar)} style={{ width: capacity ? `${(confirmed / capacity) * 100}%` : "0%" }} />
      </div>
    </div>
  );
}

function BalanceStatus({ event, pendingWomen, pendingMen }: { event: PortalEvent; pendingWomen: number; pendingMen: number }) {
  const left = placesLeft(event);
  const parts: string[] = [];
  if (left.women) parts.push(`${left.women} ${left.women === 1 ? "място" : "места"} за жени`);
  if (left.men) parts.push(`${left.men} ${left.men === 1 ? "място" : "места"} за мъже`);
  const free = parts.length ? `Свободни: ${parts.join(" · ")}.` : "Всички места са заети.";
  const pending =
    pendingWomen || pendingMen ? ` Чакат преглед: ${pendingWomen} жени и ${pendingMen} мъже.` : "";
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
