import { AlertTriangle, ArrowLeft, Ban, Check, Clock, Hand, Search, X } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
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
import { Input } from "@/components/ui/input";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { REMINDER_SEND_AT, currentEvent, getParticipant, participantReminder, participants as allParticipants, type Participant } from "@/lib/mock-data";
import { decideParticipant, usePortalStats, usePrototypeState, useTimeline, type Decision } from "@/lib/prototype-state";
import { cn } from "@/lib/utils";
import { StatusPill } from "./StatusPill";

const filters = [
  { key: "F", label: "Жени" },
  { key: "M", label: "Мъже" },
  { key: "valid", label: "Валидна анкета" },
  { key: "reg-review", label: "Регистрация за преглед" },
  { key: "match-info", label: "Липсва информация за matching" },
  { key: "ready", label: "Готови за matching" },
  { key: "approval", label: "Чака одобрение на match" },
] as const;
export type FilterKey = (typeof filters)[number]["key"];
export const isFilterKey = (v: string): v is FilterKey => filters.some((f) => f.key === v);

function matchesFilter(p: Participant, f: FilterKey) {
  switch (f) {
    case "F":
    case "M":
      return p.gender === f;
    case "valid":
      return p.registration === "valid" && p.organizerStatus === "active";
    case "reg-review":
      return p.registration === "needs_review" && p.organizerStatus === "active";
    case "match-info":
      return p.matching === "waiting" && p.organizerStatus === "active";
    case "ready":
      return p.matching === "ready";
    case "approval":
      return p.matchEmail === "waiting";
  }
}


/* Quiet treatment for normal states; pills are reserved for things that need attention. */
function Ok({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap text-muted-foreground">
      <Check className="size-3.5 text-success/70" strokeWidth={2} /> {children}
    </span>
  );
}
function Muted({ icon: Icon, children }: { icon?: typeof Clock; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap text-muted-foreground">
      {Icon && <Icon className="size-3.5 opacity-60" strokeWidth={1.8} />} {children}
    </span>
  );
}
const dash = <span className="text-muted-foreground/50">—</span>;

function RegCell({ p }: { p: Participant }) {
  if (p.organizerStatus === "excluded") return <StatusPill tone="danger">Изключен</StatusPill>;
  if (p.organizerStatus === "withdrawn") return <StatusPill tone="neutral">Отказал участие</StatusPill>;
  if (p.registration === "needs_review") return <StatusPill tone="warning">За преглед</StatusPill>;
  return <Ok>Регистриран</Ok>;
}
function QuestionnaireCell({ p }: { p: Participant }) {
  if (p.questionnaire !== "complete") return <StatusPill tone="warning">Липсва информация</StatusPill>;
  return p.registration === "valid" ? <Ok>Валидна анкета</Ok> : <Muted>Попълнен · за преглед</Muted>;
}
/** Confirmed attendance — separate from registration and from questionnaire validity. */
function AttendanceCell({ p }: { p: Participant }) {
  if (p.organizerStatus !== "active") return dash;
  if (p.confirmation === "failed") return <StatusPill tone="danger">Неуспешен имейл</StatusPill>;
  return p.attendance === "confirmed" ? <Ok>Потвърден</Ok> : <Muted icon={Clock}>Чака потвърждение</Muted>;
}
function ReminderCell({ p }: { p: Participant }) {
  const reminder = participantReminder(p, useTimeline().reminderPhase);
  if (reminder === "failed") return <StatusPill tone="danger">Неуспешно</StatusPill>;
  if (reminder === "sent") return <Ok>Изпратено</Ok>;
  if (reminder === "scheduled") return <Muted icon={Clock}>Планирано</Muted>;
  return dash;
}
function MatchingCell({ p }: { p: Participant }) {
  if (p.matching === "ready") return <Ok>Готов за matching</Ok>;
  if (p.matching === "waiting") return <StatusPill tone="warning">Липсва информация</StatusPill>;
  return dash;
}
function MatchEmailCell({ p }: { p: Participant }) {
  if (p.matchEmail === "sent") return <Ok>Изпратено</Ok>;
  if (p.matchEmail === "approved") return <Ok>Одобрено</Ok>;
  if (p.matchEmail === "waiting") return <Muted icon={Hand}>Чака одобрение</Muted>;
  return dash;
}

