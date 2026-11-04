/**
 * MOCK DATA ONLY — fixtures for the visual prototype.
 * Nothing here talks to Tally, Google Sheets, n8n, Gmail or a matching provider;
 * integration states shown in the UI are prototype states.
 * Shapes mirror what those systems will later provide, so screens can be wired up
 * by swapping these exports for real queries.
 *
 * Event names and dates are the real Singles of Sofia events. Any field that is
 * not known yet is `null` and rendered as PENDING ("Очаква информация").
 */
import heroRooftop from "@/assets/hero-rooftop.jpg";
import wineBar from "@/assets/event-wine-bar.jpg";
import pasta from "@/assets/event-pasta.jpg";
import terrace from "@/assets/event-terrace.jpg";
import retro from "@/assets/event-retro.jpg";
import cocktail from "@/assets/event-cocktail.jpg";

import { currentNow, todayOf } from "./clock";

export type Tone = "success" | "warning" | "wine" | "gold" | "info" | "neutral" | "danger";

/** Shown wherever a real value is not known yet. Never invent a value instead. */
export const PENDING = "Очаква информация";

/*
 * "Now" comes from the central clock (`./clock`): the real date/time in normal use,
 * an explicit value in tests. Every date-aware helper takes an optional `now`/`today`.
 */

/** Scheduled communication is "sent" once the clock passes its time (simulated — nothing is sent). One derivation for every page. */
export type CommPhase = "scheduled" | "sent";
export function deriveCommPhase(scheduledAt: string, now: string = currentNow()): CommPhase {
  return now >= scheduledAt ? "sent" : "scheduled";
}
/** "2026-11-02T10:00" → "02.11 · 10:00" */
export function formatSlot(isoDateTime: string) {
  const [d, t] = isoDateTime.split("T");
  const [, m, day] = d!.split("-");
  return `${day}.${m} · ${t}`;
}
export const commPhaseLabel: Record<CommPhase, { label: string; tone: Tone }> = {
  scheduled: { label: "Планирано", tone: "gold" },
  sent: { label: "Изпратено", tone: "success" },
};
/** Completed events older than this move to the archive. */
export const ARCHIVE_AFTER_DAYS = 30;

export type EventStatus = "upcoming" | "registration_open" | "registration_closed" | "completed" | "archived";
export type MatchingStatus = "not_started" | "ready_to_start" | "ready_for_review" | "approved" | "sent" | "disabled";
export type CommunicationStatus = "active" | "scheduled" | "completed" | "paused";
export type EventType = "matching" | "non_matching";

export interface PortalEvent {
  id: string;
  name: string;
  date: string; // ISO date
  dateLabel: string;
  time: string | null;
  venue: string | null;
  city: string;
  womenAgeMin: number | null;
  womenAgeMax: number | null;
  menAgeMin: number | null;
  menAgeMax: number | null;
  womenCapacity: number | null;
  menCapacity: number | null;
  /** Registered counts — only known where participant fixtures exist. */
  registrations: number | null;
  women: number | null;
  men: number | null;
  matchingEnabled: boolean;
  /** Explicit event type; always mirrors matchingEnabled. */
  eventType: EventType;
  /** Matching questionnaire required? null = not recorded (shown as missing). Non-matching events never need it. */
  questionnaireRequired: boolean | null;
  matching: MatchingStatus;
  communication: CommunicationStatus;
  registrationOpensAt: string | null; // ISO date
  registrationDeadline: string | null; // ISO date
  questionnaireDeadline: string | null; // ISO date
  tallyForm: string | null;
  googleSheet: string | null;
  reminderTiming: string | null;
  followUpTiming: string | null;
  image: string;
  topN: number;
}

const months = [
  "януари", "февруари", "март", "април", "май", "юни",
  "юли", "август", "септември", "октомври", "ноември", "декември",
];

