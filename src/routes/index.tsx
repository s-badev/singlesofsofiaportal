import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  MailCheck,
  CalendarClock,
  Hand,
  MessageSquareHeart,
  MapPin,
  Clock,
  Sparkles,
  UserCheck,
} from "lucide-react";

import heroRooftop from "@/assets/hero-rooftop.jpg";
import { SectionTitle } from "@/components/portal/AppShell";
import { EventReadiness } from "@/components/portal/EventReadiness";
import { EventTimeline } from "@/components/portal/EventTimeline";
import { MatchingSummaryCard } from "@/components/portal/MatchingOverview";
import { StatusPill } from "@/components/portal/StatusPill";
import { Button } from "@/components/ui/button";
import { AttentionPanel } from "@/components/portal/ActionCenter";
import {
  commSub,
  communicationLabel,
  currentEvent,
  deriveEventStatus,
  eventStats,
  eventStatusLabel,
  matchingLabel,
} from "@/lib/mock-data";
import { useMatchingRun, useMatchingStatus, usePortalStats, usePrototypeState, useTimeline } from "@/lib/prototype-state";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Табло — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Преглед на текущото събитие: регистрации, комуникация, matching и следващи стъпки." },
      { property: "og:title", content: "Табло — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Преглед на текущото събитие: регистрации, комуникация, matching и следващи стъпки." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const e = currentEvent;
  const { today, comms, scheduledComms, activity } = useTimeline();
  const status = eventStatusLabel[deriveEventStatus(e, today)];
  const run = useMatchingRun();
  const st = usePortalStats();
  const matchingStatus = useMatchingStatus(e);
  const feed = [...usePrototypeState().activity, ...activity].slice(0, 8);
  const rem = scheduledComms.reminder;
  const fu = scheduledComms.followUp;
  return (
    <div className="mx-auto max-w-[1320px] space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-lg shadow-lift animate-rise">
        <img
          src={heroRooftop}
          alt="Покривен бар в София вечер"
          width={1792}
          height={768}
          className="absolute inset-0 h-full w-full object-cover object-[70%_50%]"
        />
        <div className="absolute inset-0 bg-hero-scrim" />
        <div className="relative flex min-h-[270px] min-w-0 flex-col justify-between gap-6 p-5 text-plum-foreground sm:p-7 md:p-9">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="eyebrow whitespace-nowrap text-gold">Текущо събитие</span>
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-[clamp(2.25rem,10vw,3.75rem)] leading-[0.95] [overflow-wrap:anywhere]">{e.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm opacity-90">
              <span>{e.dateLabel}</span>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <Clock className="size-3.5 shrink-0 text-gold" /> {e.time ?? "Часът се уточнява"}
              </span>
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0 text-gold" /> {e.venue ?? "Локацията се уточнява"} · {e.city}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
            <div className="flex min-w-0 flex-wrap gap-2">
              <StatusPill tone="onDark">{status.label}</StatusPill>
              <StatusPill tone="onDark">Автоматизации · {communicationLabel[e.communication].label.toLowerCase()}</StatusPill>
              <StatusPill tone="onDark">
                {e.matchingEnabled ? `Matching — ${matchingLabel[matchingStatus].label.toLowerCase()}` : "Без matching"}
              </StatusPill>
            </div>
            <div className="grid w-full gap-2 min-[400px]:grid-cols-2 sm:flex sm:w-auto">
              <Button asChild variant="onDark" size="sm" className="h-11 sm:h-8">
                <Link to="/events/$eventId" params={{ eventId: e.id }}>
                  Детайли за събитието
                </Link>
              </Button>
              {e.matchingEnabled && (
                <Button asChild variant="gold" size="sm" className="h-11 sm:h-8">
                  {run ? <Link to="/results">Преглед на резултатите</Link> : <Link to="/matching">Към matching</Link>}
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* KPIs — what do we have? (readiness below answers "are we ready?") */}
      <section className="grid grid-cols-1 gap-3 min-[300px]:grid-cols-2 md:grid-cols-4 [&>*]:min-w-0">
        <Kpi icon={ClipboardList} label="Регистрации" value={eventStats.registrations} />
        <Kpi icon={CheckCircle2} label="Валидни профила" value={st.valid} tone="success" />
        <Kpi icon={AlertCircle} label="Регистрации за преглед" value={st.registrationReview} tone="warning" link />
        {e.matchingEnabled ? (
          run ? (
            <Kpi icon={Sparkles} label="Одобрени match-ове" value={`${st.approved} / ${st.inRun}`} tone="wine" />
          ) : (
            <Kpi icon={Sparkles} label="Готови за matching" value={st.matchReady} tone="wine" />
          )
        ) : (
          <Kpi icon={UserCheck} label="Потвърдени" value={st.confirmed} tone="wine" />
        )}
      </section>

      <AttentionPanel />

      <EventReadiness event={e} />

      <EventTimeline event={e} />

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-[1.25fr_1fr_1fr] [&>*]:min-w-0">
        <div className="panel p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="font-display text-2xl text-plum">Комуникация</h2>
            <Link to="/automations" className="text-xs font-medium text-wine hover:underline">
              Автоматизации →
            </Link>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Имейл потоците през n8n</p>
          <ul className="mt-4 divide-y divide-border">
            <CommRow icon={MailCheck} label="Имейли за потвърждение" value={String(comms.confirmationSent)} sub={`изпратени · ${comms.confirmationFailed} неуспешни`} tone="success" />
            <CommRow icon={CalendarClock} label="Напомняния" value={String(rem.total)} sub={commSub(rem)} tone={rem.phase === "sent" ? "success" : "gold"} />
            {e.matchingEnabled && (
              <CommRow
                icon={Hand}
                label="Match имейли"
                value={String(st.emailsSent)}
                sub={run ? `изпратени · ${st.approved} одобрени · ${st.waitingApproval} чакат одобрение` : "изпратени · matching още не е стартиран"}
                tone="wine"
              />
            )}
            <CommRow icon={MessageSquareHeart} label="Последваща връзка" value={String(fu.total)} sub={commSub(fu)} tone={fu.phase === "sent" ? "success" : "neutral"} />
          </ul>
        </div>

        {e.matchingEnabled ? (
          <MatchingSummaryCard />
        ) : (
          <div className="panel flex h-full flex-col justify-center p-5 text-center">
            <h2 className="font-display text-2xl text-plum">Без matching</h2>
            <p className="mt-1 text-xs text-muted-foreground">Този формат не използва въпросник и matching.</p>
          </div>
        )}


        <div className="panel p-5 md:col-span-2 xl:col-span-1">
          <SectionTitle title="Активност" hint={currentEvent.name} />
          <ol className="relative space-y-3 before:absolute before:top-1 before:bottom-1 before:left-[43px] before:w-px before:bg-border">
            {feed.map((a, i) => (
              <li key={i} className="relative grid grid-cols-[36px_14px_1fr] items-start gap-2">
                <span className="pt-0.5 text-right font-mono text-[11px] text-muted-foreground">{a.time}</span>
                <span
                  className={cn(
                    "relative z-10 mt-1.5 size-2 justify-self-center rounded-full ring-4 ring-card",
                    a.tone === "success" ? "bg-success" : a.tone === "warning" ? "bg-warning" : a.tone === "gold" ? "bg-gold" : a.tone === "wine" ? "bg-wine" : "bg-muted-foreground/40",
                  )}
                />
                <div>
                  <div className="text-[13px] leading-snug text-foreground">{a.text}</div>
                  <div className="text-[11px] text-muted-foreground">{a.meta}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <p className="pt-2 text-center font-display text-lg italic text-muted-foreground">Срещни любовта на живо</p>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  tone = "neutral",
  link,
}: {
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: number | string;
  tone?: "neutral" | "success" | "warning" | "wine" | "gold";
  link?: boolean;
}) {
  const color = {
    neutral: "text-plum",
    success: "text-success",
    warning: "text-warning",
    wine: "text-wine",
    gold: "text-gold",
  }[tone];
  const inner = (
    <div className="panel h-full min-w-0 px-4 py-3.5 transition-colors hover:border-wine/30">
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 text-xs font-medium text-muted-foreground">{label}</span>
        {Icon && <Icon className={cn("size-4 shrink-0", color)} strokeWidth={1.6} />}
      </div>
      <div className={cn("num mt-1 text-[clamp(1.75rem,8vw,2rem)] whitespace-nowrap", tone === "neutral" ? "text-plum" : color)}>{value}</div>
    </div>
  );
  return link ? (
    <Link to="/participants" search={{ f: "reg-review" }} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}

function CommRow({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  sub: string;
  tone: "success" | "gold" | "wine" | "neutral";
}) {
  const color = { success: "text-success", gold: "text-gold", wine: "text-wine", neutral: "text-muted-foreground" }[tone];
  return (
    <li className="flex items-center gap-3 py-2.5">
      <Icon className={cn("size-4 shrink-0", color)} strokeWidth={1.6} />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-medium">{label}</div>
        <div className="text-[11px] text-muted-foreground">{sub}</div>
      </div>
      <span className="num text-xl text-plum">{value}</span>
    </li>
  );
}
