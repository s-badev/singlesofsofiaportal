import { CalendarClock, Hand, Mail, MailCheck, MessageSquareHeart, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { currentEvent, failedEmails } from "@/lib/mock-data";
import { useMatchSend, usePortalStats, useTimeline } from "@/lib/prototype-state";
import { cn } from "@/lib/utils";
import { StatusPill } from "./StatusPill";

const icons = {
  confirmation: MailCheck,
  reminder: CalendarClock,
  match: Hand,
  thanks: MessageSquareHeart,
} as const;

export function AutomationCards() {
  const send = useMatchSend();
  const st = usePortalStats();
  const { automations } = useTimeline();
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {automations.map((base) => {
        const Icon = icons[base.key] ?? Mail;
        const manual = base.key === "match";
        const a =
          manual && st.runStarted
            ? {
                ...base,
                status: st.emailsSent > 0 && st.eligibleToSend === 0 && st.waitingApproval === 0 ? "Изпратено" : "Нужно е одобрение",
                lastRun: send ? send.at : "—",
                primaryLabel: st.emailsSent > 0 ? "Изпратени" : "Одобрени",
                primary: st.emailsSent > 0 ? st.emailsSent : st.approved,
                failed: send ? send.failed : 0,
              }
            : manual
              ? { ...base, primaryLabel: "Одобрени", primary: 0 }
              : base;
        return (
          <div key={a.key} className={cn("panel flex flex-col p-5", manual && "border-wine/30")}>
            <div className="flex items-start justify-between gap-2">
              <div
                className={cn(
                  "flex size-9 items-center justify-center rounded-md",
                  manual ? "bg-wine text-primary-foreground" : "bg-secondary text-wine",
                )}
              >
                <Icon className="size-4" strokeWidth={1.6} />
              </div>
              <StatusPill tone={a.status === "Изпратено" ? "success" : a.tone}>{a.status}</StatusPill>
            </div>
            <h3 className="mt-4 font-display text-xl leading-tight text-plum">{a.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{a.description}</p>
            <dl className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Последно изпълнение</dt>
                <dd className="text-right font-medium">{a.lastRun}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Следващо</dt>
                <dd className="text-right font-medium">{manual && st.runStarted ? `${st.waitingApproval} чакат одобрение` : a.nextRun}</dd>
              </div>
            </dl>
            <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
              <div className="rounded-md bg-muted px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{a.primaryLabel}</div>
                <div className="num text-xl text-plum">{a.primary ?? "—"}</div>
              </div>
              <div className="rounded-md bg-muted px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Неуспешни</div>
                <div className="num text-xl text-plum">{a.failed ?? "—"}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CommunicationPanels() {
  const [open, setOpen] = useState(false);
  const st = usePortalStats();
  return (
    <div className="panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-2xl text-plum">Статус на комуникацията</h2>
          <span className="text-xs text-muted-foreground">{currentEvent.name}</span>
        </div>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          Неуспешни имейли · {failedEmails.length}
        </Button>
      </div>
      <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4 xl:divide-x">
        {useTimelineStatus().map((c) => {
          const isMatch = c.key === "match";
          const pool = st.runStarted ? st.inRun : st.matchReady;
          const value = isMatch ? `${st.emailsSent} / ${pool}` : c.value;
          const sub = isMatch
            ? st.runStarted
              ? `изпратени · ${st.approved} одобрени · ${st.waitingApproval} чакат одобрение`
              : "изпратени · matching още не е стартиран"
            : c.sub;
          const progress = isMatch ? (pool ? Math.round((st.emailsSent / pool) * 100) : 0) : c.progress;
          return (
            <div key={c.key} className="px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">{c.label}</span>
                {c.failed > 0 && <StatusPill tone="danger">{c.failed} неуспешни</StatusPill>}
              </div>
              <div className="num mt-2 text-2xl text-plum">{value}</div>
              <div className="text-xs text-muted-foreground">{sub}</div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full", c.tone === "success" ? "bg-success" : c.tone === "gold" ? "bg-gold" : "bg-wine")}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-medium text-plum">Неуспешни имейли</DialogTitle>
            <DialogDescription>Прегледайте и изпратете отново ръчно, ако е нужно.</DialogDescription>
          </DialogHeader>
          {failedEmails.length === 0 ? (
            <p className="rounded-md border border-border px-4 py-6 text-center text-sm text-muted-foreground">
              Няма неуспешни имейли за {currentEvent.name}.
            </p>
          ) : (
            <div className="divide-y divide-border rounded-md border border-border">
              {failedEmails.map((f) => (
                <div key={f.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">
                      {f.name} <span className="font-mono text-xs text-muted-foreground">{f.id}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {f.flow} · {f.reason} · {f.at}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast("Повторен опит е маркиран", { description: "Прототип — нищо не е изпратено." })}
                  >
                    <RotateCcw /> Опитай пак
                  </Button>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Communication status rows at the current time. */
function useTimelineStatus() {
  return useTimeline().communicationStatus;
}