export function formatDateLabel(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d} ${months[Number(m) - 1]} ${y}`;
}

export function formatDateShort(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

type EventInput = Omit<PortalEvent, "dateLabel" | "eventType">;

/** A real event whose operational details have not been entered yet. */
function realEvent(
  e: Pick<EventInput, "id" | "name" | "date" | "image" | "matchingEnabled" | "matching" | "communication"> &
    Partial<EventInput>,
): PortalEvent {
  const base: EventInput = {
    questionnaireRequired: e.matchingEnabled ? null : false,
    time: null,
    venue: null,
    city: "София",
    womenAgeMin: null,
    womenAgeMax: null,
    menAgeMin: null,
    menAgeMax: null,
    womenCapacity: null,
    menCapacity: null,
    registrations: null,
    women: null,
    men: null,
    registrationOpensAt: null,
    registrationDeadline: null,
    questionnaireDeadline: null,
    tallyForm: null,
    googleSheet: null,
    reminderTiming: null,
    followUpTiming: null,
    topN: 3,
    ...e,
  };
  return {
    ...base,
    eventType: base.matchingEnabled ? "matching" : "non_matching",
    dateLabel: formatDateLabel(base.date),
  };
}

/*
 * matchingEnabled reflects which formats use the questionnaire + matching flow.
 * Prototype assumption: The Taste of Connection editions and Before We Met use it,
 * the other formats do not. Confirm with the organizers.
 */
export const events: PortalEvent[] = [
  realEvent({
    id: "SOS-2026-11-TOC2",
    name: "The Taste of Connection 2",
    date: "2026-11-05",
    time: "19:30",
    venue: "Osteria Tartufo - Budapest",
    image: pasta,
    matchingEnabled: true,
    questionnaireRequired: true,
    matching: "ready_to_start",
    communication: "active",
    // Prototype values that drive the participant fixtures below.
    womenCapacity: 50,
    menCapacity: 50,
    registrations: 100,
    women: 50,
    men: 50,
    reminderTiming: "3 дни преди",
    followUpTiming: "1 ден след",
  }),
  realEvent({
    id: "SOS-2026-10-LSH",
    name: "The Love Spell – Halloween Edition",
    date: "2026-10-29",
    image: retro,
    matchingEnabled: false,
    matching: "disabled",
    communication: "completed",
  }),
  realEvent({
    id: "SOS-2026-10-TOC",
    name: "The Taste of Connection",
    date: "2026-10-22",
    image: wineBar,
    matchingEnabled: true,
    matching: "sent",
    communication: "completed",
  }),
  realEvent({
    id: "SOS-2026-10-BWM",
    name: "Before We Met",
    date: "2026-10-08",
    image: heroRooftop,
    matchingEnabled: true,
    matching: "sent",
    communication: "completed",
  }),
  realEvent({
    id: "SOS-2026-09-FIL",
    name: "Fall in Love",
    date: "2026-09-30",
    image: cocktail,
    matchingEnabled: false,
    matching: "disabled",
    communication: "completed",
  }),
  realEvent({
    id: "SOS-2026-09-ACR",
    name: "Autumn Crush",
    date: "2026-09-27",
    image: terrace,
    matchingEnabled: false,
    matching: "disabled",
    communication: "completed",
  }),
  realEvent({
    id: "SOS-2026-09-LRD",
    name: "Last Rooftop Date Night of the Summer",
    date: "2026-09-13",
    image: heroRooftop,
    matchingEnabled: false,
    matching: "disabled",
    communication: "completed",
  }),
  realEvent({
    id: "SOS-2026-08-MRT3",
    name: "Meet me on the Rooftop – Part 3 – Singles of Sofia Birthday",
    date: "2026-08-28",
    image: terrace,
    matchingEnabled: false,
    matching: "disabled",
    communication: "completed",
  }),
];

export const currentEvent = events[0]!;

export function getEvent(id: string) {
  return events.find((e) => e.id === id);
}

function daysBetween(fromIso: string, toIso: string) {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 86_400_000);
}

/**
 * Status comes from the dates, never from a hard-coded label:
 * past → completed (archived after ARCHIVE_AFTER_DAYS); future → registration
 * open/closed when the registration window is known, otherwise upcoming.
 */
export function deriveEventStatus(
  e: Pick<PortalEvent, "date" | "registrationOpensAt" | "registrationDeadline">,
  today: string = todayOf(currentNow()),
): EventStatus {
  if (e.date < today) {
    return daysBetween(e.date, today) > ARCHIVE_AFTER_DAYS ? "archived" : "completed";
  }
  if (e.registrationDeadline) {
    if (today > e.registrationDeadline) return "registration_closed";
    if (!e.registrationOpensAt || today >= e.registrationOpensAt) return "registration_open";
  }
  return "upcoming";
}

/*
 * One status vocabulary for the whole portal:
 * Завършено · Активно · Планирано · Чака · За преглед · Готово за преглед ·
 * Нужно е одобрение · Изпратено · Неуспешно · Изключен · Отказал участие · Архивирано
 */
export const eventStatusLabel: Record<EventStatus, { label: string; tone: Tone }> = {
  upcoming: { label: "Предстоящо", tone: "gold" },
  registration_open: { label: "Регистрацията е отворена", tone: "success" },
  registration_closed: { label: "Регистрацията е затворена", tone: "warning" },
  completed: { label: "Завършено", tone: "info" },
  archived: { label: "Архивирано", tone: "neutral" },
};
export const matchingLabel: Record<MatchingStatus, { label: string; tone: Tone }> = {
  not_started: { label: "Чака", tone: "neutral" },
  ready_to_start: { label: "Готово за стартиране", tone: "wine" },
  ready_for_review: { label: "Готово за преглед", tone: "wine" },
  approved: { label: "Одобрено", tone: "success" },
  sent: { label: "Изпратено", tone: "success" },
  disabled: { label: "Без matching", tone: "neutral" },
};
export const communicationLabel: Record<CommunicationStatus, { label: string; tone: Tone }> = {
  active: { label: "Активно", tone: "success" },
  scheduled: { label: "Планирано", tone: "gold" },
  completed: { label: "Завършено", tone: "neutral" },
  paused: { label: "На пауза", tone: "warning" },
};

/** Past events are finished records: a missing optional field is "—", not "still waiting". */
export function isPastEvent(e: Pick<PortalEvent, "date">, today: string = todayOf(currentNow())) {
  return e.date < today;
}

/** Text for an unknown field: PENDING only while the event is still ahead. */
export function missingText(e: Pick<PortalEvent, "date">, today: string = todayOf(currentNow())) {
  return isPastEvent(e, today) ? "—" : PENDING;
}

export const eventTypeLabel: Record<EventType, string> = {
  matching: "Matching event",
  non_matching: "Без matching",
};

/** "Matching въпросник" value; unknown on a past event → "—", never guessed. */
export function questionnaireLabel(
  e: Pick<PortalEvent, "date" | "eventType" | "questionnaireRequired">,
  today: string = todayOf(currentNow()),
) {
  if (e.eventType === "non_matching") return "Не се изисква";
  if (e.questionnaireRequired === null) return missingText(e, today);
  return e.questionnaireRequired ? "Задължителен" : "Не се изисква";
}

export function ageRange(min: number | null, max: number | null, missing: string = PENDING) {
  return min !== null && max !== null ? `${min}–${max}` : missing;
}

export function dateOrPending(iso: string | null, missing: string = PENDING) {
  return iso ? formatDateLabel(iso) : missing;
}

/* ------------------------------------------------------------------ */
/* Participants (current event: The Taste of Connection 2)              */
/* ------------------------------------------------------------------ */

export type Gender = "F" | "M";
/** Questionnaire / registration validation result. */
export type RegState = "valid" | "needs_review";
/** The organizer's own decision about the person, separate from validation. */
export type OrganizerStatus = "active" | "withdrawn" | "excluded";

export interface Participant {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  registeredAt: string;
  registration: RegState;
  /** Attendance confirmed (valid registration + confirmation email delivered). */
  attendance: "confirmed" | "pending";
  organizerStatus: OrganizerStatus;
  questionnaire: "complete" | "needs_review";
  confirmation: "sent" | "pending" | "failed";
  reminder: "scheduled" | "sent" | "failed" | "none";
  matching: "ready" | "waiting" | "none";
  matchEmail: "waiting" | "approved" | "sent" | "none";
  lastActivity: { at: string; text: string };
  issue?: string | undefined;
}

const womenNames = [
  "Мария Георгиева", "Елена Димитрова", "Виктория Стоянова", "Габриела Николова", "Даниела Иванова",
  "Йоана Тодорова", "Николета Петкова", "Цветелина Атанасова", "Радостина Колева", "Михаела Христова",
  "Силвия Маринова", "Деница Янева", "Ралица Илиева", "Теодора Василева", "Кристина Попова",
  "Боряна Ангелова", "Анна Петрова", "Камелия Стефанова", "Невена Борисова", "Емилия Кирилова",
  "Яна Михайлова", "Весела Русева", "Мирела Найденова", "Александра Генова", "Ивелина Панайотова",
  "Симона Костова", "Петя Калчева", "Катерина Великова", "Даниела Славова", "Надежда Цветкова",
  "Божидара Ненова", "Лора Енчева", "Галина Милева", "Зорница Митева", "Велина Пеева",
  "Стела Вълчева", "Полина Динева", "Росица Андреева", "Таня Златева", "Магдалена Доцева",
  "Илияна Ковачева", "Ния Бонева", "Христина Узунова", "Таня Банова", "Нора Йорданова",
  "Калина Бъчварова", "Ирина Лазарова", "Вяра Пенева", "Марина Тончева", "Ева Шопова",
];
const menNames = [
  "Александър Маринов", "Николай Стоянов", "Димитър Колев", "Стефан Тодоров", "Кристиан Атанасов",
  "Владимир Петков", "Мартин Христов", "Борис Илиев", "Петър Янев", "Калоян Василев",
  "Пламен Попов", "Радослав Ангелов", "Виктор Стефанов", "Иван Ивановски", "Емил Борисов",
  "Георги Кирилов", "Тодор Михайлов", "Христо Русев", "Явор Найденов", "Ивайло Генов",
  "Даниел Панайотов", "Симеон Костов", "Красимир Калчев", "Бойко Великов", "Светослав Славов",
  "Асен Цветков", "Любомир Ненов", "Огнян Енчев", "Валентин Милев", "Здравко Митев",
  "Тихомир Пеев", "Филип Вълчев", "Станислав Динев", "Ивелин Андреев", "Цветан Златев",
  "Мирослав Доцев", "Самуил Ковачев", "Илиян Бонев", "Атанас Узунов", "Росен Банов",
  "Ангел Йорданов", "Деян Бъчваров", "Евгени Лазаров", "Велизар Пенев", "Арсений Тончев",
  "Кирил Шопов", "Васил Гочев", "Камен Дочев", "Лъчезар Рачев", "Трифон Мадолев",
];

// Fixed names used in the brief's examples.
const nameOverrides: Record<string, string> = {
  P017: "Анна Петрова",
  P064: "Иван Иванов",
  P071: "Георги Петров",
  P093: "Мартин Димитров",
};

const needsReview: Record<string, string> = {
  P034: "Липсваща или невалидна задължителна информация",
  P046: "Възрастта е извън диапазона за събитието",
  P078: "Дублирана регистрация (същият имейл)",
  P089: "Непълен въпросник — липсват 2 задължителни въпроса",
};
const incompleteQuestionnaire = new Set(["P034", "P089"]);

// Valid participants who were held out of the matching run until the organizer looks at them.
const matchWaiting = new Set(["P012", "P039", "P058", "P097"]);
const MATCH_WAITING_NOTE = "Липсва задължителна информация за matching";

/** Prototype timestamps (Sofia time). */
export const VALIDATED_AT = "31.10 · 18:40";
export const REVIEW_FLAGGED_AT = "31.10 · 18:40";
/** Reminder: 3 days before the event. Follow-up: the day after. */
export const REMINDER_AT = "2026-11-02T10:00";
export const FOLLOW_UP_AT = "2026-11-06T11:00";
export const REMINDER_SEND_AT = formatSlot(REMINDER_AT);
export const FOLLOW_UP_SEND_AT = formatSlot(FOLLOW_UP_AT);

function pad(n: number) {
  return n.toString().padStart(3, "0");
}

function buildParticipants(): Participant[] {
  const list: Participant[] = [];
  for (let i = 1; i <= 100; i++) {
    const id = `P${pad(i)}`;
    const gender: Gender = i <= 50 ? "F" : "M";
    const baseName = gender === "F" ? womenNames[i - 1]! : menNames[i - 51]!;
    const name = nameOverrides[id] ?? baseName;
    const age = gender === "F" ? 27 + ((i * 7) % 12) : 29 + ((i * 5) % 13);
    const day = 1 + ((i * 3) % 27);
    const hour = 9 + ((i * 5) % 13);
    const minute = (i * 17) % 60;
    const registeredAt = `${day.toString().padStart(2, "0")}.10 · ${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
    const issue = needsReview[id];
    const valid = !issue;
    const waiting = valid && matchWaiting.has(id);
    list.push({
      id,
      name,
      gender,
      age,
      registeredAt,
      registration: valid ? "valid" : "needs_review",
      attendance: valid ? "confirmed" : "pending",
      organizerStatus: "active",
      questionnaire: incompleteQuestionnaire.has(id) ? "needs_review" : "complete",
      confirmation: valid ? "sent" : "pending",
      // Recipients of the reminder; whether it has gone out is date-derived (see participantReminder).
      reminder: valid ? "scheduled" : "none",
      matching: valid ? (waiting ? "waiting" : "ready") : "none",
      matchEmail: valid && !waiting ? "waiting" : "none",
      lastActivity: !valid
        ? { at: REVIEW_FLAGGED_AT, text: "Маркиран за преглед" }
        : waiting
          ? { at: VALIDATED_AT, text: "Валидиран — липсва информация за matching" }
          : { at: VALIDATED_AT, text: "Валидиран — готов за matching" },
      issue: issue ?? (waiting ? MATCH_WAITING_NOTE : undefined),
    });
  }
  return list;
}

