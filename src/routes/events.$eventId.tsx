import { useMatchingStatus, useTimeline } from "@/lib/prototype-state";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { AutomationCards, CommunicationPanels } from "@/components/portal/Automations";
import { EventTimeline } from "@/components/portal/EventTimeline";
import { MatchEmailControl } from "@/components/portal/MatchEmailControl";
import { MatchingAudit, MatchingOverview, MatchingReadiness } from "@/components/portal/MatchingOverview";
import { ParticipantsTable } from "@/components/portal/ParticipantsTable";
import { ResultsView } from "@/components/portal/ResultsView";
import { StatusPill } from "@/components/portal/StatusPill";
import { SystemFlow } from "@/components/portal/SystemFlow";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  PENDING,
  activeMatchingProvider,
  ageRange,
  eventTypeLabel,
  questionnaireLabel,
  communicationLabel,
  currentEvent,
  dateOrPending,
  deriveEventStatus,
  eventStatusLabel,
  eventStats,
  getEvent,
  isPastEvent,
  matchingLabel,
  missingText,
  type PortalEvent,
} from "@/lib/mock-data";

/** Confirmed counts exist only where participant fixtures exist (the current event). */
function currentEventStats(e: PortalEvent) {
  return e.id === currentEvent.id ? { women: eventStats.confirmedWomen, men: eventStats.confirmedMen } : null;
}

