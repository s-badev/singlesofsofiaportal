import { useMatchingStatus } from "@/lib/prototype-state";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { AutomationCards, CommunicationPanels } from "@/components/portal/Automations";
import { EventReadiness } from "@/components/portal/EventReadiness";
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
  ageRange,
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
  const status = eventStatusLabel[deriveEventStatus(e)];
  const matching = useMatchingStatus(e);
  const missing = missingText(e);

  const info: [string, string, boolean?][] = [
    ["Event ID", e.id, true],
    ["Име на събитието", e.name],
    ["Дата", e.dateLabel],
    ["Час", e.time ?? missing],
    ["Локация", e.venue ?? missing],
    ["Град", e.city],
    ["Статус", status.label],
    ["Matching", e.matchingEnabled ? "Включен" : "Изключен"],
    ["Възраст — жени", ageRange(e.womenAgeMin, e.womenAgeMax, missing)],
    ["Възраст — мъже", ageRange(e.menAgeMin, e.menAgeMax, missing)],
    ["Капацитет — жени", e.womenCapacity !== null ? String(e.womenCapacity) : missing],
    ["Капацитет — мъже", e.menCapacity !== null ? String(e.menCapacity) : missing],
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
              e.time ?? (isPastEvent(e) ? null : "Часът се уточнява"),
              e.venue ? `${e.venue}, ${e.city}` : isPastEvent(e) ? e.city : `Локацията се уточнява · ${e.city}`,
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
              <p className="mt-1 text-xs text-muted-foreground">Равен брой жени и мъже — основата на всяка вечер.</p>
              {e.women === null || e.men === null ? (
                <p className="mt-5 text-sm text-muted-foreground">
                  {isPastEvent(e) ? "Няма въведени данни за регистрациите." : `Регистрации и капацитет: ${PENDING.toLowerCase()}.`}
                </p>
              ) : (
                <>
                  <div className="mt-5 flex items-end justify-between">
                    <div>
                      <div className="num text-4xl text-wine">
                        {e.women}
                        <span className="text-xl text-muted-foreground"> / {e.womenCapacity ?? "—"}</span>
                      </div>
                      <div className="text-xs font-medium text-foreground">Жени · регистрирани / лимит</div>
                      <div className="text-xs text-muted-foreground">
                        {currentEventStats(e) ? `${currentEventStats(e)!.women} потвърдени · ` : ""}възраст {ageRange(e.womenAgeMin, e.womenAgeMax, missing)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="num text-4xl text-gold">
                        {e.men}
                        <span className="text-xl text-muted-foreground"> / {e.menCapacity ?? "—"}</span>
                      </div>
                      <div className="text-xs font-medium text-foreground">Мъже · регистрирани / лимит</div>
                      <div className="text-xs text-muted-foreground">
                        {currentEventStats(e) ? `${currentEventStats(e)!.men} потвърдени · ` : ""}възраст {ageRange(e.menAgeMin, e.menAgeMax, missing)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="bg-wine" style={{ width: `${e.registrations ? (e.women / e.registrations) * 100 : 50}%` }} />
                    <div className="flex-1 bg-gold" />
                  </div>
                </>
              )}
            </div>
          </div>
          {isCurrent && <EventReadiness event={e} />}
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

function Placeholder() {
  return (
    <div className="panel px-6 py-14 text-center">
      <p className="font-display text-2xl text-plum">Примерните данни са само за {currentEvent.name}</p>
      <p className="mt-1 text-sm text-muted-foreground">В прототипа детайлни данни за участниците има само за текущото събитие.</p>
    </div>
  );
}
