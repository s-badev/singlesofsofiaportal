/**
 * The portal's single source of "now".
 * Every date-aware status (event, reminder, follow-up, timeline, activity) reads from here,
 * so nothing else calls `new Date()`. Times are expressed in Sofia local time as
 * "YYYY-MM-DDTHH:mm", the same format as the scheduled slots in mock-data.
 *
 * Normal use → the real current date/time.
 * Automated tests → pass an explicit `now` to the helpers, or pin it with `setNowOverride()`.
 */
import { createContext, createElement, useContext, useSyncExternalStore, type ReactNode } from "react";

export const PORTAL_TIME_ZONE = "Europe/Sofia";

let override: string | null = null;

/** Tests only: pin "now" to a fixed "YYYY-MM-DDTHH:mm" (null restores the real clock). */
export function setNowOverride(now: string | null) {
  override = now;
}

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: PORTAL_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Date → "YYYY-MM-DDTHH:mm" in Sofia time. */
export function toPortalTime(d: Date): string {
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p["year"]}-${p["month"]}-${p["day"]}T${p["hour"]}:${p["minute"]}`;
}

/** Current portal time. The only place the real clock is read. */
export function currentNow(): string {
  return override ?? toPortalTime(new Date());
}

export function todayOf(now: string): string {
  return now.slice(0, 10);
}

/** "HH:mm" part of a portal time. */
export function timeOf(now: string): string {
  return now.slice(11, 16);
}

/* React: re-render once a minute so statuses flip on time without a reload. */
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!timer) timer = setInterval(() => listeners.forEach((l) => l()), 30_000);
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/*
 * The server-rendered page and the browser's first (hydration) render must agree, so both use the
 * time the page was rendered at (sent along with the page). Right after hydration React switches
 * to the browser's own clock, which is what the organizer then sees.
 */
const RenderedAt = createContext<string | null>(null);

export function NowProvider({ renderedAt, children }: { renderedAt: string; children: ReactNode }) {
  return createElement(RenderedAt.Provider, { value: renderedAt }, children);
}

/** Current portal time, minute precision, kept fresh while the page is open. */
export function useNow(): string {
  const renderedAt = useContext(RenderedAt);
  return useSyncExternalStore(subscribe, currentNow, () => renderedAt ?? currentNow());
}
