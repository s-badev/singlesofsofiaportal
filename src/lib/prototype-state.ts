/**
 * Prototype-only organizer state shared by every page and saved in this browser (localStorage).
 * Holds only operational decisions — never questionnaire content.
 * Replace with real mutations once the portal is connected.
 */
import { useMemo, useSyncExternalStore } from "react";

import { currentNow, timeOf, useNow } from "./clock";

import {
  REMINDER_SEND_AT,
  activeMatchingProvider,
  currentEvent,
  failedEmails,
  getParticipant,
  getTimeline,
  participants,
  type Timeline,
  type ActivityEntry,
  type MatchingStatus,
  type Participant,
  type PortalEvent,
  type Tone,
} from "./mock-data";

export type Decision = "approved" | "kept" | "excluded";

export interface MatchSendState {
  at: string;
  /** Participants whose (simulated) match email went out. */
  sentIds: string[];
  failed: number;
}

export interface PrototypeState {
  version: 1;
  matchingRun: { at: string } | null;
  /** participantId → approved partnerId (one approved match per participant). */
  approvals: Record<string, string>;
  /** Organizer review decisions per participant. */
  decisions: Record<string, Decision>;
  matchSend: MatchSendState | null;
  /** Important organizer actions, newest first. */
  activity: ActivityEntry[];
}

export const STORAGE_KEY = "sos-organizer-prototype-v1";
const MAX_ACTIVITY = 30;

const initialState = (): PrototypeState => ({
  version: 1,
  matchingRun: null,
  approvals: {},
  decisions: {},
  matchSend: null,
  activity: [],
});

const SERVER_STATE = initialState();
let state: PrototypeState = initialState();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<PrototypeState>;
    if (parsed && parsed.version === 1) state = { ...initialState(), ...parsed };
  } catch {
    /* corrupt or unavailable storage → start fresh */
  }
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — keep in memory */
  }
}

