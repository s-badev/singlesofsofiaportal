import { Link } from "@tanstack/react-router";
import { Hand, Send } from "lucide-react";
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
import { comms, eventStats } from "@/lib/mock-data";
import { confirmMatchSend, useMatchSend, useMatchingRun } from "@/lib/prototype-state";

export function MatchEmailControl() {
  const [confirm, setConfirm] = useState(false);
  const result = useMatchSend();
  const ready = comms.matchEmailReady;
  const review = comms.matchEmailHeld;
  const total = eventStats.valid;
  const sent = !!result;
  const run = useMatchingRun();

  const steps = [
    { label: run ? "Matching завършен" : "Matching не е стартиран", state: run ? "done" : "current" },
    { label: "Преглед от организатор", state: sent ? "done" : run ? "current" : "todo" },
    { label: `Готови за изпращане · ${ready}`, state: sent ? "done" : "todo" },
    { label: sent ? "Изпратено" : "Изпращане на match имейли", state: sent ? "done" : "todo" },
  ];

  return (
    <div className="panel overflow-hidden">
      <div className="grid gap-0 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0 p-5">
          <div className="flex items-center gap-2">
            <Hand className="size-4 text-wine" strokeWidth={1.6} />
            <span className="eyebrow text-wine">Само с ръчно одобрение</span>
          </div>
          <h2 className="mt-2 font-display text-3xl text-plum">Match имейли</h2>
          <p className="mt-1 max-w-lg text-sm text-muted-foreground">
            Имейлите с резултати никога не тръгват автоматично. Прегледайте двойките и изпратете, когато сте готови.
            Името и контактът на най-доброто съвпадение се показват на участника само след одобрение.
          </p>
          <ol className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs">
            {steps.map((step, i) => (
              <li key={step.label} className="inline-flex items-center gap-2">
                {i > 0 && <span className="text-muted-foreground/50">→</span>}
                <span
                  className={
                    step.state === "done"
                      ? "rounded-full bg-success-soft px-2.5 py-0.5 font-medium text-success"
                      : step.state === "current"
                        ? "rounded-full bg-wine-soft px-2.5 py-0.5 font-semibold text-wine"
                        : "rounded-full bg-neutral-soft px-2.5 py-0.5 text-muted-foreground"
                  }
                >
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
          {result ? (
            <div className="mt-4 flex flex-wrap gap-6">
              <Stat label="Изпратени" value={result.sent} accent />
              <Stat label="Неуспешни" value={result.failed} />
              <Stat label="Пропуснати · чакат преглед" value={result.skipped} warn />
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-6">
              <Stat label="Валидни профила" value={total} />
              <Stat label="Готови" value={ready} accent />
              <Stat label="Чакат преглед" value={review} warn />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center gap-2 border-t border-border bg-muted/40 p-5 md:border-t-0 md:border-l">
          <Button asChild className="h-11 md:h-9">
            {run ? <Link to="/results">Преглед на двойките</Link> : <Link to="/matching">Към matching</Link>}
          </Button>
          <Button variant="outline" className="h-11 md:h-9" disabled={!run} onClick={() => setConfirm(true)}>
            <Send /> {sent ? "Изпрати отново" : "Изпрати match имейли"}
          </Button>
        </div>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl font-medium text-plum">
              {sent ? "Повторно изпращане" : "Потвърдете изпращането"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              {sent
                ? `Match имейлите вече са изпратени. Същите ${ready} участници ще получат имейла отново.`
                : `Ще бъдат изпратени персонализирани match имейли до ${ready} участници.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <p className="text-sm text-muted-foreground">
            {review} участници остават за преглед и няма да получат имейл.
          </p>
          <AlertDialogFooter>
            <AlertDialogCancel>Отказ</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const r = confirmMatchSend();
                toast(`${r.sent} изпратени · ${r.failed} неуспешни · ${r.skipped} чакат преглед`, {
                  description: "Прототип — няма връзка с n8n, нищо не е изпратено.",
                });
              }}
            >
              {sent ? "Изпрати отново" : "Потвърди изпращането"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Stat({ label, value, accent, warn }: { label: string; value: number; accent?: boolean; warn?: boolean }) {
  return (
    <div>
      <div className={`num text-3xl ${accent ? "text-wine" : warn ? "text-warning" : "text-plum"}`}>{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
