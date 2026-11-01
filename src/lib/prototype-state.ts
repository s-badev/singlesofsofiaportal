/**
 * Prototype-only session state shared across pages (resets on reload).
 * Replace with real mutations once the portal is connected.
 */
import { useSyncExternalStore } from "react";

import { comms, currentEvent, type MatchingStatus, type PortalEvent } from "./mock-data";

export interface MatchSendResult {
  sent: number;
  failed: number;
  skipped: number;
  at: string;
}

let matchSend: MatchSendResult | null = null;
const listeners = new Set<() => void>();

export function confirmMatchSend(): MatchSendResult {
  matchSend = { sent: comms.matchEmailReady, failed: 0, skipped: comms.matchEmailHeld, at: "Току-що" };
  listeners.forEach((l) => l());
  return matchSend;
}

export function useMatchSend() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => matchSend,
    () => null,
  );
}

/* Matching run — the current event has not been matched yet; organizers start it manually. */
export interface MatchingRun {
  at: string;
}

let matchingRun: MatchingRun | null = null;

export function startMatchingRun(): MatchingRun {
  matchingRun = { at: "Току-що" };
  listeners.forEach((l) => l());
  return matchingRun;
}

export function useMatchingRun() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => matchingRun,
    () => null,
  );
}

/** Matching status for an event, reflecting a prototype run of the current event. */
export function useMatchingStatus(e: PortalEvent): MatchingStatus {
  const run = useMatchingRun();
  if (e.id === currentEvent.id && e.matching === "ready_to_start" && run) return "ready_for_review";
  return e.matching;
}
