import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useMatchingRun } from "@/lib/prototype-state";

import { activeMatchingProvider, currentEvent, eventStats, formatDateShort } from "@/lib/mock-data";
import { PageHeader } from "@/components/portal/AppShell";
import { MatchEmailControl } from "@/components/portal/MatchEmailControl";
import { ResultsView } from "@/components/portal/ResultsView";

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "Резултати — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Топ съвпадения за всеки участник и ръчно одобрение за match имейл." },
      { property: "og:title", content: "Резултати — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Топ съвпадения за всеки участник и ръчно одобрение за match имейл." },
    ],
  }),
  component: ResultsPage,
});

function ResultsPage() {
  const run = useMatchingRun();
  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        eyebrow={`${currentEvent.name} · ${formatDateShort(currentEvent.date)} · ${activeMatchingProvider.name}`}
        title="Резултати"
        description="Изберете участник, за да видите неговите топ match-ове и детайла на всяка двойка."
      />
      {run ? (
        <>
          <ResultsView />
          <MatchEmailControl />
        </>
      ) : (
        <div className="panel px-6 py-12 text-center">
          <h2 className="font-display text-3xl text-plum">Matching още не е стартиран</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {eventStats.matchReady} участници са готови за matching. Резултатите от {activeMatchingProvider.name} ще се появят тук след като стартирате matching.
          </p>
          <Button asChild className="mt-5 h-11 sm:h-9">
            <Link to="/matching">Към matching</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
