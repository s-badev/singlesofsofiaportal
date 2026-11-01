import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/portal/AppShell";
import { AutomationCards, CommunicationPanels } from "@/components/portal/Automations";
import { SystemFlow } from "@/components/portal/SystemFlow";

export const Route = createFileRoute("/automations")({
  head: () => ({
    meta: [
      { title: "Автоматизации — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Потвърждения, напомняния, match имейли и последваща връзка с участниците." },
      { property: "og:title", content: "Автоматизации — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Потвърждения, напомняния, match имейли и последваща връзка с участниците." },
    ],
  }),
  component: AutomationsPage,
});

function AutomationsPage() {
  return (
    <div className="mx-auto max-w-[1320px] space-y-5">
      <PageHeader
        eyebrow="Комуникация"
        title="Автоматизации"
        description="Имейлите, които придружават всеки участник — от регистрацията до благодарността след вечерта."
      />
      <div className="panel p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <div className="eyebrow text-muted-foreground">Как се движат данните</div>
          <span className="text-[11px] text-muted-foreground">Интеграциите все още не са свързани — показани са примерни данни.</span>
        </div>
        <SystemFlow />
      </div>
      <AutomationCards />
      <CommunicationPanels />
    </div>
  );
}
