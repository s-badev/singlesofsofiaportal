import { Link } from "@tanstack/react-router";
import { Bell, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Tone } from "@/lib/mock-data";
import { useActionItems, type ActionItem } from "@/lib/prototype-state";
import { cn } from "@/lib/utils";

const dot: Record<Tone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  wine: "bg-wine",
  gold: "bg-gold",
  info: "bg-info",
  neutral: "bg-muted-foreground/50",
  danger: "bg-destructive",
};

function ItemLink({ item, onClick, children, className }: { item: ActionItem; onClick?: (() => void) | undefined; children: ReactNode; className?: string }) {
  if (item.to === "/participants")
    return (
      <Link to="/participants" search={item.filter ? { f: item.filter } : {}} onClick={onClick} className={className}>
        {children}
      </Link>
    );
  return (
    <Link to={item.to} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}

export function ActionRow({ item, onClick }: { item: ActionItem; onClick?: (() => void) | undefined }) {
  return (
    <li>
      <ItemLink
        item={item}
        onClick={onClick}
        className="flex min-h-11 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/60"
      >
        <span className={cn("size-2 shrink-0 rounded-full", dot[item.tone])} />
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] leading-snug font-medium text-foreground">{item.text}</span>
          {item.sub && <span className="block text-[11px] text-muted-foreground">{item.sub}</span>}
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.6} />
      </ItemLink>
    </li>
  );
}

/** Bell in the top bar: organizer actions derived from the shared prototype state. */
export function ActionCenter() {
  const [open, setOpen] = useState(false);
  const items = useActionItems();
  const todo = items.filter((i) => i.actionable);
  const info = items.filter((i) => !i.actionable);
  const close = () => setOpen(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={todo.length ? `Изисква внимание: ${todo.length}` : "Известия"}
        className="relative flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground max-[431px]:size-11"
      >
        <Bell className="size-4" strokeWidth={1.6} />
        {todo.length > 0 && <span data-testid="bell-indicator" className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-wine" />}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[min(22rem,calc(100vw-1.5rem))] bg-card p-0">
        <div className="border-b border-border px-4 py-3">
          <div className="font-display text-xl text-plum">Изисква внимание</div>
          <div className="text-[11px] text-muted-foreground">Прототип · примерни данни</div>
        </div>
        <div className="max-h-[min(70vh,28rem)] overflow-y-auto">
          {todo.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted-foreground">Няма нерешени задачи.</p>
          ) : (
            <ul className="divide-y divide-border">
              {todo.map((i) => (
                <ActionRow key={i.key} item={i} onClick={close} />
              ))}
            </ul>
          )}
          {info.length > 0 && (
            <>
              <div className="eyebrow border-t border-border bg-muted/40 px-4 py-2 text-[10px] text-muted-foreground">За сведение</div>
              <ul className="divide-y divide-border border-t border-border">
                {info.map((i) => (
                  <ActionRow key={i.key} item={i} onClick={close} />
                ))}
              </ul>
            </>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Compact dashboard list — only shown while something is unresolved. */
export function AttentionPanel() {
  const todo = useActionItems().filter((i) => i.actionable);
  if (todo.length === 0) return null;
  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-baseline gap-x-3 border-b border-border px-5 py-3">
        <h2 className="font-display text-2xl text-plum">Изисква внимание</h2>
        <span className="text-xs text-muted-foreground">{todo.length} {todo.length === 1 ? "задача" : "задачи"}</span>
      </div>
      <ul className="grid divide-y divide-border md:grid-cols-2 md:divide-y-0 [&>li]:md:border-b [&>li]:md:border-border [&>li:nth-child(odd)]:md:border-r">
        {todo.map((i) => (
          <ActionRow key={i.key} item={i} />
        ))}
      </ul>
    </section>
  );
}
