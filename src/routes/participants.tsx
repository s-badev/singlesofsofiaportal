import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/portal/AppShell";
import { ParticipantsTable, isFilterKey } from "@/components/portal/ParticipantsTable";
import { StatusPill } from "@/components/portal/StatusPill";
import { eventStats, currentEvent, formatDateShort } from "@/lib/mock-data";
import { usePortalStats } from "@/lib/prototype-state";

interface ParticipantsSearch {
  /** Participant to open in the detail view (from global search). */
  p?: string;
  /** Preset filter (from the action center). */
  f?: string;
}

export const Route = createFileRoute("/participants")({
  validateSearch: (s: Record<string, unknown>): ParticipantsSearch => ({
    ...(typeof s["p"] === "string" ? { p: s["p"] } : {}),
    ...(typeof s["f"] === "string" && isFilterKey(s["f"]) ? { f: s["f"] } : {}),
  }),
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
  const { p, f } = Route.useSearch();
  const navigate = Route.useNavigate();
  const st = usePortalStats();
  return (
    <div className="mx-auto max-w-[1320px]">
      <PageHeader
        eyebrow={`${currentEvent.name} · ${formatDateShort(currentEvent.date)}`}
        title="Участници"
        description="Реални хора, внимателно подбрани. Кликнете на ред, за да прегледате регистрацията."
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusPill tone="success">{st.confirmed} потвърдени</StatusPill>
            {st.registrationReview > 0 && <StatusPill tone="warning">{st.registrationReview} регистрации за преглед</StatusPill>}
            <StatusPill tone="neutral">
              Регистрирани: {eventStats.women} жени · {eventStats.men} мъже
            </StatusPill>
          </div>
        }
      />
      <ParticipantsTable
        key={f ?? "all"}
        initialFilter={f && isFilterKey(f) ? f : undefined}
        openId={p ?? null}
        onOpenChange={(id) => void navigate({ search: (prev) => ({ ...(prev.f ? { f: prev.f } : {}), ...(id ? { p: id } : {}) }), replace: true })}
      />
    </div>
  );
}
