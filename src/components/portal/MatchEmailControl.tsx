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
import { eventStats, matchingReadiness } from "@/lib/mock-data";

export function MatchEmailControl() {
  const [confirm, setConfirm] = useState(false);
  const ready = eventStats.matchReady;
  const review = eventStats.matchReview;
  const total = eventStats.valid;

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
            {[
              { label: "Matching завършен", state: "done" },
              { label: "Преглед от организатор", state: "current" },
              { label: `Одобрени двойки · ${matchingReadiness.emailsApproved}`, state: "todo" },
              { label: "Изпращане на match имейли", state: "todo" },
            ].map((step, i) => (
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
          <div className="mt-4 flex flex-wrap gap-6">
            <Stat label="Участници" value={total} />
            <Stat label="Готови" value={ready} accent />
            <Stat label="Изискват преглед" value={review} warn />
          </div>
        </div>
        <div className="flex flex-col justify-center gap-2 border-t border-border bg-muted/40 p-5 md:border-t-0 md:border-l">
          <Button asChild className="h-11 md:h-9">
            <Link to="/results">Преглед на двойките</Link>
          </Button>
          <Button variant="outline" className="h-11 md:h-9" onClick={() => setConfirm(true)}>
            <Send /> Изпрати match имейли
          </Button>
        </div>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl font-medium text-plum">
              Потвърдете изпращането
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              Предстои да изпратите персонализирани match имейли на {ready} участници.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <p className="text-sm text-muted-foreground">
            {review} участници изискват преглед и няма да получат имейл. Това действие не може да бъде отменено.
          </p>
          <AlertDialogFooter>
            <AlertDialogCancel>Отказ</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                toast("Изпращането е потвърдено", {
                  description: "Прототип — няма връзка с n8n, нищо не е изпратено.",
                })
              }
            >
              Потвърди изпращането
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
      <div className={`font-display text-4xl tabular-nums ${accent ? "text-wine" : warn ? "text-warning" : "text-plum"}`}>
        {value}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
