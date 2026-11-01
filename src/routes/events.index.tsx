import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Plus } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/portal/AppShell";
import { StatusPill } from "@/components/portal/StatusPill";
import { Button } from "@/components/ui/button";
import { communicationLabel, events, matchingLabel, registrationLabel } from "@/lib/mock-data";

export const Route = createFileRoute("/events/")({
  head: () => ({
    meta: [
      { title: "Събития — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Архив и предстоящи събития на Singles of Sofia." },
      { property: "og:title", content: "Събития — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Архив и предстоящи събития на Singles of Sofia." },
    ],
  }),
  component: EventsPage,
});

function EventsPage() {
  const upcoming = events.filter((e) => e.registration !== "closed");
  const past = events.filter((e) => e.registration === "closed");
  return (
    <div className="mx-auto max-w-[1320px]">
      <PageHeader
        eyebrow="Вечерите на Singles of Sofia"
        title="Събития"
        description="Всяка вечер — подбрани хора, балансирана група и истински разговори."
        actions={
          <Button onClick={() => toast("Създаването на събитие ще дойде с връзката към Tally.")}>
            <Plus /> Ново събитие
          </Button>
        }
      />
      <Group title="Предстоящи" list={upcoming} />
      <Group title="Архив" list={past} />
    </div>
  );
}

function Group({ title, list }: { title: string; list: typeof events }) {
  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="font-display text-2xl text-plum">{title}</h2>
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">{list.length}</span>
      </div>
      <div className="panel divide-y divide-border overflow-hidden">
        {list.map((e) => (
          <Link
            key={e.id}
            to="/events/$eventId"
            params={{ eventId: e.id }}
            className="group grid items-center gap-5 p-4 transition-colors hover:bg-accent/30 md:grid-cols-[140px_1.4fr_1fr_auto]"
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
              <div className="font-mono text-[11px] text-gold">{e.dateLabel} · {e.time}</div>
              <h3 className="mt-0.5 font-display text-[26px] leading-tight text-plum group-hover:text-wine">{e.name}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3" /> {e.venue}
                </span>
                <span>Възраст {e.ageGroup}</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <Num label="Регистрации" value={e.registrations} />
              <Num label="Жени" value={e.women} />
              <Num label="Мъже" value={e.men} />
            </div>
            <div className="flex flex-col items-start gap-1.5 md:items-end">
              <StatusPill tone={registrationLabel[e.registration].tone}>{registrationLabel[e.registration].label}</StatusPill>
              <StatusPill tone={matchingLabel[e.matching].tone}>{matchingLabel[e.matching].label}</StatusPill>
              <StatusPill tone={communicationLabel[e.communication].tone}>{communicationLabel[e.communication].label}</StatusPill>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Num({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="font-display text-3xl tabular-nums text-plum">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
