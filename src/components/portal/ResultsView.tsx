import { ArrowDown, Check, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { getParticipant, getTopMatches, participants, type Dimension, type PairResult, type Participant } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { StatusPill } from "./StatusPill";

const valid = participants.filter((p) => p.registration === "valid");

export function ResultsView({ initialId = "P017" }: { initialId?: string }) {
  const [selectedId, setSelectedId] = useState(initialId);
  const [gender, setGender] = useState<"all" | "F" | "M">("all");
  const [q, setQ] = useState("");
  const [rank, setRank] = useState(1);
  const [approved, setApproved] = useState<Record<string, boolean>>({});

  const list = useMemo(() => {
    const query = q.trim().toLowerCase();
    return valid.filter(
      (p) =>
        (gender === "all" || p.gender === gender) &&
        (!query || p.name.toLowerCase().includes(query) || p.id.toLowerCase().includes(query)),
    );
  }, [gender, q]);

  const selected = getParticipant(selectedId)!;
  const matches = getTopMatches(selectedId);
  const pair = matches.find((m) => m.rank === rank) ?? matches[0];
  const pairKey = pair ? `${selectedId}-${pair.partnerId}` : "";

  return (
    <div className="grid gap-5 lg:grid-cols-[300px_1fr] xl:grid-cols-[320px_1fr_380px]">
      {/* LEFT — participants */}
      <div className="panel flex max-h-[760px] flex-col overflow-hidden">
        <div className="space-y-2 border-b border-border p-3">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.6} />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Търсене…" className="h-8 pl-9 text-sm" aria-label="Търсене" />
          </div>
          <div className="flex gap-1">
            {(
              [
                ["all", "Всички"],
                ["F", "Жени"],
                ["M", "Мъже"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setGender(k)}
                className={cn(
                  "flex-1 rounded-md px-2 py-1 text-xs font-medium",
                  gender === k ? "bg-wine text-primary-foreground" : "text-muted-foreground hover:bg-muted",
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {list.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedId(p.id);
                setRank(1);
              }}
              className={cn(
                "flex w-full items-center gap-3 border-b border-border/60 px-4 py-2.5 text-left transition-colors",
                p.id === selectedId ? "bg-wine-soft" : "hover:bg-muted/60",
              )}
            >
              <span className={cn("h-6 w-0.5 rounded-full", p.id === selectedId ? "bg-wine" : "bg-transparent")} />
              <div className="min-w-0 flex-1">
                <div className={cn("truncate text-sm", p.id === selectedId ? "font-semibold text-wine" : "font-medium")}>{p.name}</div>
                <div className="font-mono text-[11px] text-muted-foreground">
                  {p.id} · {p.gender === "F" ? "Ж" : "М"} · {p.age}
                </div>
              </div>
              {p.matching === "review" && <StatusPill tone="warning" dot={false}>Преглед</StatusPill>}
            </button>
          ))}
        </div>
      </div>

      {/* CENTER — ranking */}
      <div className="panel overflow-hidden">
        <div className="border-b border-border px-6 py-5">
          <div className="eyebrow text-gold">Избран участник</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <h2 className="font-display text-4xl text-plum">{selected.name}</h2>
            <span className="font-mono text-sm text-muted-foreground">{selected.id}</span>
          </div>
        </div>
        <div className="px-6 py-5">
          <div className="eyebrow mb-3 text-muted-foreground">Топ съвпадения</div>
          <ol className="divide-y divide-border border-y border-border">
            {matches.map((m) => {
              const partner = getParticipant(m.partnerId)!;
              const on = m.rank === pair?.rank;
              const isApproved = approved[`${selectedId}-${m.partnerId}`];
              return (
                <li key={m.partnerId}>
                  <button
                    type="button"
                    onClick={() => setRank(m.rank)}
                    className={cn(
                      "group grid w-full grid-cols-[48px_1fr_auto] items-center gap-4 py-4 text-left transition-colors",
                      on ? "bg-wine-soft/60" : "hover:bg-muted/50",
                    )}
                  >
                    <span className={cn("pl-2 font-display text-3xl tabular-nums", on ? "text-wine" : "text-gold")}>
                      {m.rank.toString().padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-base font-semibold text-foreground">{partner.name}</span>
                        {isApproved && <Check className="size-4 text-success" />}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground">
                        {partner.id} · покритие {m.coverage}%
                      </div>
                    </div>
                    <div className="pr-3 text-right">
                      <div className="font-display text-3xl text-plum tabular-nums">{m.mutual}%</div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">взаимно</div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          {pair && (
            <div className="mt-6">
              <div className="eyebrow mb-3 text-muted-foreground">Качество на съвпадението</div>
              <DimensionList dims={pair.dimensions} />
              <p className="mt-4 text-[11px] text-muted-foreground">
                Показват се само обобщения. Отговорите от въпросника и вътрешните данни на системата остават скрити.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT — pair detail */}
      {pair && (
        <PairDetail
          a={selected}
          b={getParticipant(pair.partnerId)!}
          pair={pair}
          approved={!!approved[pairKey]}
          onApprove={(v) => setApproved((cur) => ({ ...cur, [pairKey]: v }))}
        />
      )}
    </div>
  );
}

export function DimensionList({ dims }: { dims: Dimension[] }) {
  return (
    <ul className="space-y-3.5">
      {dims.map((d) => (
        <li key={d.key}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-foreground">{d.label}</span>
            <span className="text-right text-xs font-medium text-muted-foreground">{d.summary}</span>
          </div>
          <div className="mt-1.5 flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={cn("h-1 flex-1 rounded-full", i < Math.round(d.level * 5) ? "bg-wine" : "bg-border")}
              />
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}

function PairDetail({
  a,
  b,
  pair,
  approved,
  onApprove,
}: {
  a: Participant;
  b: Participant;
  pair: PairResult;
  approved: boolean;
  onApprove: (v: boolean) => void;
}) {
  const first = (n: string) => n.split(" ")[0];
  return (
    <div className="panel flex flex-col overflow-hidden lg:col-span-2 xl:col-span-1">
      <div className="bg-plum px-6 py-6 text-center text-plum-foreground">
        <div className="eyebrow text-gold">Детайл на двойката</div>
        <div className="mt-3 font-display text-2xl">{a.name}</div>
        <div className="font-mono text-[11px] opacity-60">{a.id}</div>
        <ArrowDown className="mx-auto my-2 size-4 text-gold" strokeWidth={1.4} />
        <div className="font-display text-2xl">{b.name}</div>
        <div className="font-mono text-[11px] opacity-60">{b.id}</div>
      </div>
      <div className="grid grid-cols-2 border-b border-border">
        <Metric label="Взаимен резултат" value={`${pair.mutual}%`} big />
        <Metric label="Покритие" value={`${pair.coverage}%`} big border />
        <Metric label={`${first(a.name)} → ${first(b.name)}`} value={`${pair.aToB}%`} top />
        <Metric label={`${first(b.name)} → ${first(a.name)}`} value={`${pair.bToA}%`} top border />
      </div>
      <div className="px-6 py-5">
        <DimensionList dims={pair.dimensions} />
      </div>
      <div className="mt-auto border-t border-border bg-muted/40 px-6 py-4">
        <label className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-foreground">Одобрено за match имейл</div>
            <div className="text-xs text-muted-foreground">Ръчно решение на организатора</div>
          </div>
          <Switch checked={approved} onCheckedChange={onApprove} aria-label="Одобрено за match имейл" />
        </label>
      </div>
    </div>
  );
}

function Metric({ label, value, big, border, top }: { label: string; value: string; big?: boolean; border?: boolean; top?: boolean }) {
  return (
    <div className={cn("px-5 py-4", border && "border-l border-border", top && "border-t border-border")}>
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className={cn("font-display tabular-nums text-plum", big ? "text-4xl" : "text-2xl")}>{value}</div>
    </div>
  );
}