export const participants: Participant[] = buildParticipants();

/** Most recent registration (the one that filled the last place). */
export const lastRegistered = [...participants].sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))[0]!;

export function getParticipant(id: string) {
  return participants.find((p) => p.id === id);
}

const valid = participants.filter((p) => p.registration === "valid");
const confirmed = participants.filter((p) => p.attendance === "confirmed");

/** Every participant counter in the portal comes from here. */
export const eventStats = {
  registrations: participants.length,
  valid: valid.length,
  needsReview: participants.filter((p) => p.registration === "needs_review").length,
  women: participants.filter((p) => p.gender === "F").length,
  men: participants.filter((p) => p.gender === "M").length,
  confirmed: confirmed.length,
  confirmedWomen: confirmed.filter((p) => p.gender === "F").length,
  confirmedMen: confirmed.filter((p) => p.gender === "M").length,
  withdrawn: participants.filter((p) => p.organizerStatus === "withdrawn").length,
  excluded: participants.filter((p) => p.organizerStatus === "excluded").length,
  confirmationsSent: participants.filter((p) => p.confirmation === "sent").length,
  matchEmailsSent: participants.filter((p) => p.matchEmail === "sent").length,
  matchReady: participants.filter((p) => p.matching === "ready").length,
  /** Valid profiles held out of matching until the organizer reviews them. */
  matchReview: participants.filter((p) => p.matching === "waiting").length,
  /** Same people as matchReview: valid profiles missing information required for matching. */
  missingRequired: valid.filter((p) => p.matching !== "ready").length,
  /** Questionnaires submitted in full (before validation). */
  questionnairesComplete: participants.filter((p) => p.questionnaire === "complete").length,
  /** Questionnaires that passed validation. */
  validQuestionnaires: valid.length,
};

