import { Link } from "@tanstack/react-router";
import { ChevronDown, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  activeMatchingProvider,
  currentEvent,
  eventStats,
  matchingAudit,
  matchingLabel,
  matchingSummary,
} from "@/lib/mock-data";
import { startMatchingRun, useMatchingRun, useMatchingStatus, usePortalStats } from "@/lib/prototype-state";
import { StatusPill } from "./StatusPill";

const fmt = (n: number) => n.toLocaleString("bg-BG");

export function MatchingOverview() {
  const s = matchingSummary;
  const [rerun, setRerun] = useState(false);
  const run = useMatchingRun();
  const st = usePortalStats();
  const status = matchingLabel[useMatchingStatus(currentEvent)];
  const cells = [
    { label: run ? "Участници в matching" : "Готови за matching", value: fmt(run ? st.inRun : st.matchReady) },
    { label: "Предложени match-ове", value: run ? fmt(st.inRun * currentEvent.topN) : "—" },
    { label: "Липсва информация", value: fmt(st.matchInfoMissing) },
    { label: "Одобрени", value: run ? `${fmt(st.approved)} / ${fmt(st.inRun)}` : "—" },
  ];
  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <div className="eyebrow text-gold">Събитие</div>
          <h2 className="mt-1 font-display text-[clamp(1.875rem,8vw,2.25rem)] leading-tight text-plum">{currentEvent.name}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusPill tone="wine">{status.label}</StatusPill>
            <span className="text-xs text-muted-foreground">
              Доставчик <span className="font-medium text-foreground">{s.provider}</span> ·{" "}
              {run ? `последно изпълнение ${run.at.toLowerCase()}` : "matching още не е стартиран"}
            </span>
          </div>
        </div>
        <div className="grid w-full gap-2 min-[400px]:grid-cols-2 sm:flex sm:w-auto">
          {run ? (
            <>
              <Button variant="outline" className="h-11 sm:order-1 sm:h-9" onClick={() => setRerun(true)}>
                <RotateCcw /> Пусни matching отново
              </Button>
              <Button asChild className="h-11 sm:order-2 sm:h-9">
                <Link to="/results">Виж резултатите</Link>
              </Button>
            </>
          ) : (
            <Button
              className="h-11 sm:h-9"
              onClick={() => {
                startMatchingRun();
                toast(`Matching е стартиран за ${fmt(st.matchReady)} участници`, {
                  description: `Примерна операция — ${activeMatchingProvider.name} не е извикан; показват се примерни резултати.`,
                });
              }}
            >
              Стартирай matching
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 border-t border-border md:grid-cols-4">
        {cells.map((c, i) => (
          <div key={c.label} className={`min-w-0 px-4 py-5 sm:px-6 ${i > 0 ? "md:border-l" : ""} ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} border-border`}>
            <div className="text-xs text-muted-foreground">{c.label}</div>
            <div className="num mt-1 text-[clamp(1.5rem,7vw,1.875rem)] text-plum">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="border-t border-border bg-muted/40 px-6 py-3 text-xs text-muted-foreground">
        Порталът само показва резултатите от {activeMatchingProvider.name}. Тук не се изчисляват съвпадения.
      </div>

      <AlertDialog open={rerun} onOpenChange={setRerun}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl font-medium text-plum">Пусни matching отново?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              Съществуващите резултати ще бъдат заменени с нов matching run. В прототипа резултатите и одобренията остават
              непроменени.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отказ</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                toast("Нов matching run е заявен", {
                  description: `Прототип — ${activeMatchingProvider.name} не е извикан, резултатите не са променени.`,
                })
              }
            >
              Пусни отново
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function MatchingAudit() {
  const [open, setOpen] = useState(false);
  const run = useMatchingRun();
  const rows = [
    ...matchingAudit.slice(0, 2),
    { label: "Run ID", value: run ? "claude_prototype_run" : "— (не е стартиран)" },
    ...matchingAudit.slice(2),
  ];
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
          {rows.map((a) => (
            <div key={a.label} className="flex justify-between gap-3 text-xs">
              <dt className="shrink-0 text-muted-foreground">{a.label}</dt>
              <dd className="min-w-0 truncate text-right font-mono text-foreground">{a.value}</dd>
            </div>
          ))}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function MatchingSummaryCard() {
  const s = matchingSummary;
  const st = usePortalStats();
  const run = useMatchingRun();
  const status = matchingLabel[useMatchingStatus(currentEvent)];
  return (
    <div className="panel flex h-full flex-col p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl text-plum">Matching</h2>
        <StatusPill tone="wine">{status.label}</StatusPill>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">{s.provider} · {run ? run.at : "още не е стартиран"}</p>
      <dl className="mt-4 space-y-3">
        <Row label={run ? "Участници в matching" : "Готови за matching"} value={fmt(run ? st.inRun : st.matchReady)} />
        <Row label="Одобрени match-ове" value={run ? fmt(st.approved) : "—"} />
        <Row label="Чакат одобрение" value={run ? fmt(st.waitingApproval) : "—"} />
        <Row label="Изпратени match имейли" value={fmt(st.emailsSent)} />
      </dl>
      <div className="mt-auto pt-4">
        <Button asChild size="sm" variant="outline" className="w-full">
          <Link to="/matching">Към matching</Link>
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-border/70 pb-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="num text-xl text-plum">{value}</dd>
    </div>
  );
}

export function MatchingReadiness() {
  const st = usePortalStats();
  const run = useMatchingRun();
  const total = eventStats.registrations;
  const rows: { label: string; value: string; tone?: string | undefined }[] = [
    { label: "Валидни въпросници", value: `${fmt(st.valid)} / ${fmt(total)}` },
    { label: "Готови за matching", value: fmt(st.matchReady), tone: "text-wine" },
    { label: "Matching завършен", value: run ? "Да" : "Не", tone: run ? "text-success" : undefined },
    { label: "Липсва информация за matching", value: fmt(st.matchInfoMissing), tone: "text-warning" },
    { label: "Одобрени match-ове", value: run ? fmt(st.approved) : "—", tone: st.approved ? "text-success" : undefined },
    { label: "Изпратени match имейли", value: fmt(st.emailsSent) },
  ];
  return (
    <div className="panel">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-5 py-4">
        <h2 className="font-display text-2xl text-plum">Готовност за matching</h2>
        <span className="text-xs text-muted-foreground">Одобрението от организатор е задължително</span>
      </div>
      <dl className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0 border-r border-b border-border bg-card px-4 py-3.5">
            <dt className="text-[11px] leading-tight text-muted-foreground">{row.label}</dt>
            <dd className={`num mt-1 text-xl ${row.tone ?? "text-plum"}`}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
