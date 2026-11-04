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
import { sendMatchEmails, useMatchSend, usePortalStats } from "@/lib/prototype-state";

const people = (n: number) => `${n} ${n === 1 ? "участник" : "участници"}`;

/** Match emails go only to participants with an organizer-approved match, and only after confirmation. */
export function MatchEmailControl() {
  const [confirm, setConfirm] = useState(false);
  const send = useMatchSend();
  const st = usePortalStats();
  const run = st.runStarted;
  const eligible = st.eligibleToSend;

  const steps = [
    { label: run ? "Matching завършен" : "Matching не е стартиран", state: run ? "done" : "current" },
    { label: `Одобрени · ${st.approved} от ${st.inRun || st.matchReady}`, state: !run ? "todo" : st.waitingApproval === 0 ? "done" : "current" },
    { label: `Изпратени · ${st.emailsSent}`, state: st.emailsSent > 0 ? (eligible > 0 ? "current" : "done") : "todo" },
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
            Имейл получават само участниците с одобрен match. Нищо не тръгва автоматично — изпращането става след
            вашето потвърждение.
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
          <div className="mt-4 flex flex-wrap gap-6">
            <Stat label="Одобрени" value={st.approved} accent />
            <Stat label="Чакат одобрение" value={st.waitingApproval} warn />
            <Stat label="Изпратени" value={st.emailsSent} />
            {send && <Stat label="Неуспешни" value={send.failed} />}
          </div>
          {send && <p className="mt-3 text-[11px] text-muted-foreground">Последно изпращане: {send.at} · примерна операция — няма реално изпратени имейли.</p>}
        </div>
        <div className="flex flex-col justify-center gap-2 border-t border-border bg-muted/40 p-5 md:border-t-0 md:border-l">
          <Button asChild className="h-11 md:h-9">
            {run ? <Link to="/results">Преглед на двойките</Link> : <Link to="/matching">Към matching</Link>}
          </Button>
          <Button variant="outline" className="h-11 md:h-9" disabled={!run || eligible === 0} onClick={() => setConfirm(true)}>
            <Send /> {st.emailsSent > 0 ? `Изпрати на новите одобрени · ${eligible}` : `Изпрати match имейли · ${eligible}`}
          </Button>
          {run && eligible === 0 && (
            <p className="max-w-[16rem] text-[11px] text-muted-foreground">
              {st.approved === 0 ? "Първо одобрете match-ове в Резултати." : "Всички одобрени вече са получили имейл."}
            </p>
          )}
        </div>
      </div>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl font-medium text-plum">Потвърдете изпращането</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              Ще бъдат изпратени match имейли до {eligible} {eligible === 1 ? "одобрен участник" : "одобрени участници"}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {st.waitingApproval > 0 && (
            <p className="text-sm text-muted-foreground">
              {people(st.waitingApproval)} все още {st.waitingApproval === 1 ? "чака" : "чакат"} одобрение и няма да получат имейл.
            </p>
          )}
          <p className="text-xs text-muted-foreground">Примерна операция — няма реално изпратени имейли.</p>
          <AlertDialogFooter>
            <AlertDialogCancel>Отказ</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const r = sendMatchEmails();
                toast(`${r.sent} изпратени · ${r.failed} неуспешни · ${r.waiting} чакат одобрение`, {
                  description: "Примерна операция — няма реално изпратени имейли.",
                });
              }}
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
      <div className={`num text-3xl ${accent ? "text-wine" : warn ? "text-warning" : "text-plum"}`}>{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
