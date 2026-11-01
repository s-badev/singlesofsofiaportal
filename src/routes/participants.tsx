import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/portal/AppShell";
import { ParticipantsTable } from "@/components/portal/ParticipantsTable";
import { StatusPill } from "@/components/portal/StatusPill";
import { eventStats, currentEvent, formatDateShort } from "@/lib/mock-data";

export const Route = createFileRoute("/participants")({
  head: () => ({
    meta: [
      { title: "Участници — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Регистрации, валидиране и статус на комуникацията за всеки участник." },
      { property: "og:title", content: "Участници — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Регистрации, валидиране и статус на комуникацията за всеки участник." },
    ],
  }),
  component: ParticipantsPage,
});

function ParticipantsPage() {
  return (
    <div className="mx-auto max-w-[1320px]">
      <PageHeader
        eyebrow={`${currentEvent.name} · ${formatDateShort(currentEvent.date)}`}
        title="Участници"
        description="Реални хора, внимателно подбрани. Кликнете на ред, за да прегледате регистрацията."
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusPill tone="success">{eventStats.confirmed} потвърдени</StatusPill>
            <StatusPill tone="warning">{eventStats.needsReview} за преглед</StatusPill>
            <StatusPill tone="neutral">
              Регистрирани: {eventStats.women} жени · {eventStats.men} мъже
            </StatusPill>
          </div>
        }
      />
      <ParticipantsTable />
    </div>
  );
}