/* ------------------------------------------------------------------ */
/* Communication counters — single source of truth                     */
/* ------------------------------------------------------------------ */

const count = (pred: (p: Participant) => boolean) => participants.filter(pred).length;

/** A participant's reminder state at `now`: planned recipients count as sent once the slot has passed. */
export function participantReminder(p: Pick<Participant, "reminder">, phase: CommPhase): Participant["reminder"] {
  return p.reminder === "scheduled" && phase === "sent" ? "sent" : p.reminder;
}

function buildComms(reminderPhase: CommPhase, followUpPhase: CommPhase) {
  const reminderRecipients = count((p) => p.reminder === "scheduled");
  const thanksTotal = count((p) => p.attendance === "confirmed");
  return {
    confirmationSent: count((p) => p.confirmation === "sent"),
    confirmationPending: count((p) => p.confirmation === "pending"),
    confirmationFailed: count((p) => p.confirmation === "failed"),
    reminderScheduled: reminderPhase === "scheduled" ? reminderRecipients : 0,
    reminderSent: reminderPhase === "sent" ? reminderRecipients : 0,
    reminderFailed: count((p) => p.reminder === "failed"),
    /** Everyone the reminder is for (scheduled + sent + failed). */
    reminderTotal: count((p) => p.reminder !== "none"),
    matchEmailReady: count((p) => p.matchEmail === "waiting" || p.matchEmail === "approved"),
    matchEmailSent: count((p) => p.matchEmail === "sent"),
    matchEmailFailed: 0,
    matchEmailHeld: count((p) => p.matching === "waiting"),
    /** Thank-you goes to everyone with confirmed attendance, the day after the event. */
    thanksScheduled: followUpPhase === "scheduled" ? thanksTotal : 0,
    thanksSent: followUpPhase === "sent" ? thanksTotal : 0,
    thanksTotal,
  };
}
export type Comms = ReturnType<typeof buildComms>;