export const Route = createFileRoute("/events/$eventId")({
  loader: ({ params }) => {
    const event = getEvent(params.eventId);
    if (!event) throw notFound();
    return { event };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.event.name ?? "Събитие";
    const title = `${name} — Singles of Sofia Organizer Portal`;
    const description = loaderData
      ? `${loaderData.event.dateLabel} · ${loaderData.event.city}. Участници, автоматизации${loaderData.event.matchingEnabled ? ", matching и резултати" : ""}.`
      : "Детайли за събитие.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: EventDetail,
});

function EventDetail() {
  const { event: e } = Route.useLoaderData();
  const isCurrent = e.id === currentEvent.id;
  const { today } = useTimeline();
  const status = eventStatusLabel[deriveEventStatus(e, today)];
  const matching = useMatchingStatus(e);
  const missing = missingText(e, today);

  const info: [string, string, boolean?][] = [
    ["Event ID", e.id, true],
    ["Име на събитието", e.name],
    ["Дата", e.dateLabel],
    ["Час", e.time ?? missing],
    ["Локация", e.venue ?? missing],
    ["Град", e.city],
    ["Статус", status.label],
    ["Тип събитие", eventTypeLabel[e.eventType]],
    ["Matching въпросник", questionnaireLabel(e, today)],
    ...(e.matchingEnabled
      ? ([["Matching доставчик", isCurrent ? activeMatchingProvider.name : missing]] as [string, string][])
      : []),
    ["Капацитет", capacityText(e, missing)],
    ["Възраст — жени", ageRange(e.womenAgeMin, e.womenAgeMax, missing)],
    ["Възраст — мъже", ageRange(e.menAgeMin, e.menAgeMax, missing)],
    ["Tally форма", e.tallyForm ?? missing, !!e.tallyForm],
    ["Google Sheet", e.googleSheet ?? missing],
    ["Краен срок за регистрация", dateOrPending(e.registrationDeadline, missing)],
    ["Краен срок за въпросника", e.matchingEnabled ? dateOrPending(e.questionnaireDeadline, missing) : "—"],
    ["Напомняне", e.reminderTiming ?? missing],
    ["Последваща връзка", e.followUpTiming ?? missing],
    ["Автоматизации", communicationLabel[e.communication].label],
  ];

  const tabs = [
    ["overview", "Преглед"],
    ["participants", "Участници"],
    ["automations", "Автоматизации"],
    ...(e.matchingEnabled
      ? ([
          ["matching", "Matching"],
          ["results", "Резултати"],
        ] as const)
      : []),
  ] as const;

  return (
    <div className="mx-auto max-w-[1320px]">
      <Link to="/events" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-wine">
        <ArrowLeft className="size-3.5" /> Всички събития
      </Link>

      <div className="mb-6 grid gap-5 md:grid-cols-[220px_minmax(0,1fr)] animate-rise">
        <img src={e.image} alt="" width={944} height={704} className="aspect-[4/3] w-full rounded-lg object-cover shadow-soft" />
        <div className="flex min-w-0 flex-col justify-center">
          <div className="font-mono text-[11px] text-gold">{e.id}</div>
          <h1 className="font-display text-[clamp(2.25rem,9vw,3rem)] leading-[0.95] text-plum [overflow-wrap:anywhere]">{e.name}</h1>
          <div className="mt-2 text-sm text-muted-foreground">
            {[
              e.dateLabel,
              e.time ?? (isPastEvent(e, today) ? null : "Часът се уточнява"),
              e.venue ? `${e.venue}, ${e.city}` : isPastEvent(e, today) ? e.city : `Локацията се уточнява · ${e.city}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
            <StatusPill tone={communicationLabel[e.communication].tone}>Автоматизации · {communicationLabel[e.communication].label.toLowerCase()}</StatusPill>
            <StatusPill tone={e.matchingEnabled ? matchingLabel[matching].tone : "neutral"}>
              {e.matchingEnabled ? matchingLabel[matching].label : "Без matching"}
            </StatusPill>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-5 h-auto flex-wrap justify-start gap-1 rounded-none border-b border-border bg-transparent p-0">
          {tabs.map(([v, l]) => (
            <TabsTrigger
              key={v}
              value={v}
              className="-mb-px min-h-11 rounded-none border-b-2 border-transparent px-4 py-2.5 text-sm text-muted-foreground shadow-none data-[state=active]:border-wine data-[state=active]:bg-transparent data-[state=active]:text-wine data-[state=active]:shadow-none"
            >
              {l}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0">
            <div className="panel">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-display text-2xl text-plum">Информация за събитието</h2>
              </div>
              <dl className="grid sm:grid-cols-2">
                {info.map(([k, v, mono]) => (
                  <div key={k} className="border-b border-border/70 px-5 py-3 sm:odd:border-r">
                    <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{k}</dt>
                    <dd className={mono ? "mt-0.5 inline-flex items-center gap-1 font-mono text-sm text-wine" : "mt-0.5 text-sm font-medium"}>
                      {v}
                      {k === "Tally форма" && e.tallyForm && <ExternalLink className="size-3" />}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="panel p-5">
              <h2 className="font-display text-2xl text-plum">Баланс на групата</h2>
              <p className="mt-1 text-xs text-muted-foreground">Регистрирани, потвърдени и лимит — поотделно за жени и мъже.</p>
              {e.women === null || e.men === null ? (
                <p className="mt-5 text-sm text-muted-foreground">
                  {isPastEvent(e, today) ? "Няма въведени данни за регистрациите." : `Регистрации и капацитет: ${PENDING.toLowerCase()}.`}
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  <GenderBalance
                    label="Жени"
                    registered={e.women}
                    confirmed={currentEventStats(e)?.women ?? null}
                    capacity={e.womenCapacity}
                    bar="bg-wine"
                  />
                  <GenderBalance
                    label="Мъже"
                    registered={e.men}
                    confirmed={currentEventStats(e)?.men ?? null}
                    capacity={e.menCapacity}
                    bar="bg-gold"
                  />
                </div>
              )}
            </div>
          </div>
          {isCurrent && e.matchingEnabled && <ParticipationFlow />}
          <EventTimeline event={e} />
        </TabsContent>

        <TabsContent value="participants">{isCurrent ? <ParticipantsTable /> : <Placeholder />}</TabsContent>

        <TabsContent value="automations" className="space-y-5">
          {isCurrent ? (
            <>
              <div className="panel p-5">
                <div className="eyebrow mb-3 text-muted-foreground">Поток на данните</div>
                <SystemFlow />
              </div>
              <AutomationCards />
              <CommunicationPanels />
            </>
          ) : (
            <Placeholder />
          )}
        </TabsContent>

        {e.matchingEnabled && (
          <>
            <TabsContent value="matching" className="space-y-5">
              {isCurrent ? (
                <>
                  <MatchingOverview />
                  <MatchingReadiness />
                  <MatchingAudit />
                </>
              ) : (
                <Placeholder />
              )}
            </TabsContent>

            <TabsContent value="results" className="space-y-5">
              {isCurrent ? (
                <>
                  <MatchEmailControl />
                  <ResultsView />
                </>
              ) : (
                <Placeholder />
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}

function capacityText(e: PortalEvent, missing: string) {
  if (e.womenCapacity === null && e.menCapacity === null) return missing;
  return `${e.womenCapacity ?? "—"} жени / ${e.menCapacity ?? "—"} мъже`;
}

function GenderBalance({
  label,
  registered,
  confirmed,
  capacity,
  bar,
}: {
  label: string;
  registered: number;
  confirmed: number | null;
  capacity: number | null;
  bar: string;
}) {
  const rows: [string, string][] = [
    ["регистрирани", String(registered)],
    ...(confirmed !== null ? ([["потвърдени", String(confirmed)]] as [string, string][]) : []),
    ["лимит", capacity !== null ? String(capacity) : "—"],
  ];
  const filled = confirmed ?? registered;
  return (
    <div>
      <div className="text-sm font-medium text-foreground">{label}</div>
      <dl className="mt-1 grid grid-cols-3 gap-2">
        {rows.map(([k, v]) => (
          <div key={k} className="min-w-0">
            <dd className="num text-xl text-plum">{v}</dd>
            <dt className="text-[11px] text-muted-foreground">{k}</dt>
          </div>
        ))}
      </dl>
      <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={bar} style={{ width: capacity ? `${Math.min(100, (filled / capacity) * 100)}%` : "0%" }} />
      </div>
    </div>
  );
}

/** Registration, questionnaire, validation, attendance and matching readiness are separate checks. */
function ParticipationFlow() {
  const s = eventStats;
  const steps: [string, number, string][] = [
    ["Регистрация", s.registrations, "регистрирани"],
    ["Въпросник", s.questionnairesComplete, "попълнени въпросници"],
    ["Валидиране", s.validQuestionnaires, `валидни · ${s.needsReview} за преглед`],
    ["Потвърдено участие", s.confirmed, "потвърдени"],
    ["Готов за matching", s.matchReady, `готови · ${s.matchReview} чакат преглед`],
  ];
  return (
    <section className="panel min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-b border-border px-5 py-4">
        <h2 className="font-display text-2xl text-plum">От регистрация до matching</h2>
        <span className="text-xs text-muted-foreground">Всеки етап е отделна проверка</span>
      </div>
      <ol className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-5">
        {steps.map(([title, value, sub], i) => (
          <li
            key={title}
            className="min-w-0 border-b border-border px-5 py-4 min-[420px]:odd:border-r md:border-b-0 md:border-r md:last:border-r-0"
          >
            <div className="font-mono text-[10px] tracking-widest text-gold">0{i + 1}</div>
            <div className="text-xs font-medium text-foreground">{title}</div>
            <div className="num mt-1 text-2xl text-plum">{value}</div>
            <div className="text-[11px] text-muted-foreground">{sub}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Placeholder() {
  return (
    <div className="panel px-6 py-14 text-center">
      <p className="font-display text-2xl text-plum">Примерните данни са само за {currentEvent.name}</p>
      <p className="mt-1 text-sm text-muted-foreground">В прототипа детайлни данни за участниците има само за текущото събитие.</p>
    </div>
  );
}
