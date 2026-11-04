import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/portal/AppShell";
import { StatusPill } from "@/components/portal/StatusPill";
import { Button } from "@/components/ui/button";
import {
  PENDING,
  ageRange,
  communicationLabel,
  currentEvent,
  deriveEventStatus,
  eventStats,
  eventTypeLabel,
  questionnaireLabel,
  eventStatusLabel,
  events,
  isPastEvent,
  matchingLabel,
  type PortalEvent,
} from "@/lib/mock-data";
import { useMatchingStatus, useTimeline } from "@/lib/prototype-state";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/events/")({
  head: () => ({
    meta: [
      { title: "Събития — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Предстоящи, активни и завършени събития на Singles of Sofia." },
      { property: "og:title", content: "Събития — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Предстоящи, активни и завършени събития на Singles of Sofia." },
    ],
  }),
  component: EventsPage,
});

type Filter = "upcoming" | "active" | "completed" | "all";

const filters: { key: Filter; label: string; test: (e: PortalEvent, today: string) => boolean }[] = [
  { key: "upcoming", label: "Предстоящи", test: (e, today) => e.date >= today },
  {
    key: "active",
    label: "Активни",
    test: (e, today) => {
      const s = deriveEventStatus(e, today);
      return s === "registration_open" || s === "registration_closed" || e.communication === "active";
    },
  },
  {
    key: "completed",
    label: "Завършени",
    test: (e, today) => {
      const s = deriveEventStatus(e, today);
      return s === "completed" || s === "archived";
    },
  },
  { key: "all", label: "Всички", test: () => true },
];

function EventsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const { today } = useTimeline();
  const active = filters.find((f) => f.key === filter)!;
  const list = events.filter((e) => active.test(e, today));

  return (
    <div className="mx-auto max-w-[1320px]">
      <PageHeader
        eyebrow="Вечерите на Singles of Sofia"
        title="Събития"
        description="Истински срещи, естествени разговори и балансирани групи от внимателно подбрани хора."
        actions={
          <Button onClick={() => toast("Създаването на събитие ще дойде с връзката към Tally.")}>
            <Plus /> Ново събитие
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-1 rounded-md border border-border bg-card p-1 sm:w-fit">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={cn(
              "rounded px-3 py-1.5 text-xs font-medium transition-colors",
              filter === f.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {f.label}
            <span className="ml-1.5 opacity-70">{events.filter((e) => f.test(e, today)).length}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="panel px-6 py-12 text-center text-sm text-muted-foreground">Няма събития в тази група.</div>
      ) : (
        <div className="panel divide-y divide-border overflow-hidden">
          {list.map((e) => (
            <EventRow key={e.id} e={e} />
          ))}
        </div>
      )}
    </div>
  );
}

function EventRow({ e }: { e: PortalEvent }) {
  const { today } = useTimeline();
  const status = eventStatusLabel[deriveEventStatus(e, today)];
  const past = isPastEvent(e, today);
  const matching = useMatchingStatus(e);
  const noAges = e.womenAgeMin === null && e.menAgeMin === null;
  const noCapacity = e.women === null && e.womenCapacity === null && e.men === null && e.menCapacity === null;
  const isCurrent = e.id === currentEvent.id;
  return (
    <Link
      to="/events/$eventId"
      params={{ eventId: e.id }}
      className="group grid items-center gap-5 p-4 transition-colors hover:bg-accent/30 md:grid-cols-[140px_1.4fr_190px_auto]"
    >
      <div className="overflow-hidden rounded-md">
        <img
          src={e.image}
          alt=""
          loading="lazy"
          width={944}
          height={704}
          className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105 md:h-[96px]"
        />
      </div>
      <div className="min-w-0">
        <div className="font-mono text-[11px] text-gold">
          {e.dateLabel}
          {e.time ? ` · ${e.time}` : ""}
        </div>
        <h3 className="mt-0.5 font-display text-[26px] leading-tight text-plum group-hover:text-wine">{e.name}</h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" /> {e.venue ? `${e.venue}, ${e.city}` : past ? e.city : `${e.city} · локация: ${PENDING.toLowerCase()}`}
          </span>
          {e.matchingEnabled && e.questionnaireRequired !== null && (
            <span>Въпросник: {questionnaireLabel(e, today).toLowerCase()}</span>
          )}
          {!(past && noAges) && (
            <span>
              {noAges
                ? `Възраст: ${PENDING.toLowerCase()}`
                : `Възраст: жени ${ageRange(e.womenAgeMin, e.womenAgeMax, "—")} · мъже ${ageRange(e.menAgeMin, e.menAgeMax, "—")}`}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-6">
        {past && noCapacity ? (
          <span className="hidden md:block" aria-hidden />
        ) : (
          <>
            <Capacity label="Жени" value={e.women} capacity={e.womenCapacity} confirmed={isCurrent ? eventStats.confirmedWomen : null} />
            <Capacity label="Мъже" value={e.men} capacity={e.menCapacity} confirmed={isCurrent ? eventStats.confirmedMen : null} />
          </>
        )}
      </div>
      <div className="flex flex-col items-start gap-1.5 md:items-end">
        <StatusPill tone={status.tone}>{status.label}</StatusPill>
        <StatusPill tone={e.matchingEnabled ? "wine" : "neutral"}>
          {e.matchingEnabled ? `${eventTypeLabel.matching} · ${matchingLabel[matching].label}` : eventTypeLabel.non_matching}
        </StatusPill>
        <StatusPill tone={communicationLabel[e.communication].tone}>Автоматизации · {communicationLabel[e.communication].label.toLowerCase()}</StatusPill>
      </div>
    </Link>
  );
}

function Capacity({
  label,
  value,
  capacity,
  confirmed = null,
}: {
  label: string;
  value: number | null;
  capacity: number | null;
  confirmed?: number | null;
}) {
  return (
    <div>
      {value === null && capacity === null ? (
        <div className="max-w-[90px] text-[11px] leading-tight text-muted-foreground">{PENDING}</div>
      ) : (
        <div className="num text-2xl text-plum">
          {value ?? "—"}
          <span className="text-base text-muted-foreground"> / {capacity ?? "—"}</span>
        </div>
      )}
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      {confirmed !== null && <div className="text-[10px] tabular-nums text-muted-foreground">{confirmed} потвърдени</div>}
    </div>
  );
}
