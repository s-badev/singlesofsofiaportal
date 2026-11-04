import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { resetPrototypeState } from "@/lib/prototype-state";

import { PageHeader } from "@/components/portal/AppShell";
import { StatusPill } from "@/components/portal/StatusPill";
import {
  FOLLOW_UP_SEND_AT,
  REMINDER_SEND_AT,
  activeMatchingProvider,
  currentEvent,
  eventTypeLabel,
  integrations,
  questionnaireLabel,
  matchingProviders,
  type Integration,
} from "@/lib/mock-data";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Настройки — Singles of Sofia Organizer Portal" },
      { name: "description", content: "Интеграции, доставчик на matching, екип и настройки по подразбиране за събитията." },
      { property: "og:title", content: "Настройки — Singles of Sofia Organizer Portal" },
      { property: "og:description", content: "Интеграции, доставчик на matching, екип и настройки по подразбиране за събитията." },
    ],
  }),
  component: SettingsPage,
});

function IntegrationRow({ i }: { i: Integration }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4">
      <div className="min-w-0">
        <div className="font-display text-xl text-plum">{i.name}</div>
        <div className="text-xs text-muted-foreground">{i.role}</div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {i.state === "connected" ? (
          <>
            <StatusPill tone="success">Свързано</StatusPill>
            <span className="text-xs text-muted-foreground">{i.note ?? "Примерна интеграция"}</span>
          </>
        ) : (
          <>
            <StatusPill tone="neutral">Не е свързано</StatusPill>
            <span className="text-xs text-muted-foreground">Бъдеща интеграция</span>
          </>
        )}
      </div>
    </div>
  );
}

function SettingsPage() {
  const connected = integrations.filter((i) => i.state === "connected");
  const future = integrations.filter((i) => i.state === "future");
  return (
    <div className="mx-auto max-w-[1100px] space-y-5">
      <PageHeader eyebrow="Портал" title="Настройки" description="Връзките към системите зад всяка вечер." />

      <div className="panel">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-5 py-4">
          <h2 className="font-display text-2xl text-plum">Интеграции</h2>
          <span className="text-xs text-muted-foreground">Примерна интеграция · прототип, без реални връзки</span>
        </div>
        <div className="divide-y divide-border">
          {connected.map((i) => (
            <IntegrationRow key={i.name} i={i} />
          ))}
        </div>
        <div className="eyebrow border-t border-border bg-muted/40 px-5 py-2.5 text-muted-foreground">Бъдещи интеграции</div>
        <div className="divide-y divide-border border-t border-border">
          {future.map((i) => (
            <IntegrationRow key={i.name} i={i} />
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-display text-2xl text-plum">Matching конфигурация</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Доставчикът може да бъде сменен по-късно — таблото, matching и резултатите следват избрания доставчик.
          </p>
        </div>
        <dl className="divide-y divide-border text-sm">
          <div className="flex flex-wrap justify-between gap-2 px-5 py-3">
            <dt className="text-muted-foreground">Доставчик на matching</dt>
            <dd className="font-medium">{activeMatchingProvider.name}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2 px-5 py-3">
            <dt className="text-muted-foreground">Статус</dt>
            <dd><StatusPill tone="success">Текущ</StatusPill></dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2 px-5 py-3">
            <dt className="text-muted-foreground">Формат на резултата</dt>
            <dd className="text-right">{activeMatchingProvider.resultFormat}</dd>
          </div>
          {matchingProviders
            .filter((p) => p.status === "future")
            .map((p) => (
              <div key={p.id} className="flex flex-wrap justify-between gap-2 px-5 py-3">
                <dt className="text-muted-foreground">Бъдещ доставчик</dt>
                <dd className="text-right">
                  <div className="font-medium">{p.name}</div>
                  <div className="mt-1 flex flex-wrap justify-end gap-2">
                    <StatusPill tone="neutral">Бъдеща интеграция</StatusPill>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">{p.resultFormat}</div>
                </dd>
              </div>
            ))}
        </dl>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="panel p-5">
          <h2 className="font-display text-2xl text-plum">Екип</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex justify-between"><span>Анелия</span><span className="text-muted-foreground">Организатор</span></li>
            <li className="flex justify-between"><span>Биляна</span><span className="text-muted-foreground">Организатор</span></li>
          </ul>
        </div>
        <div className="panel p-5">
          <h2 className="font-display text-2xl text-plum">По подразбиране</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Top N съвпадения</dt><dd className="tabular-nums">{currentEvent.topN}</dd></div>
            <div className="flex justify-between"><dt>Напомняне</dt><dd>3 дни преди</dd></div>
            <div className="flex justify-between"><dt>Благодарност</dt><dd>1 ден след</dd></div>
            <div className="flex justify-between"><dt>Match имейли</dt><dd className="text-wine">Само ръчно</dd></div>
          </dl>
        </div>
      </div>

      <div className="panel p-5">
        <h2 className="font-display text-2xl text-plum">Текущо събитие</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex flex-wrap justify-between gap-2"><dt>Събитие</dt><dd>{currentEvent.name}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Дата и час</dt><dd className="tabular-nums">{currentEvent.dateLabel}{currentEvent.time ? ` · ${currentEvent.time}` : ""}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Локация</dt><dd>{currentEvent.venue ? `${currentEvent.venue} · ${currentEvent.city}` : currentEvent.city}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Тип събитие</dt><dd>{eventTypeLabel[currentEvent.eventType]}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Matching въпросник</dt><dd>{questionnaireLabel(currentEvent)}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Капацитет</dt><dd className="tabular-nums">{currentEvent.womenCapacity ?? "—"} жени / {currentEvent.menCapacity ?? "—"} мъже</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Event ID</dt><dd className="font-mono text-wine">{currentEvent.id}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Напомняне</dt><dd className="tabular-nums">{REMINDER_SEND_AT}</dd></div>
          <div className="flex flex-wrap justify-between gap-2"><dt>Последваща връзка</dt><dd className="tabular-nums">{FOLLOW_UP_SEND_AT}</dd></div>
        </dl>
      </div>

      <div className="rounded-lg border border-dashed border-border p-5">
        <div className="eyebrow text-muted-foreground">Само за прототипа</div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-sm text-muted-foreground">
            Стартираният matching, одобренията, решенията за участници и примерното изпращане се пазят в този браузър.
            Нулирането връща началното състояние; събитията и участниците не се променят.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="h-11 sm:h-9">
                <RotateCcw /> Нулирай примерните данни
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-display text-2xl font-medium text-plum">Нулиране на примерните данни?</AlertDialogTitle>
                <AlertDialogDescription className="text-base text-foreground">
                  Ще бъдат изчистени стартираният matching, одобрените match-ове, решенията за участници, примерното
                  изпращане и записаната активност.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <p className="text-xs text-muted-foreground">Действие само за прототипа — няма връзка с реални системи.</p>
              <AlertDialogFooter>
                <AlertDialogCancel>Отказ</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    resetPrototypeState();
                    toast("Примерните данни са нулирани", { description: "Порталът е в началното си състояние." });
                  }}
                >
                  Нулирай
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
