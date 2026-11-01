import { AlertTriangle, Check, Ban, Search, Clock } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { participants as allParticipants, type Participant, type Tone } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { StatusPill } from "./StatusPill";

const filters = [
  { key: "F", label: "Жени" },
  { key: "M", label: "Мъже" },
  { key: "valid", label: "Валидни" },
  { key: "review", label: "За преглед" },
  { key: "ready", label: "Готови за matching" },
  { key: "email", label: "Чакащ имейл" },
] as const;
type FilterKey = (typeof filters)[number]["key"];

function matchesFilter(p: Participant, f: FilterKey) {
  switch (f) {
    case "F":
    case "M":
      return p.gender === f;
    case "valid":
      return p.registration === "valid";
    case "review":
      return p.registration === "needs_review";
    case "ready":
      return p.matching === "ready";
    case "email":
      return p.matchEmail === "pending";
  }
}

const reg: Record<Participant["registration"], { label: string; tone: Tone }> = {
  valid: { label: "Валиден", tone: "success" },
  needs_review: { label: "За преглед", tone: "warning" },
  withdrawn: { label: "Оттеглен", tone: "neutral" },
};

function Cell({ tone, children }: { tone: Tone; children: string }) {
  return <StatusPill tone={tone}>{children}</StatusPill>;
}
const dash = <span className="text-muted-foreground/60">—</span>;

type Decision = "approved" | "kept" | "excluded";

