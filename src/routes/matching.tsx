import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/portal/AppShell";
import { MatchEmailControl } from "@/components/portal/MatchEmailControl";
import { MatchingAudit, MatchingOverview, MatchingReadiness } from "@/components/portal/MatchingOverview";
import { activeMatchingProvider, currentEvent, formatDateShort } from "@/lib/mock-data";

export const Route = createFileRoute("/matching")({
  head: () => ({
    meta: [
      { title: "Matching — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Статус на matching за текущото събитие и контрол върху match имейлите." },
      { property: "og:title", content: "Matching — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Статус на matching за текущото събитие и контрол върху match имейлите." },
    ],
  }),
  component: MatchingPage,
});

function MatchingPage() {
  return (
    <div className="mx-auto max-w-[1320px] space-y-5">
      <PageHeader
        eyebrow={`${currentEvent.name} · ${formatDateShort(currentEvent.date)}`}
        title="Matching"
        description={`Резултатите идват от ${activeMatchingProvider.name} (текущ доставчик). Тук ги преглеждате и одобрявате.`}
      />
      <MatchingOverview />
      <MatchingReadiness />
      <MatchEmailControl />
      <MatchingAudit />
    </div>
  );
}
