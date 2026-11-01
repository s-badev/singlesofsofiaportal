import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/portal/AppShell";
import { StatusPill } from "@/components/portal/StatusPill";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Настройки — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Интеграции, екип и настройки по подразбиране за събитията." },
      { property: "og:title", content: "Настройки — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Интеграции, екип и настройки по подразбиране за събитията." },
    ],
  }),
  component: SettingsPage,
});

const integrations = [
  { name: "Tally", role: "Регистрации и въпросник" },
  { name: "Google Sheets", role: "Оперативни данни за участниците" },
  { name: "n8n", role: "Автоматизирана комуникация" },
  { name: "Matching Engine", role: "Детерминистичен matching" },
  { name: "Organizer Projection", role: "Безопасни резултати за организатора" },
];

function SettingsPage() {
  return (
    <div className="mx-auto max-w-[1100px] space-y-5">
      <PageHeader eyebrow="Портал" title="Настройки" description="Връзките към системите зад всяка вечер." />
      <div className="panel divide-y divide-border">
        {integrations.map((i) => (
          <div key={i.name} className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <div className="font-display text-xl text-plum">{i.name}</div>
              <div className="text-xs text-muted-foreground">{i.role}</div>
            </div>
            <StatusPill tone="neutral">Не е свързано</StatusPill>
          </div>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="panel p-5">
          <h2 className="font-display text-2xl text-plum">Екип</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex justify-between"><span>Десислава</span><span className="text-muted-foreground">Организатор</span></li>
            <li className="flex justify-between"><span>Ива</span><span className="text-muted-foreground">Организатор</span></li>
          </ul>
        </div>
        <div className="panel p-5">
          <h2 className="font-display text-2xl text-plum">По подразбиране</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Top N съвпадения</dt><dd className="font-mono">3</dd></div>
            <div className="flex justify-between"><dt>Напомняне</dt><dd>3 дни преди</dd></div>
            <div className="flex justify-between"><dt>Благодарност</dt><dd>1 ден след</dd></div>
            <div className="flex justify-between"><dt>Match имейли</dt><dd className="text-wine">Само ръчно</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
