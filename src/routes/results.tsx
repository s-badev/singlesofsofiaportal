import { createFileRoute } from "@tanstack/react-router";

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
  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        eyebrow="Before We Met · 08.10.2026"
        title="Резултати"
        description="Изберете участник, за да видите неговите топ съвпадения и детайла на всяка двойка."
      />
      <ResultsView />
      <MatchEmailControl />
    </div>
  );
}