function Avatar({ p, size }: { p: Participant; size: string }) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
        size,
        p.gender === "F" ? "bg-wine-soft text-wine" : "bg-gold-soft text-plum",
      )}
    >
      {p.name
        .split(" ")
        .map((x) => x[0])
        .join("")}
    </div>
  );
}

const needsAttention = (p: Participant) =>
  p.organizerStatus !== "active" || p.registration === "needs_review" || p.matching === "waiting";

export function ParticipantsTable({
  limit,
  initialFilter,
  openId: controlledOpenId,
  onOpenChange,
}: {
  limit?: number;
  initialFilter?: FilterKey | undefined;
  /** Optional controlled detail view (e.g. opened from global search). */
  openId?: string | null;
  onOpenChange?: (id: string | null) => void;
}) {
  const [active, setActive] = useState<FilterKey[]>(initialFilter ? [initialFilter] : []);
  const [q, setQ] = useState("");
  const [localOpenId, setLocalOpenId] = useState<string | null>(null);
  const openId = controlledOpenId !== undefined ? controlledOpenId : localOpenId;
  const setOpenId = (id: string | null) => (onOpenChange ? onOpenChange(id) : setLocalOpenId(id));
  const proto = usePrototypeState();
  const { view } = usePortalStats();
  const decisions = proto.decisions;

  const rows = useMemo(() => {
    const genderFilters = active.filter((f) => f === "F" || f === "M");
    const other = active.filter((f) => f !== "F" && f !== "M");
    const query = q.trim().toLowerCase();
    return view.filter(
      (p) =>
        (genderFilters.length === 0 || genderFilters.some((f) => matchesFilter(p, f))) &&
        other.every((f) => matchesFilter(p, f)) &&
        (!query || p.name.toLowerCase().includes(query) || p.id.toLowerCase().includes(query)),
    );
  }, [active, q, view]);

  const shown = limit ? rows.slice(0, limit) : rows;
  const open = openId ? view.find((p) => p.id === openId) ?? null : null;

  const toggle = (f: FilterKey) =>
    setActive((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  const decide = (p: Participant, d: Decision) => {
    decideParticipant(p.id, d);
    setOpenId(null);
    const msg = { approved: "одобрен", kept: "оставен за преглед", excluded: "изключен" }[d];
    toast(`${p.id} е ${msg}`, { description: "Примерна операция — запазва се само в този браузър." });
  };

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.6} />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Име или ID…"
            className="h-10 pl-9 text-sm md:h-8"
            aria-label="Търсене на участник"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => {
            const on = active.includes(f.key);
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => toggle(f.key)}
                aria-pressed={on}
                className={cn(
                  "min-h-9 rounded-full border px-3 py-1 text-xs font-medium transition-colors md:min-h-0",
                  on
                    ? "border-wine bg-wine text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-wine/40 hover:text-wine",
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">
          {rows.length} от {allParticipants.length}
        </span>
      </div>

      {/* Phones: one card per participant */}
      <ul className="divide-y divide-border md:hidden">
        {shown.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => setOpenId(p.id)}
              className={cn(
                "flex w-full min-w-0 items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/40",
                needsAttention(p) && !decisions[p.id] && "bg-warning-soft/40",
              )}
            >
              <Avatar p={p} size="mt-0.5 size-8" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate text-sm font-medium text-foreground">{p.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{p.id}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {p.gender === "F" ? "Жена" : "Мъж"} · {p.age} г.
                  {!needsAttention(p) && <> · {p.attendance === "confirmed" ? "потвърден" : "регистриран"}{p.matching === "ready" ? " · готов за matching" : ""}</>}
                </div>
                {needsAttention(p) && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                    <RegCell p={p} />
                    {p.questionnaire === "needs_review" && <QuestionnaireCell p={p} />}
                    {p.matching === "waiting" && <StatusPill tone="warning">Липсва информация за matching</StatusPill>}
                  </div>
                )}
              </div>
            </button>
          </li>
        ))}
      </ul>

      {/* Tablet & desktop: full table, scrolls inside its own container */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1080px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/50 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {["Участник", "ID", "Пол", "Възраст", "Регистрация", "Участие", "Въпросник", "Напомняне", "Matching", "Match имейл"].map(
                (h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr
                key={p.id}
                onClick={() => setOpenId(p.id)}
                className={cn(
                  "cursor-pointer border-b border-border/70 transition-colors hover:bg-accent/40",
                  needsAttention(p) && !decisions[p.id] && "bg-warning-soft/40",
                )}
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar p={p} size="size-7" />
                    <span className="whitespace-nowrap font-medium text-foreground">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{p.id}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{p.gender === "F" ? "Жена" : "Мъж"}</td>
                <td className="px-4 py-2.5 tabular-nums">{p.age}</td>
                <td className="px-4 py-2.5"><RegCell p={p} /></td>
                <td className="px-4 py-2.5"><AttendanceCell p={p} /></td>
                <td className="px-4 py-2.5"><QuestionnaireCell p={p} /></td>
                <td className="px-4 py-2.5"><ReminderCell p={p} /></td>
                <td className="px-4 py-2.5"><MatchingCell p={p} /></td>
                <td className="px-4 py-2.5"><MatchEmailCell p={p} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        {/* Phones (≤430px): full-screen sheet with sticky back bar; larger screens keep the side drawer. */}
        <SheetContent className="w-full overflow-y-auto overscroll-contain bg-card max-[431px]:h-[100dvh] max-[431px]:max-w-none max-[431px]:border-l-0 max-[431px]:p-0 max-[431px]:[&>button:first-child]:hidden sm:max-w-md">
          <div className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-card/95 px-2 backdrop-blur min-[431px]:hidden">
            <SheetClose className="flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-wine">
              <ArrowLeft className="size-4" strokeWidth={1.8} /> Участници
            </SheetClose>
            <SheetClose aria-label="Затвори" className="flex size-11 items-center justify-center rounded-md text-muted-foreground">
              <X className="size-5" strokeWidth={1.6} />
            </SheetClose>
          </div>
          <div className="max-[431px]:px-5 max-[431px]:pt-5 max-[431px]:pb-[calc(2rem+env(safe-area-inset-bottom))]">
            {open && (
              <ParticipantDrawer
                p={open}
                decision={decisions[open.id]}
                approvedPartnerId={proto.approvals[open.id]}
                runStarted={!!proto.matchingRun}
                onDecide={(d) => decide(open, d)}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

const label = {
  attendance: { confirmed: "Потвърден", pending: "Чака потвърждение" },
  questionnaire: { complete: "Попълнен", needs_review: "За преглед" },
  confirmation: { sent: "Изпратено", pending: "Чака", failed: "Неуспешно" },
  reminder: { scheduled: `Планирано · ${REMINDER_SEND_AT}`, sent: "Изпратено", failed: "Неуспешно", none: "—" },
  matching: { ready: "Готов за matching", waiting: "Липсва информация за matching", none: "Не се прилага" },
  matchEmail: { waiting: "Чака одобрение", approved: "Одобрено", sent: "Изпратено", none: "—" },
  organizerStatus: { active: "Активен", withdrawn: "Отказал участие", excluded: "Изключен" },
} as const;

function ParticipantDrawer({
  p,
  decision,
  approvedPartnerId,
  runStarted,
  onDecide,
}: {
  p: Participant;
  decision?: Decision | undefined;
  approvedPartnerId?: string | undefined;
  runStarted: boolean;
  onDecide: (d: Decision) => void;
}) {
  const { reminderPhase } = useTimeline();
  const partner = approvedPartnerId ? getParticipant(approvedPartnerId) : undefined;
  const approvedMatch =
    p.matching !== "ready" ? "—" : !runStarted ? "Matching не е стартиран" : partner ? `${partner.name} · ${partner.id}` : "Чака одобрение";
  const [confirmExclude, setConfirmExclude] = useState(false);
  const needsReview = p.registration === "needs_review" && p.organizerStatus === "active";
  const attention = (v: string) =>
    ["Липсва информация за matching", "За преглед", "Неуспешно", "Изключен", "Отказал участие"].includes(v);

  const facts: [string, string][] = [
    ["Пол", p.gender === "F" ? "Жена" : "Мъж"],
    ["Възраст", `${p.age} г.`],
    ["Регистриран", p.registeredAt],
  ];
  const statuses: [string, string][] = [
    ["Регистрация", p.registration === "valid" ? "Регистриран" : "За преглед"],
    ["Участие", label.attendance[p.attendance]],
    [
      "Въпросник",
      p.questionnaire === "complete" && p.registration === "valid" ? "Валидна анкета" : label.questionnaire[p.questionnaire],
    ],
    ["Имейл за потвърждение", label.confirmation[p.confirmation]],
    ["Напомняне", label.reminder[participantReminder(p, reminderPhase)]],
    ["Matching", label.matching[p.matching]],
    ["Одобрен match", approvedMatch],
    ["Match имейл", label.matchEmail[p.matchEmail]],
    ["Статус при организатора", label.organizerStatus[p.organizerStatus]],
  ];

  return (
    <div className="flex min-h-full flex-col">
      <SheetHeader className="text-left">
        <div className="eyebrow text-gold">{needsReview ? "Преглед на регистрация" : "Участник"}</div>
        <SheetTitle className="font-display text-3xl font-medium text-plum">{p.name}</SheetTitle>
        <SheetDescription className="text-xs">
          <span className="font-mono">{p.id}</span> · {currentEvent.name}
        </SheetDescription>
      </SheetHeader>

      <div className="mt-5 space-y-4">
        <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-border bg-border text-sm">
          {facts.map(([k, v]) => (
            <div key={k} className="min-w-0 bg-card px-3 py-2.5">
              <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 truncate font-medium tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>

        {p.issue && (
          <div className="rounded-md border border-warning/30 bg-warning-soft px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-warning">
              <AlertTriangle className="size-4" /> Изисква внимание
            </div>
            <p className="mt-1 text-sm text-foreground">{p.issue}</p>
          </div>
        )}

        <dl className="divide-y divide-border rounded-md border border-border text-sm">
          {statuses.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className={cn("text-right font-medium", attention(v) ? "text-warning" : "text-foreground")}>{v}</dd>
            </div>
          ))}
        </dl>

        <div className="rounded-md bg-muted/60 px-4 py-3 text-sm">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Последна активност</div>
          <div className="mt-0.5 font-medium">{p.lastActivity.text}</div>
          <div className="text-xs tabular-nums text-muted-foreground">{p.lastActivity.at}</div>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Отговорите от въпросника не се показват тук. Решението остава изцяло за организатора — порталът не
          одобрява и не изключва никого автоматично.
        </p>
        {decision && (
          <div className="text-xs text-muted-foreground">
            Последно решение:{" "}
            <span className="font-semibold text-wine">
              {{ approved: "Одобрен", kept: "Оставен за преглед", excluded: "Изключен" }[decision]}
            </span>
          </div>
        )}
      </div>

      {p.organizerStatus === "active" && (
        <div className="mt-auto grid gap-2 border-t border-border pt-4">
          {needsReview && (
            <>
              <Button onClick={() => onDecide("approved")}>
                <Check /> Одобри
              </Button>
              <Button variant="outline" onClick={() => onDecide("kept")}>
                <Clock /> Остави за преглед
              </Button>
            </>
          )}
          <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirmExclude(true)}>
            <Ban /> Изключи участник
          </Button>
        </div>
      )}

      <AlertDialog open={confirmExclude} onOpenChange={setConfirmExclude}>
        <AlertDialogContent className="bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl font-medium text-plum">Изключване на {p.name}?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-foreground">
              Участникът няма да бъде включен в matching и няма да получава имейли за събитието.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отказ</AlertDialogCancel>
            <AlertDialogAction onClick={() => onDecide("excluded")}>Изключи</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
