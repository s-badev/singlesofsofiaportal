import { useNavigate } from "@tanstack/react-router";
import { CalendarDays, Search, User, X } from "lucide-react";
import { useId, useMemo, useState, type KeyboardEvent } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { currentEvent, deriveEventStatus, eventStatusLabel } from "@/lib/mock-data";
import { usePortalStats, useTimeline } from "@/lib/prototype-state";
import { participantHeadline, searchPortal } from "@/lib/search";
import { cn } from "@/lib/utils";

type Hit = { kind: "participant"; id: string } | { kind: "event"; id: string };

/** One search implementation, used inline on desktop and inside a dialog on phones. */
function SearchBox({ variant, onDone }: { variant: "overlay" | "panel"; onDone?: () => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const { view } = usePortalStats();
  const { today } = useTimeline();
  const navigate = useNavigate();
  const results = useMemo(() => searchPortal(q, view), [q, view]);
  const hits: Hit[] = [
    ...results.participants.map((p) => ({ kind: "participant" as const, id: p.id })),
    ...results.events.map((e) => ({ kind: "event" as const, id: e.id })),
  ];
  const showList = (variant === "panel" || open) && q.trim().length > 0;

  const go = (hit: Hit) => {
    if (hit.kind === "participant") void navigate({ to: "/participants", search: { p: hit.id } });
    else void navigate({ to: "/events/$eventId", params: { eventId: hit.id } });
    setQ("");
    setOpen(false);
    onDone?.();
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (q) setQ("");
      setOpen(false);
      if (!q) onDone?.();
      return;
    }
    if (!hits.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(hits[Math.min(active, hits.length - 1)]!);
    }
  };

  let index = -1;
  const row = (hit: Hit, title: string, sub: string, Icon: typeof User) => {
    index += 1;
    const i = index;
    return (
      <li key={`${hit.kind}-${hit.id}`} role="option" aria-selected={i === active}>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onMouseEnter={() => setActive(i)}
          onClick={() => go(hit)}
          className={cn(
            "flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left",
            i === active ? "bg-wine-soft" : "hover:bg-muted/60",
          )}
        >
          <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.6} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-foreground">{title}</span>
            <span className="block truncate text-[11px] text-muted-foreground">{sub}</span>
          </span>
        </button>
      </li>
    );
  };

  const list = (
    <div
      id={listId}
      className={cn(
        "overflow-y-auto bg-card",
        variant === "overlay"
          ? "absolute top-full right-0 left-0 z-40 mt-1 max-h-[70vh] rounded-md border border-border shadow-lift"
          : "mt-3 max-h-[60dvh] rounded-md border border-border",
      )}
    >
      {hits.length === 0 ? (
        <p className="px-3 py-4 text-sm text-muted-foreground">Няма резултати за „{q.trim()}“.</p>
      ) : (
        <ul role="listbox" aria-label="Резултати от търсенето" className="py-1">
          {results.participants.length > 0 && (
            <li role="presentation" className="eyebrow px-3 pt-2 pb-1 text-[10px] text-muted-foreground">Участници</li>
          )}
          {results.participants.map((p) =>
            row({ kind: "participant", id: p.id }, p.name, `${p.id} · ${currentEvent.name} · ${participantHeadline(p)}`, User),
          )}
          {results.events.length > 0 && (
            <li role="presentation" className="eyebrow border-t border-border px-3 pt-2 pb-1 text-[10px] text-muted-foreground">Събития</li>
          )}
          {results.events.map((e) =>
            row({ kind: "event", id: e.id }, e.name, `${e.dateLabel} · ${eventStatusLabel[deriveEventStatus(e, today)].label}`, CalendarDays),
          )}
        </ul>
      )}
    </div>
  );

  return (
    <div className="relative w-full min-w-0">
      <div className="flex items-center gap-2 rounded-md border border-input bg-card px-3 text-sm focus-within:border-wine/50">
        <Search className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.6} />
        <input
          value={q}
          autoFocus={variant === "panel"}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKey}
          placeholder="Търсене на участник, събитие…"
          aria-label="Търсене на участник или събитие"
          aria-controls={listId}
          aria-expanded={showList}
          role="combobox"
          className={cn("min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground", variant === "panel" ? "h-11 text-base" : "h-8")}
        />
        {q && (
          <button type="button" aria-label="Изчисти" onMouseDown={(e) => e.preventDefault()} onClick={() => setQ("")} className="text-muted-foreground">
            <X className="size-4" />
          </button>
        )}
      </div>
      {showList && list}
    </div>
  );
}

export function DesktopSearch() {
  return (
    <div className="hidden max-w-sm flex-1 md:block">
      <SearchBox variant="overlay" />
    </div>
  );
}

/** Phones/tablets below md: a search button opening the same search in a dialog. */
export function MobileSearchButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Търсене"
        onClick={() => setOpen(true)}
        className="flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground md:hidden max-[431px]:size-11"
      >
        <Search className="size-4" strokeWidth={1.6} />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-4 w-[calc(100vw-1.5rem)] max-w-md translate-y-0 grid-cols-1 bg-card p-4 sm:top-[10%] [&>*]:min-w-0">
          <DialogTitle className="font-display text-2xl font-medium text-plum">Търсене</DialogTitle>
          <DialogDescription className="sr-only">Търсене на участник по име или ID, или на събитие</DialogDescription>
          <SearchBox variant="panel" onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