function buildScheduledComms(reminderPhase: CommPhase, followUpPhase: CommPhase, comms: Comms) {
  return {
    reminder: {
      phase: reminderPhase,
      at: REMINDER_SEND_AT,
      total: comms.reminderTotal,
      sent: comms.reminderSent,
      ...commPhaseLabel[reminderPhase],
    },
    followUp: {
      phase: followUpPhase,
      at: FOLLOW_UP_SEND_AT,
      total: comms.thanksTotal,
      sent: comms.thanksSent,
      ...commPhaseLabel[followUpPhase],
    },
  };
}
/** "планирани · 02.11 · 10:00" or "изпратени · 02.11 · 10:00" */
export function commSub(c: { phase: CommPhase; at: string }) {
  return `${c.phase === "sent" ? "изпратени" : "планирани"} · ${c.at}`;
}

/** Delivery problems that need a manual look. Empty when nothing failed. */
export const failedEmails = participants
  .filter((p) => p.confirmation === "failed" || p.reminder === "failed")
  .map((p) => ({
    id: p.id,
    name: p.name,
    flow: p.confirmation === "failed" ? "Потвърждение" : "Напомняне",
    reason: "Неуспешна доставка",
    at: p.lastActivity.at,
  }));

/** Places still open per gender, based on registrations vs capacity. */
export function placesLeft(e: Pick<PortalEvent, "women" | "men" | "womenCapacity" | "menCapacity">) {
  const left = (n: number | null, cap: number | null) => (n !== null && cap !== null ? Math.max(0, cap - n) : null);
  return { women: left(e.women, e.womenCapacity), men: left(e.men, e.menCapacity) };
}

/* ------------------------------------------------------------------ */
/* Integrations & matching provider (prototype states, no real links)  */
/* ------------------------------------------------------------------ */

export type MatchingProviderId = "claude_workflow" | "sos_engine";

export interface MatchingProvider {
  id: MatchingProviderId;
  name: string;
  status: "current" | "future";
  description: string;
  resultFormat: string;
  /** Which result fields this provider actually returns. The UI shows only these. */
  capabilities: { scores: boolean; dimensions: boolean };
}

export const matchingProviders: MatchingProvider[] = [
  {
    id: "claude_workflow",
    name: "Claude Workflow",
    status: "current",
    description: "Текущият процес на организаторите за matching.",
    resultFormat: "Подредени топ 3 match-а за всеки участник",
    capabilities: { scores: false, dimensions: false },
  },
  {
    id: "sos_engine",
    name: "Singles of Sofia Matching Engine",
    status: "future",
    description: "Детерминистична система — бъдеща опция.",
    resultFormat: "Взаимен резултат, покритие, A → B / B → A и обобщения по измерения",
    capabilities: { scores: true, dimensions: true },
  },
];

/** Swap this to change the provider; dashboard, matching and results follow it. */
export const activeMatchingProvider = matchingProviders.find((p) => p.status === "current")!;

export function getMatchingProvider(id: MatchingProviderId) {
  return matchingProviders.find((p) => p.id === id)!;
}

export interface Integration {
  name: string;
  role: string;
  state: "connected" | "future";
  note?: string;
}

export const integrations: Integration[] = [
  { name: "Tally", role: "Регистрации и въпросник", state: "connected" },
  { name: "Google Sheets", role: "Оперативни данни за участниците", state: "connected" },
  { name: "n8n", role: "Автоматизирана комуникация", state: "connected" },
  { name: "Email / Gmail", role: "Изпращане на имейли до участниците", state: "connected" },
  { name: "Claude Workflow", role: "Matching за събитията с въпросник", state: "connected", note: "Текущ matching provider" },
  { name: "Singles of Sofia Matching Engine", role: "Детерминистичен matching", state: "future" },
  { name: "Organizer Projection", role: "Безопасни резултати за организатора", state: "future" },
];

/* ------------------------------------------------------------------ */
/* Workflow timeline                                                    */
/* ------------------------------------------------------------------ */

export type StepState = "done" | "scheduled" | "ready" | "manual" | "waiting";

export interface WorkflowStep {
  n: string;
  title: string;
  status: string;
  state: StepState;
  detail: string;
}

