import { Link } from "@tanstack/react-router";
import { ChevronDown, Play } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { currentEvent, eventStats, matchingAudit, matchingReadiness, matchingSummary } from "@/lib/mock-data";
import { StatusPill } from "./StatusPill";

const fmt = (n: number) => n.toLocaleString("bg-BG");

export function MatchingOverview() {
  const s = matchingSummary;
  const cells = [
    { label: "Валидни участници", value: fmt(s.validParticipants) },
    { label: "Възможни двойки", value: fmt(s.possiblePairs) },
    { label: "Допустими двойки", value: fmt(s.eligiblePairs) },
    { label: "Оценени двойки", value: fmt(s.scoredPairs) },
  ];
  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <div className="eyebrow text-gold">Събитие</div>
          <h2 className="mt-1 font-display text-[clamp(1.875rem,8vw,2.25rem)] leading-tight text-plum">{currentEvent.name}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusPill tone="wine">{s.status}</StatusPill>
            <span className="text-xs text-muted-foreground">
              Конфигурация <span className="font-mono text-foreground">{s.config}</span> · последно изпълнение {s.lastRun}
            </span>
          </div>
        </div>
        <div className="grid w-full gap-2 min-[400px]:grid-cols-2 sm:flex sm:w-auto">
          <Button
            variant="outline"
            className="h-11 sm:h-9"
            onClick={() =>
              toast("Стартирането е само в прототипа", {
                description: "Реалният matching се изпълнява от отделната система.",
              })
            }
          >
            <Play /> Стартирай matching
          </Button>
          <Button asChild className="h-11 sm:h-9">
            <Link to="/results">Виж резултатите</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 border-t border-border md:grid-cols-4">
        {cells.map((c, i) => (
          <div key={c.label} className={`min-w-0 px-4 py-5 sm:px-6 ${i > 0 ? "md:border-l" : ""} ${i % 2 ? "border-l" : ""} border-border`}>
            <div className="text-xs text-muted-foreground">{c.label}</div>
            <div className="mt-1 font-display text-[clamp(1.875rem,8vw,2.25rem)] text-plum tabular-nums">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="border-t border-border bg-muted/40 px-6 py-3 text-xs text-muted-foreground">
        Порталът само показва резултати от детерминистичната система за matching. Тук не се изчисляват съвпадения.
      </div>
    </div>
  );
}

export function MatchingAudit() {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border border-dashed border-border">
      <CollapsibleTrigger className="flex w-full items-center justify-between px-5 py-3 text-left">
        <div>
          <div className="eyebrow text-muted-foreground">Технически одит</div>
          <div className="text-xs text-muted-foreground">За справка — не е нужно за ежедневната работа.</div>
        </div>
        <ChevronDown className={`size-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <dl className="grid gap-x-6 gap-y-2 border-t border-dashed border-border px-5 py-4 sm:grid-cols-2">
          {matchingAudit.map((a) => (
            <div key={a.label} className="flex justify-between gap-3 text-xs">
              <dt className="text-muted-foreground">{a.label}</dt>
              <dd className="truncate font-mono text-foreground">{a.value}</dd>
            </div>
          ))}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function MatchingSummaryCard() {
  const s = matchingSummary;
  return (
    <div className="panel flex h-full flex-col p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl text-plum">Matching</h2>
        <StatusPill tone="wine">{s.status}</StatusPill>
      </div>
      <dl className="mt-4 space-y-3">
        <Row label="Готови участници" value={fmt(eventStats.matchReady)} />
        <Row label="Оценени двойки" value={fmt(s.scoredPairs)} />
        <Row label="Двойки за преглед" value={fmt(matchingReadiness.matchesForReview)} />
        <Row label="Одобрени двойки" value={fmt(matchingReadiness.emailsApproved)} />
      </dl>
      <div className="mt-auto pt-4">
        <Button asChild size="sm" variant="outline" className="w-full">
          <Link to="/matching">Към matching</Link>
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b border-border/70 pb-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono text-sm text-wine" : "font-display text-2xl text-plum tabular-nums"}>{value}</dd>
    </div>
  );
}

export function MatchingReadiness() {
  const r = matchingReadiness;
  const total = eventStats.registrations;
  const rows: { label: string; value: string; tone?: string | undefined }[] = [
    { label: "Попълнени въпросници", value: `${fmt(r.questionnairesComplete)} / ${fmt(total)}` },
    { label: "Допустими участници", value: fmt(r.eligible) },
    { label: "Готови за matching", value: fmt(r.ready), tone: "text-wine" },
    { label: "Matching завършен", value: r.matchingCompleted ? "Да" : "Не", tone: r.matchingCompleted ? "text-success" : undefined },
    { label: "Двойки за преглед от организатор", value: fmt(r.matchesForReview), tone: "text-warning" },
    { label: "Одобрени match имейли", value: fmt(r.emailsApproved) },
    { label: "Изпратени match имейли", value: fmt(r.emailsSent) },
  ];
  return (
    <div className="panel">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-5 py-4">
        <h2 className="font-display text-2xl text-plum">Готовност за matching</h2>
        <span className="text-xs text-muted-foreground">Одобрението от организатор е задължително</span>
      </div>
      <dl className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 [&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-1">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0 border-r border-b border-border bg-card px-4 py-3.5">
            <dt className="text-[11px] leading-tight text-muted-foreground">{row.label}</dt>
            <dd className={`mt-1 font-display text-2xl tabular-nums ${row.tone ?? "text-plum"}`}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