export function ParticipantsTable({ limit }: { limit?: number }) {
  const [active, setActive] = useState<FilterKey[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Participant | null>(null);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});

  const rows = useMemo(() => {
    const genderFilters = active.filter((f) => f === "F" || f === "M");
    const other = active.filter((f) => f !== "F" && f !== "M");
    const query = q.trim().toLowerCase();
    return allParticipants.filter(
      (p) =>
        (genderFilters.length === 0 || genderFilters.some((f) => matchesFilter(p, f))) &&
        other.every((f) => matchesFilter(p, f)) &&
        (!query || p.name.toLowerCase().includes(query) || p.id.toLowerCase().includes(query)),
    );
  }, [active, q]);

  const shown = limit ? rows.slice(0, limit) : rows;

  const toggle = (f: FilterKey) =>
    setActive((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  const decide = (p: Participant, d: Decision) => {
    setDecisions((cur) => ({ ...cur, [p.id]: d }));
    setOpen(null);
    const msg = { approved: "одобрен", kept: "оставен за преглед", excluded: "изключен" }[d];
    toast(`${p.id} е ${msg}`, { description: "Прототип — решението не се записва никъде." });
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
        <span className="ml-auto text-xs text-muted-foreground">
          {rows.length} от {allParticipants.length}
        </span>
      </div>

      {/* Phones: one card per participant */}
      <ul className="divide-y divide-border md:hidden">
        {shown.map((p) => {
          const d = decisions[p.id];
          const r = d === "approved" ? reg.valid : d === "excluded" ? reg.withdrawn : reg[p.registration];
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => setOpen(p)}
                className={cn(
                  "flex w-full min-w-0 items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/40",
                  p.registration === "needs_review" && !d && "bg-warning-soft/40",
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                    p.gender === "F" ? "bg-wine-soft text-wine" : "bg-gold-soft text-plum",
                  )}
                >
                  {p.name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate text-sm font-medium text-foreground">{p.name}</span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{p.id}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {p.gender === "F" ? "Жена" : "Мъж"} · {p.age} г. · въпросник{" "}
                    {p.questionnaire === "complete" ? "попълнен" : <span className="text-warning">непълен</span>}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Cell tone={r.tone}>{d === "excluded" ? "Изключен" : r.label}</Cell>
                    {p.matching === "ready" && <Cell tone="wine">Matching: готов</Cell>}
                    {p.matching === "review" && <Cell tone="warning">Matching: преглед</Cell>}
                    {p.matchEmail === "pending" && <Cell tone="neutral">Имейл чака одобрение</Cell>}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Tablet & desktop: full table, scrolls inside its own container */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1080px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/50 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {["Участник", "ID", "Пол", "Възраст", "Регистрация", "Въпросник", "Потвърждение", "Напомняне", "Matching", "Match имейл"].map(
                (h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => {
              const d = decisions[p.id];
              const r = d === "approved" ? reg.valid : d === "excluded" ? reg.withdrawn : reg[p.registration];
              return (
                <tr
                  key={p.id}
                  onClick={() => setOpen(p)}
                  className={cn(
                    "cursor-pointer border-b border-border/70 transition-colors hover:bg-accent/40",
                    p.registration === "needs_review" && !d && "bg-warning-soft/40",
                  )}
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                          p.gender === "F" ? "bg-wine-soft text-wine" : "bg-gold-soft text-plum",
                        )}
                      >
                        {p.name
                          .split(" ")
                          .map((x) => x[0])
                          .join("")}
                      </div>
                      <span className="whitespace-nowrap font-medium text-foreground">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{p.id}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{p.gender === "F" ? "Жена" : "Мъж"}</td>
                  <td className="px-4 py-2.5 tabular-nums">{p.age}</td>
                  <td className="px-4 py-2.5">
                    <Cell tone={r.tone}>{d === "excluded" ? "Изключен" : r.label}</Cell>
                  </td>
                  <td className="px-4 py-2.5">
                    {p.questionnaire === "complete" ? (
                      <span className="inline-flex items-center gap-1 text-success">
                        <Check className="size-3.5" /> Попълнен
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-warning">
                        <AlertTriangle className="size-3.5" /> Непълен
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    {p.confirmation === "sent" ? <Cell tone="success">Изпратено</Cell> : <Cell tone="neutral">Изчаква</Cell>}
                  </td>
                  <td className="px-4 py-2.5">
                    {p.reminder === "scheduled" ? <Cell tone="gold">Насрочено</Cell> : dash}
                  </td>
                  <td className="px-4 py-2.5">
                    {p.matching === "ready" ? (
                      <Cell tone="wine">Готов</Cell>
                    ) : p.matching === "review" ? (
                      <Cell tone="warning">Преглед</Cell>
                    ) : (
                      dash
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    {p.matchEmail === "sent" ? (
                      <Cell tone="success">Изпратен</Cell>
                    ) : p.matchEmail === "pending" ? (
                      <Cell tone="neutral">Чака одобрение</Cell>
                    ) : (
                      dash
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full bg-card sm:max-w-md">
          {open && <ReviewDrawer p={open} decision={decisions[open.id]} onDecide={(d) => decide(open, d)} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function ReviewDrawer({
  p,
  decision,
  onDecide,
}: {
  p: Participant;
  decision?: Decision | undefined;
  onDecide: (d: Decision) => void;
}) {
  const needsReview = p.registration === "needs_review";
  return (
    <div className="flex h-full flex-col">
      <SheetHeader className="text-left">
        <div className="eyebrow text-gold">{needsReview ? "Преглед на регистрация" : "Участник"}</div>
        <SheetTitle className="font-display text-3xl font-medium text-plum">{p.name}</SheetTitle>
        <SheetDescription className="font-mono text-xs">
          {p.id} · {p.gender === "F" ? "Жена" : "Мъж"} · {p.age} г. · регистриран {p.registeredAt}
        </SheetDescription>
      </SheetHeader>

      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between rounded-md border border-border px-4 py-3">
          <span className="text-sm text-muted-foreground">Статус</span>
          {needsReview ? <StatusPill tone="warning">За преглед</StatusPill> : <StatusPill tone="success">Валиден</StatusPill>}
        </div>

        {p.issue && (
          <div className="rounded-md border border-warning/30 bg-warning-soft px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-warning">
              <AlertTriangle className="size-4" /> Проблем
            </div>
            <p className="mt-1 text-sm text-foreground">{p.issue}</p>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border text-sm">
          {[
            ["Въпросник", p.questionnaire === "complete" ? "Попълнен" : "Непълен"],
            ["Потвърждение", p.confirmation === "sent" ? "Изпратено" : "Изчаква"],
            ["Напомняне", p.reminder === "scheduled" ? "Насрочено" : "—"],
            ["Matching", p.matching === "ready" ? "Готов" : p.matching === "review" ? "Преглед" : "—"],
          ].map(([k, v]) => (
            <div key={k} className="bg-card px-4 py-2.5">
              <dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 font-medium">{v}</dd>
            </div>
          ))}
        </dl>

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

      {needsReview && (
        <div className="mt-auto grid gap-2 border-t border-border pt-4">
          <Button onClick={() => onDecide("approved")}>
            <Check /> Одобри
          </Button>
          <Button variant="outline" onClick={() => onDecide("kept")}>
            <Clock /> Остави за преглед
          </Button>
          <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onDecide("excluded")}>
            <Ban /> Изключи
          </Button>
        </div>
      )}
    </div>
  );
}