/** Detailed prototype state for the current event (matching enabled). */
function buildCurrentWorkflow(reminderPhase: CommPhase, followUpPhase: CommPhase, comms: Comms): WorkflowStep[] {
  const scheduledComms = buildScheduledComms(reminderPhase, followUpPhase, comms);
  return [
  { n: "01", title: "Регистрация", status: "Завършено", state: "done", detail: `${eventStats.registrations} регистрации чрез Tally` },
  { n: "02", title: "Валидиране", status: "Завършено", state: "done", detail: `${eventStats.valid} валидни · ${eventStats.needsReview} за преглед` },
  {
    n: "03",
    title: "Напомняне",
    status: scheduledComms.reminder.label,
    state: reminderPhase === "sent" ? "done" : "scheduled",
    detail: `${REMINDER_SEND_AT} · ${comms.reminderTotal} участници`,
  },
  { n: "04", title: "Matching", status: "Готово за стартиране", state: "ready", detail: `${eventStats.matchReady} готови · ${activeMatchingProvider.name}` },
  { n: "05", title: "Match имейли", status: "Нужно е одобрение", state: "manual", detail: "Изпращат се само от организатор" },
  { n: "06", title: "Последваща връзка", status: scheduledComms.followUp.label, state: followUpPhase === "sent" ? "done" : "scheduled", detail: `${FOLLOW_UP_SEND_AT} · благодарност и обратна връзка` },
];
}

/** Steps depend on the format: matching events get Matching + Match emails, others get the Event itself. */
export function workflowTitles(matchingEnabled: boolean) {
  return matchingEnabled
    ? ["Регистрация", "Валидиране", "Напомняне", "Matching", "Match имейли", "Последваща връзка"]
    : ["Регистрация", "Валидиране", "Напомняне", "Събитие", "Последваща връзка"];
}

export function getWorkflow(e: PortalEvent, now: string = currentNow()): WorkflowStep[] {
  if (e.id === currentEvent.id && e.matchingEnabled) return getTimeline(now).currentWorkflow;
  const past = e.date < todayOf(now);
  return workflowTitles(e.matchingEnabled).map((title, i) => ({
    n: String(i + 1).padStart(2, "0"),
    title,
    status: past ? "Завършено" : "Чака",
    state: past ? "done" : "waiting",
    detail: title === "Събитие" ? e.dateLabel : "",
  }));
}

/** Compact readiness stages for the dashboard (current event). */
export const readinessStages: { label: string; state: StepState; note: string }[] = [
  { label: "Регистрация", state: "done", note: `${eventStats.registrations} регистрации` },
  { label: "Валидиране", state: "manual", note: `${eventStats.needsReview} за преглед` },
  { label: "Комуникация", state: "done", note: `${eventStats.confirmationsSent} потвърждения` },
  { label: "Matching", state: "ready", note: `${eventStats.matchReady} готови` },
  { label: "Събитие", state: "scheduled", note: formatDateShort(currentEvent.date) },
  { label: "Последваща връзка", state: "scheduled", note: FOLLOW_UP_SEND_AT.split(" · ")[0]! },
];

/* ------------------------------------------------------------------ */
/* Automations (all figures derived from `comms`)                       */
/* ------------------------------------------------------------------ */

export interface Automation {
  key: "confirmation" | "reminder" | "match" | "thanks";
  title: string;
  description: string;
  status: string;
  tone: Tone;
  lastRun: string;
  nextRun: string;
  primaryLabel: string;
  primary: number | null;
  failed: number | null;
}

function buildAutomations(reminderPhase: CommPhase, followUpPhase: CommPhase, comms: Comms): Automation[] {
  const scheduledComms = buildScheduledComms(reminderPhase, followUpPhase, comms);
  return [
  {
    key: "confirmation",
    title: "Потвърждение на регистрация",
    description: "Изпраща се веднага след валидна регистрация.",
    status: "Завършено",
    tone: "success",
    lastRun: lastRegistered.registeredAt,
    nextRun: "Местата са запълнени",
    primaryLabel: "Изпратени",
    primary: comms.confirmationSent,
    failed: comms.confirmationFailed,
  },
  {
    key: "reminder",
    title: "Напомняне за събитието",
    description: "3 дни преди събитието.",
    status: scheduledComms.reminder.label,
    tone: scheduledComms.reminder.tone,
    lastRun: reminderPhase === "sent" ? REMINDER_SEND_AT : "—",
    nextRun: reminderPhase === "sent" ? "—" : REMINDER_SEND_AT,
    primaryLabel: reminderPhase === "sent" ? "Изпратени" : "Планирани",
    primary: reminderPhase === "sent" ? comms.reminderSent : comms.reminderScheduled,
    failed: comms.reminderFailed,
  },
  {
    key: "match",
    title: "Match имейл",
    description: "Никога не се изпраща автоматично.",
    status: "Нужно е одобрение",
    tone: "wine",
    lastRun: "—",
    nextRun: "Очаква организатор",
    primaryLabel: "Готови",
    primary: comms.matchEmailReady,
    failed: comms.matchEmailFailed,
  },
  {
    key: "thanks",
    title: "Благодарност и обратна връзка",
    description: "1 ден след събитието.",
    status: scheduledComms.followUp.label,
    tone: scheduledComms.followUp.tone,
    lastRun: followUpPhase === "sent" ? FOLLOW_UP_SEND_AT : "—",
    nextRun: followUpPhase === "sent" ? "—" : FOLLOW_UP_SEND_AT,
    primaryLabel: followUpPhase === "sent" ? "Изпратени" : "Планирани",
    primary: followUpPhase === "sent" ? comms.thanksSent : comms.thanksScheduled,
    failed: null,
  },
];
}

