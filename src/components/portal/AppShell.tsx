import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  GitCompareArrows,
  Heart,
  LayoutDashboard,
  ListOrdered,
  Search,
  Settings,
  Users,
  Workflow,
  Bell,
} from "lucide-react";
import type { ReactNode } from "react";

import { currentEvent } from "@/lib/mock-data";

const nav = [
  { to: "/", label: "Табло", icon: LayoutDashboard, exact: true },
  { to: "/events", label: "Събития", icon: CalendarDays },
  { to: "/participants", label: "Участници", icon: Users },
  { to: "/automations", label: "Автоматизации", icon: Workflow },
  { to: "/matching", label: "Matching", icon: GitCompareArrows },
  { to: "/results", label: "Резултати", icon: ListOrdered },
  { to: "/settings", label: "Настройки", icon: Settings },
] as const;

function Brand() {
  return (
    <div className="px-5 pt-6 pb-5">
      <div className="flex items-center gap-2">
        <Heart className="size-3.5 fill-gold text-gold" strokeWidth={1.5} />
        <span className="font-display text-[22px] leading-none text-sidebar-accent-foreground">
          Singles of Sofia
        </span>
      </div>
      <div className="eyebrow mt-2 text-sidebar-primary">Organizer Portal</div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <Brand />
        <div className="mx-5 hairline opacity-40" />
        <nav className="mt-4 flex flex-col gap-0.5 px-3">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: "exact" in item ? item.exact : false }}
              className="group flex items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"
            >
              <item.icon className="size-4 text-sidebar-foreground/50 group-data-[status=active]:text-sidebar-primary" strokeWidth={1.6} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8 px-5">
          <div className="eyebrow text-sidebar-foreground/45">Текущо събитие</div>
          <Link
            to="/events/$eventId"
            params={{ eventId: currentEvent.id }}
            className="mt-2 block rounded-md border border-sidebar-border p-3 transition-colors hover:bg-sidebar-accent"
          >
            <div className="font-display text-lg leading-tight text-sidebar-accent-foreground">
              {currentEvent.name}
            </div>
            <div className="mt-1 text-[11px] text-sidebar-foreground/60">
              {currentEvent.dateLabel} · 19:30
            </div>
          </Link>
        </div>

        <div className="mt-auto px-5 pb-6">
          <div className="mb-4 hairline opacity-30" />
          <p className="font-display text-[15px] italic leading-snug text-sidebar-foreground/70">
            Real People. Real Connections.
          </p>
          <div className="mt-4 flex items-center gap-2.5">
            <div className="flex size-7 items-center justify-center rounded-full bg-sidebar-primary text-[11px] font-bold text-sidebar-primary-foreground">
              АБ
            </div>
            <div className="text-[12px] leading-tight">
              <div className="text-sidebar-accent-foreground">Анелия & Биляна</div>
              <div className="text-sidebar-foreground/50">Организатори</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
          <div className="flex h-14 items-center gap-4 px-5 lg:px-8">
            <div className="flex items-center gap-2 lg:hidden">
              <Heart className="size-3.5 fill-wine text-wine" strokeWidth={1.5} />
              <span className="font-display text-lg">Singles of Sofia</span>
            </div>
            <div className="hidden max-w-sm flex-1 items-center gap-2 rounded-md border border-input bg-card px-3 py-1.5 text-sm text-muted-foreground md:flex">
              <Search className="size-4" strokeWidth={1.6} />
              <span>Търсене на участник, събитие…</span>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <span className="hidden text-xs text-muted-foreground sm:inline">
                Прототип · примерни данни
              </span>
              <button
                type="button"
                aria-label="Известия"
                className="relative flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground"
              >
                <Bell className="size-4" strokeWidth={1.6} />
                <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-wine" />
              </button>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: "exact" in item ? item.exact : false }}
                className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="flex-1 px-5 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-rise">
      <div>
        {eyebrow && <div className="eyebrow text-gold">{eyebrow}</div>}
        <h1 className="mt-1 font-display text-4xl leading-tight text-plum">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <div className="flex items-baseline gap-3">
        <h2 className="font-display text-2xl text-plum">{title}</h2>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {action}
    </div>
  );
}
