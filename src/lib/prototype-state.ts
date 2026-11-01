/**
 * Prototype-only session state shared across pages (resets on reload).
 * Replace with real mutations once the portal is connected.
 */
import { useSyncExternalStore } from "react";

import { comms } from "./mock-data";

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