function buildCommunicationStatus(reminderPhase: CommPhase, followUpPhase: CommPhase, comms: Comms) {
  return [
  {
    key: "confirmation",
    label: "Потвърждение",
    value: `${comms.confirmationSent} / ${eventStats.valid}`,
    sub: "изпратени",
    progress: Math.round((comms.confirmationSent / eventStats.valid) * 100),
    tone: "success" as Tone,
    failed: comms.confirmationFailed,
  },
  {
    key: "reminder",
    label: "Напомняне",
    value: `${comms.reminderSent} / ${comms.reminderTotal}`,
    sub: reminderPhase === "sent" ? `изпратени · ${REMINDER_SEND_AT}` : `изпратени · планирано за ${REMINDER_SEND_AT}`,
    progress: comms.reminderTotal ? Math.round((comms.reminderSent / comms.reminderTotal) * 100) : 0,
    tone: "gold" as Tone,
    failed: comms.reminderFailed,
  },
  {
    key: "match",
    label: "Match имейл",
    value: `${comms.matchEmailSent} / ${comms.matchEmailReady}`,
    sub: `изпратени · ${comms.matchEmailHeld} чакат преглед`,
    progress: 0,
    tone: "wine" as Tone,
    failed: comms.matchEmailFailed,
  },
  {
    key: "thanks",
    label: "Благодарност",
    value: `${comms.thanksSent} / ${comms.thanksTotal}`,
    sub: followUpPhase === "sent" ? `изпратени · ${FOLLOW_UP_SEND_AT}` : `изпратени · планирано за ${FOLLOW_UP_SEND_AT}`,
    progress: comms.thanksTotal ? Math.round((comms.thanksSent / comms.thanksTotal) * 100) : 0,
    tone: "neutral" as Tone,
    failed: 0,
  },
];
}

export const systemFlow = [
  { label: "Tally", sub: "Регистрации" },
  { label: "Google Sheets", sub: "Оперативни данни" },
  { label: "Потвърждение", sub: "n8n" },
  { label: "Напомняне", sub: "n8n" },
  { label: "Matching", sub: activeMatchingProvider.name },
  { label: "Одобрение", sub: "Организатор" },
  { label: "Match имейл", sub: "Ръчно" },
  { label: "Последваща връзка", sub: "n8n" },
];

/* ------------------------------------------------------------------ */
/* Matching (display-only projection from the active provider)          */
/* ------------------------------------------------------------------ */

const TOP_N = currentEvent.topN;

export const matchingSummary = {
  provider: activeMatchingProvider.name,
  participantsInRun: eventStats.matchReady,
  proposedMatches: eventStats.matchReady * TOP_N,
  waiting: eventStats.matchReview,
  approved: 0,
};

export const matchingAudit = [
  { label: "Доставчик", value: activeMatchingProvider.name },
  { label: "Event ID", value: currentEvent.id },
    { label: "Входни данни", value: `Google Sheet · ${eventStats.registrations} реда` },
  { label: "Участници в run-а", value: String(eventStats.matchReady) },
  { label: "Формат на резултата", value: activeMatchingProvider.resultFormat },
];

export type Alignment = "Силно съвпадение" | "Добро припокриване" | "Съвместимо" | "Добро съвпадение" | "Частично съвпадение";

export interface Dimension {
  key: string;
  label: string;
  level: number; // 0–1, for the indicator only
  summary: Alignment;
}

export interface PairScores {
  mutual: number;
  coverage: number;
  aToB: number;
  bToA: number;
}

/** What the active provider returned for one ranked match. Optional fields exist only if the provider supplies them. */
export interface PairResult {
  rank: number;
  partnerId: string;
  scores?: PairScores | undefined;
  dimensions?: Dimension[] | undefined;
}

export const rankLabel = (rank: number) =>
  ({ 1: "Най-добър match", 2: "Втори match", 3: "Трети match" })[rank] ?? `Match #${rank}`;

const dimensionLabels = [
  { key: "intentions", label: "Намерения за връзка" },
  { key: "values", label: "Ценности" },
  { key: "family", label: "Семейство и бъдеще" },
  { key: "qualities", label: "Желани качества" },
  { key: "lifestyle", label: "Начин на живот" },
];

function summaryFor(level: number): Alignment {
  if (level >= 0.85) return "Силно съвпадение";
  if (level >= 0.78) return "Добро съвпадение";
  if (level >= 0.72) return "Добро припокриване";
  if (level >= 0.65) return "Съвместимо";
  return "Частично съвпадение";
}

function dims(levels: number[]): Dimension[] {
  return dimensionLabels.map((d, i) => ({ ...d, level: levels[i] ?? 0, summary: summaryFor(levels[i] ?? 0) }));
}

type FullPair = Required<Pick<PairResult, "rank" | "partnerId">> & { scores: PairScores; dimensions: Dimension[] };

/*
 * Fixture shaped like the future engine's output. Under Claude Workflow only the
 * ranking is passed through — scores and dimensions are stripped by getTopMatches.
 */