function update(fn: (s: PrototypeState) => PrototypeState) {
  load();
  state = fn(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function getPrototypeState() {
  load();
  return state;
}

export function usePrototypeState(): PrototypeState {
  return useSyncExternalStore(subscribe, () => state, () => SERVER_STATE);
}

/* ------------------------------------------------------------------ */
/* Actions                                                              */
/* ------------------------------------------------------------------ */

function clock() {
  return timeOf(currentNow());
}

function log(s: PrototypeState, text: string, meta: string, tone: Tone): ActivityEntry[] {
  return [{ time: clock(), text, meta, tone }, ...s.activity].slice(0, MAX_ACTIVITY);
}

export function startMatchingRun() {
  update((s) => {
    const size = deriveStats(s).matchReady;
    return {
      ...s,
      matchingRun: { at: `Днес · ${clock()}` },
      activity: log(s, "Matching е стартиран", `${activeMatchingProvider.name} · ${size} участници · примерна операция`, "wine"),
    };
  });
  return state.matchingRun!;
}

/** Approve `partnerId` as the match for `participantId`; pass null to withdraw the approval. */
export function approveMatch(participantId: string, partnerId: string | null) {
  update((s) => {
    const approvals = { ...s.approvals };
    if (partnerId) approvals[participantId] = partnerId;
    else delete approvals[participantId];
    const partner = partnerId ? getParticipant(partnerId) : undefined;
    return {
      ...s,
      approvals,
      activity: partnerId
        ? log(s, `Match за ${participantId} е одобрен`, partner ? `${participantId} → ${partner.id} · ${partner.name}` : "", "success")
        : log(s, `Одобрението за ${participantId} е отменено`, "Отново чака одобрение", "neutral"),
    };
  });
}

export function decideParticipant(participantId: string, decision: Decision) {
  update((s) => {
    const approvals = { ...s.approvals };
    if (decision === "excluded") delete approvals[participantId];
    const text =
      decision === "excluded"
        ? `${participantId} е изключен от събитието`
        : decision === "approved"
          ? `Регистрацията на ${participantId} е одобрена`
          : null;
    return {
      ...s,
      approvals,
      decisions: { ...s.decisions, [participantId]: decision },
      activity: text ? log(s, text, "Решение на организатора", decision === "excluded" ? "warning" : "success") : s.activity,
    };
  });
}

/** Simulated send to approved participants that have not been sent yet. Nothing leaves the browser. */
export function sendMatchEmails() {
  const before = deriveStats(getPrototypeState());
  const ids = before.eligibleIds;
  update((s) => ({
    ...s,
    matchSend: {
      at: `Днес · ${clock()}`,
      sentIds: [...(s.matchSend?.sentIds ?? []), ...ids],
      failed: s.matchSend?.failed ?? 0,
    },
    activity: ids.length
      ? log(s, `${ids.length} match имейла са изпратени`, "Примерна операция — няма реално изпратени имейли", "success")
      : s.activity,
  }));
  return { sent: ids.length, failed: 0, waiting: before.waitingApproval };
}

/** Prototype-only: forget every organizer action and return to the initial sample state. */
export function resetPrototypeState() {
  state = initialState();
  loaded = true;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

/* ------------------------------------------------------------------ */
/* Derived views — every page reads these, never local copies           */
/* ------------------------------------------------------------------ */

/** Participant as the organizer currently sees it, after prototype decisions. */
export function effectiveParticipant(p: Participant, s: PrototypeState): Participant {
  let r = p;
  const d = s.decisions[p.id];
  if (d === "approved" && r.registration === "needs_review") {
    r = { ...r, registration: "valid", attendance: "confirmed", issue: undefined, lastActivity: { at: "Днес", text: "Одобрен от организатор" } };
  }
  if (d === "excluded") {
    r = { ...r, organizerStatus: "excluded", matching: "none", matchEmail: "none", lastActivity: { at: "Днес", text: "Изключен от организатор" } };
  }
  if (r.matching === "ready") {
    const sent = s.matchSend?.sentIds.includes(r.id);
    r = { ...r, matchEmail: !s.matchingRun ? "none" : sent ? "sent" : s.approvals[r.id] ? "approved" : "waiting" };
  } else if (r.matchEmail !== "none") {
    r = { ...r, matchEmail: "none" };
  }
  return r;
}

export function deriveStats(s: PrototypeState) {
  const view = participants.map((p) => effectiveParticipant(p, s));
  const active = view.filter((p) => p.organizerStatus === "active");
  const ready = view.filter((p) => p.matching === "ready");
  const inRun = s.matchingRun ? ready : [];
  const sent = new Set(s.matchSend?.sentIds ?? []);
  const approvedIds = inRun.filter((p) => s.approvals[p.id]).map((p) => p.id);
  const eligibleIds = approvedIds.filter((id) => !sent.has(id));
  return {
    view,
    valid: active.filter((p) => p.registration === "valid").length,
    confirmed: active.filter((p) => p.attendance === "confirmed").length,
    confirmedWomen: active.filter((p) => p.attendance === "confirmed" && p.gender === "F").length,
    confirmedMen: active.filter((p) => p.attendance === "confirmed" && p.gender === "M").length,
    registrationReview: active.filter((p) => p.registration === "needs_review").length,
    matchInfoMissing: active.filter((p) => p.matching === "waiting").length,
    excluded: view.filter((p) => p.organizerStatus === "excluded").length,
    matchReady: ready.length,
    runStarted: !!s.matchingRun,
    inRun: inRun.length,
    approved: approvedIds.length,
    waitingApproval: inRun.length - approvedIds.length,
    emailsSent: inRun.filter((p) => sent.has(p.id)).length,
    eligibleIds,
    eligibleToSend: eligibleIds.length,
  };
}

export type PortalStats = ReturnType<typeof deriveStats>;

export function usePortalStats(): PortalStats {
  const s = usePrototypeState();
  return useMemo(() => deriveStats(s), [s]);
}

export function useMatchingRun() {
  return usePrototypeState().matchingRun;
}

export function useMatchSend() {
  return usePrototypeState().matchSend;
}

/** Matching status for an event, reflecting a prototype run of the current event. */
export function useMatchingStatus(e: PortalEvent): MatchingStatus {
  const run = useMatchingRun();
  if (e.id === currentEvent.id && e.matching === "ready_to_start" && run) return "ready_for_review";
  return e.matching;
}

/* ------------------------------------------------------------------ */
/* Action center                                                        */
/* ------------------------------------------------------------------ */

export type ActionTarget = "/participants" | "/matching" | "/results" | "/automations";

export interface ActionItem {
  key: string;
  text: string;
  sub?: string;
  to: ActionTarget;
  filter?: string;
  tone: Tone;
  /** Needs the organizer to do something (drives the bell indicator). Info items don't. */
  actionable: boolean;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function getActionItems(st: PortalStats, t: Timeline = getTimeline()): ActionItem[] {
  const items: ActionItem[] = [];
  if (st.registrationReview > 0)
    items.push({
      key: "reg-review",
      text: `${plural(st.registrationReview, "регистрация", "регистрации")} за преглед`,
      sub: "Валидиране",
      to: "/participants",
      filter: "reg-review",
      tone: "warning",
      actionable: true,
    });
  if (st.matchInfoMissing > 0)
    items.push({
      key: "match-info",
      text: `${plural(st.matchInfoMissing, "участник", "участници")} с липсваща информация за matching`,
      sub: "Не са включени в matching",
      to: "/participants",
      filter: "match-info",
      tone: "warning",
      actionable: true,
    });
  if (currentEvent.matchingEnabled && !st.runStarted && st.matchReady > 0)
    items.push({
      key: "start",
      text: "Matching е готов за стартиране",
      sub: `${st.matchReady} участници · ${activeMatchingProvider.name}`,
      to: "/matching",
      tone: "wine",
      actionable: true,
    });
  if (st.runStarted && st.waitingApproval > 0)
    items.push({
      key: "approval",
      text: `${plural(st.waitingApproval, "match чака", "match-а чакат")} одобрение`,
      sub: "Резултати",
      to: "/results",
      tone: "wine",
      actionable: true,
    });
  if (st.eligibleToSend > 0)
    items.push({
      key: "send",
      text: `${plural(st.eligibleToSend, "одобрен match имейл чака", "одобрени match имейла чакат")} изпращане`,
      sub: "Изпраща се само ръчно",
      to: "/results",
      tone: "wine",
      actionable: true,
    });
  if (failedEmails.length > 0)
    items.push({
      key: "failed",
      text: `${plural(failedEmails.length, "неуспешен имейл", "неуспешни имейла")}`,
      to: "/automations",
      tone: "danger",
      actionable: true,
    });
  if (st.approved > 0)
    items.push({ key: "approved", text: `${plural(st.approved, "match е одобрен", "match-а са одобрени")}`, to: "/results", tone: "success", actionable: false });
  if (st.emailsSent > 0)
    items.push({ key: "sent", text: `${plural(st.emailsSent, "match имейл е изпратен", "match имейла са изпратени")}`, sub: "Примерна операция", to: "/automations", tone: "success", actionable: false });
  if (t.reminderPhase === "sent")
    items.push({
      key: "reminder",
      text: "Напомнянията са изпратени",
      sub: `${t.comms.reminderSent} участници · ${REMINDER_SEND_AT}`,
      to: "/automations",
      tone: "success",
      actionable: false,
    });
  return items;
}

/** Date-aware statuses at the current minute — every page reads this, never its own clock. */
export function useTimeline(): Timeline {
  const now = useNow();
  return useMemo(() => getTimeline(now), [now]);
}

export function useActionItems() {
  const st = usePortalStats();
  const t = useTimeline();
  return useMemo(() => getActionItems(st, t), [st, t]);
}