const featured: Record<string, FullPair[]> = {
  P017: [
    { rank: 1, partnerId: "P064", scores: { mutual: 82, coverage: 85, aToB: 84, bToA: 80 }, dimensions: dims([0.9, 0.76, 0.68, 0.8, 0.79]) },
    { rank: 2, partnerId: "P071", scores: { mutual: 79, coverage: 88, aToB: 81, bToA: 77 }, dimensions: dims([0.84, 0.8, 0.7, 0.74, 0.72]) },
    { rank: 3, partnerId: "P093", scores: { mutual: 76, coverage: 82, aToB: 75, bToA: 77 }, dimensions: dims([0.78, 0.73, 0.82, 0.69, 0.7]) },
  ],
};

/**
 * Stable placeholder ranking for every other participant so the Results screen
 * is browsable. These are fixtures, not computed matches.
 */
function fixtureMatches(p: Participant): FullPair[] {
  const n = parseInt(p.id.slice(1), 10);
  const pool = participants.filter((x) => x.gender !== p.gender && x.matching === "ready");
  return Array.from({ length: TOP_N }, (_, r) => {
    const partner = pool[(n * 7 + r * 11) % pool.length]!;
    const mutual = 84 - r * 3 - (n % 5);
    const offset = (n % 3) + 1;
    const l = (k: number) => Math.min(0.95, Math.max(0.55, (mutual + ((n + k * 13 + r) % 11) - 5) / 100));
    return {
      rank: r + 1,
      partnerId: partner.id,
      scores: { mutual, coverage: 80 + ((n + r) % 10), aToB: mutual + offset, bToA: mutual - offset },
      dimensions: dims([l(1), l(2), l(3), l(4), l(5)]),
    };
  });
}

/** Ranked matches as the given provider returns them; only participants in the run have results. */
export function getTopMatches(participantId: string, provider: MatchingProvider = activeMatchingProvider): PairResult[] {
  const p = getParticipant(participantId);
  if (!p || p.matching !== "ready") return [];
  const full = featured[participantId] ?? fixtureMatches(p);
  return full.map((m) => ({
    rank: m.rank,
    partnerId: m.partnerId,
    scores: provider.capabilities.scores ? m.scores : undefined,
    dimensions: provider.capabilities.dimensions ? m.dimensions : undefined,
  }));
}

/* ------------------------------------------------------------------ */
/* Activity (current event, newest first)                               */
/* ------------------------------------------------------------------ */

export interface ActivityEntry {
  time: string;
  text: string;
  meta: string;
  tone: Tone;
}

function buildActivity(reminderPhase: CommPhase, comms: Comms): ActivityEntry[] {
  return [
  { time: "09:15", text: "Google Sheet е синхронизиран", meta: `${eventStats.registrations} реда · без промени`, tone: "neutral" as Tone },
  reminderPhase === "sent"
    ? { time: REMINDER_SEND_AT.split(" · ")[0]!, text: "Напомнянията са изпратени", meta: `${comms.reminderSent} участници · ${REMINDER_SEND_AT} · n8n`, tone: "success" as Tone }
    : { time: "12:00", text: "Напомнянията са планирани", meta: `${comms.reminderScheduled} участници · изпращане ${REMINDER_SEND_AT} · n8n`, tone: "gold" as Tone },
  { time: "31.10", text: `${eventStats.matchReady} профила са готови за matching`, meta: `${activeMatchingProvider.name} · още не е стартиран`, tone: "wine" as Tone },
  { time: "31.10", text: `${eventStats.needsReview} регистрации са маркирани за преглед`, meta: "Валидиране", tone: "warning" as Tone },
  { time: lastRegistered.registeredAt.split(" · ")[0]!, text: "Последна регистрация — местата са запълнени", meta: `${lastRegistered.id} · ${eventStats.women} жени / ${eventStats.men} мъже`, tone: "success" as Tone },
];
}

/* ------------------------------------------------------------------ */
/* Date-aware snapshot — one derivation for Dashboard, Automations,     */
/* the event timeline, activity and notifications.                      */
/* ------------------------------------------------------------------ */

function buildTimeline(now: string) {
  const reminderPhase = deriveCommPhase(REMINDER_AT, now);
  const followUpPhase = deriveCommPhase(FOLLOW_UP_AT, now);
  const comms = buildComms(reminderPhase, followUpPhase);
  return {
    now,
    today: todayOf(now),
    reminderPhase,
    followUpPhase,
    comms,
    scheduledComms: buildScheduledComms(reminderPhase, followUpPhase, comms),
    currentWorkflow: buildCurrentWorkflow(reminderPhase, followUpPhase, comms),
    automations: buildAutomations(reminderPhase, followUpPhase, comms),
    communicationStatus: buildCommunicationStatus(reminderPhase, followUpPhase, comms),
    activity: buildActivity(reminderPhase, comms),
  };
}
export type Timeline = ReturnType<typeof buildTimeline>;

let cached: Timeline | null = null;
/** Statuses at `now` (default: the real current time; tests pass a fixed value). */
export function getTimeline(now: string = currentNow()): Timeline {
  if (cached?.now !== now) cached = buildTimeline(now);
  return cached;
}
