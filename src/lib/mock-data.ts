/**
 * MOCK DATA ONLY — fixtures for the visual prototype.
 * Nothing here talks to Tally, Google Sheets, n8n, Gmail or the matching engine.
 * Shapes mirror what those systems will later provide, so screens can be wired up
 * by swapping these exports for real queries.
 */
import heroRooftop from "@/assets/hero-rooftop.jpg";
import wineBar from "@/assets/event-wine-bar.jpg";
import pasta from "@/assets/event-pasta.jpg";
import terrace from "@/assets/event-terrace.jpg";
import retro from "@/assets/event-retro.jpg";
import cocktail from "@/assets/event-cocktail.jpg";

export type Tone = "success" | "warning" | "wine" | "gold" | "info" | "neutral" | "danger";

export type RegistrationStatus = "open" | "closed" | "upcoming";
export type MatchingStatus = "not_started" | "ready_for_review" | "approved" | "sent";
export type CommunicationStatus = "active" | "scheduled" | "completed" | "paused";

export interface PortalEvent {
  id: string;
  name: string;
  date: string; // ISO date
  dateLabel: string;
  time: string;
  venue: string;
  city: string;
  ageGroup: string;
  womenAge: string;
  menAge: string;
  registrations: number;
  women: number;
  men: number;
  registration: RegistrationStatus;
  matching: MatchingStatus;
  communication: CommunicationStatus;
  image: string;
  tallyForm: string;
  googleSheet: string;
  deadline: string;
  topN: number;
}

export const events: PortalEvent[] = [
  {
    id: "SOS-2026-10-BWM",
    name: "Before We Met",
    date: "2026-10-08",
    dateLabel: "08 октомври 2026",
    time: "19:30–23:30",
    venue: "Sky Lounge, бул. Витоша",
    city: "София",
    ageGroup: "28–40",
    womenAge: "27–38",
    menAge: "29–41",
    registrations: 100,
    women: 50,
    men: 50,
    registration: "open",
    matching: "ready_for_review",
    communication: "active",
    image: heroRooftop,
    tallyForm: "tally.so/r/sos-bwm-1026",
    googleSheet: "SOS · Before We Met · Участници",
    deadline: "04 октомври 2026, 23:59",
    topN: 3,
  },
  {
    id: "SOS-2026-11-CHN",
    name: "The Chemistry Night",
    date: "2026-11-14",
    dateLabel: "14 ноември 2026",
    time: "20:00–00:00",
    venue: "Bar Petit, ул. Шишман",
    city: "София",
    ageGroup: "30–45",
    womenAge: "29–42",
    menAge: "31–46",
    registrations: 42,
    women: 22,
    men: 20,
    registration: "open",
    matching: "not_started",
    communication: "active",
    image: cocktail,
    tallyForm: "tally.so/r/sos-chn-1126",
    googleSheet: "SOS · Chemistry Night · Участници",
    deadline: "10 ноември 2026, 23:59",
    topN: 3,
  },
  {
    id: "SOS-2026-12-RRC",
    name: "Retro Romance & Real Connections",
    date: "2026-12-05",
    dateLabel: "05 декември 2026",
    time: "19:30–23:30",
    venue: "Vinyl Club, ул. Оборище",
    city: "София",
    ageGroup: "26–38",
    womenAge: "25–36",
    menAge: "27–39",
    registrations: 0,
    women: 0,
    men: 0,
    registration: "upcoming",
    matching: "not_started",
    communication: "scheduled",
    image: retro,
    tallyForm: "tally.so/r/sos-rrc-1226",
    googleSheet: "SOS · Retro Romance · Участници",
    deadline: "01 декември 2026, 23:59",
    topN: 3,
  },
  {
    id: "SOS-2026-09-LWP",
    name: "Love, Wine & Pasta",
    date: "2026-09-12",
    dateLabel: "12 септември 2026",
    time: "19:00–23:00",
    venue: "Trattoria Mezza, Лозенец",
    city: "София",
    ageGroup: "30–42",
    womenAge: "29–40",
    menAge: "31–43",
    registrations: 64,
    women: 32,
    men: 32,
    registration: "closed",
    matching: "sent",
    communication: "completed",
    image: pasta,
    tallyForm: "tally.so/r/sos-lwp-0926",
    googleSheet: "SOS · Love Wine Pasta · Участници",
    deadline: "08 септември 2026, 23:59",
    topN: 3,
  },
  {
    id: "SOS-2026-07-SCC",
    name: "Summer Clues & Chemistry",
    date: "2026-07-18",
    dateLabel: "18 юли 2026",
    time: "19:30–23:30",
    venue: "Terrace 360, Изток",
    city: "София",
    ageGroup: "27–38",
    womenAge: "26–36",
    menAge: "28–39",
    registrations: 80,
    women: 40,
    men: 40,
    registration: "closed",
    matching: "sent",
    communication: "completed",
    image: terrace,
    tallyForm: "tally.so/r/sos-scc-0726",
    googleSheet: "SOS · Summer Clues · Участници",
    deadline: "14 юли 2026, 23:59",
    topN: 3,
  },
  {
    id: "SOS-2026-06-MRT",
    name: "Meet me on the Rooftop",
    date: "2026-06-20",
    dateLabel: "20 юни 2026",
    time: "20:00–00:00",
    venue: "Rooftop Bar 14, Център",
    city: "София",
    ageGroup: "28–40",
    womenAge: "27–38",
    menAge: "29–41",
    registrations: 90,
    women: 45,
    men: 45,
    registration: "closed",
    matching: "sent",
    communication: "completed",
    image: wineBar,
    tallyForm: "tally.so/r/sos-mrt-0626",
    googleSheet: "SOS · Rooftop · Участници",
    deadline: "16 юни 2026, 23:59",
    topN: 3,
  },
];

export const currentEvent = events[0]!;

export function getEvent(id: string) {
  return events.find((e) => e.id === id);
}

export const registrationLabel: Record<RegistrationStatus, { label: string; tone: Tone }> = {
  open: { label: "Регистрацията е отворена", tone: "success" },
  closed: { label: "Регистрацията е затворена", tone: "neutral" },
  upcoming: { label: "Предстои отваряне", tone: "gold" },
};
export const matchingLabel: Record<MatchingStatus, { label: string; tone: Tone }> = {
  not_started: { label: "Matching не е стартиран", tone: "neutral" },
  ready_for_review: { label: "Готово за преглед", tone: "wine" },
  approved: { label: "Одобрено", tone: "success" },
  sent: { label: "Резултатите са изпратени", tone: "success" },
};
export const communicationLabel: Record<CommunicationStatus, { label: string; tone: Tone }> = {
  active: { label: "Комуникацията е активна", tone: "success" },
  scheduled: { label: "Насрочена", tone: "gold" },
  completed: { label: "Завършена", tone: "neutral" },
  paused: { label: "На пауза", tone: "warning" },
};

/* ------------------------------------------------------------------ */
/* Participants                                                         */
/* ------------------------------------------------------------------ */

export type Gender = "F" | "M";
export type RegState = "valid" | "needs_review" | "withdrawn";

export interface Participant {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  registeredAt: string;
  registration: RegState;
  questionnaire: "complete" | "incomplete";
  confirmation: "sent" | "pending";
  reminder: "scheduled" | "delivered" | "none";
  matching: "ready" | "review" | "none";
  matchEmail: "sent" | "pending" | "none";
  issue?: string | undefined;
}

const womenNames = [
  "Мария Георгиева", "Елена Димитрова", "Виктория Стоянова", "Габриела Николова", "Десислава Иванова",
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

// Fixed English transliterations used in the brief's examples.
const nameOverrides: Record<string, string> = {
  P017: "Anna Petrova",
  P064: "Ivan Ivanov",
  P071: "Georgi Petrov",
  P093: "Martin Dimitrov",
};

const needsReview: Record<string, string> = {
  P034: "Липсваща или невалидна задължителна информация",
  P046: "Възрастта е извън диапазона за събитието",
  P078: "Дублирана регистрация (същият имейл)",
  P089: "Непълен въпросник — липсват 2 задължителни въпроса",
};

// Valid participants whose matching needs a manual look before emails go out.
const matchReview = new Set(["P012", "P039", "P058", "P097"]);

function pad(n: number) {
  return n.toString().padStart(3, "0");
}

function buildParticipants(): Participant[] {
  const list: Participant[] = [];
  let validIndex = 0;
  for (let i = 1; i <= 100; i++) {
    const id = `P${pad(i)}`;
    const gender: Gender = i <= 50 ? "F" : "M";
    const baseName = gender === "F" ? womenNames[i - 1]! : menNames[i - 51]!;
    const name = nameOverrides[id] ?? baseName;
    const age = gender === "F" ? 27 + ((i * 7) % 12) : 29 + ((i * 5) % 13);
    const day = 1 + ((i * 3) % 27);
    const hour = 9 + ((i * 5) % 13);
    const minute = (i * 17) % 60;
    const registeredAt = `${day.toString().padStart(2, "0")}.09 · ${hour}:${minute.toString().padStart(2, "0")}`;
    const issue = needsReview[id];
    const valid = !issue;
    if (valid) validIndex++;
    list.push({
      id,
      name,
      gender,
      age,
      registeredAt,
      registration: valid ? "valid" : "needs_review",
      questionnaire: id === "P089" || id === "P034" ? "incomplete" : "complete",
      confirmation: valid ? "sent" : "pending",
      reminder: valid ? (validIndex <= 80 ? "scheduled" : "none") : "none",
      matching: valid ? (matchReview.has(id) ? "review" : "ready") : "none",
      matchEmail: valid ? "pending" : "none",
      issue,
    });
  }
  return list;
}

export const participants: Participant[] = buildParticipants();

export function getParticipant(id: string) {
  return participants.find((p) => p.id === id);
}

export const eventStats = {
  registrations: participants.length,
  valid: participants.filter((p) => p.registration === "valid").length,
  needsReview: participants.filter((p) => p.registration === "needs_review").length,
  women: participants.filter((p) => p.gender === "F").length,
  men: participants.filter((p) => p.gender === "M").length,
  confirmationsSent: participants.filter((p) => p.confirmation === "sent").length,
  remindersScheduled: participants.filter((p) => p.reminder !== "none").length,
  matchEmailsSent: participants.filter((p) => p.matchEmail === "sent").length,
  matchReady: participants.filter((p) => p.matching === "ready").length,
  matchReview: participants.filter((p) => p.matching === "review").length,
};

/* ------------------------------------------------------------------ */
/* Workflow timeline                                                    */
/* ------------------------------------------------------------------ */

export type StepState = "done" | "scheduled" | "ready" | "manual" | "waiting";

export const workflow: { n: string; title: string; status: string; state: StepState; detail: string }[] = [
  { n: "01", title: "Регистрация", status: "Завършена", state: "done", detail: "100 регистрации чрез Tally" },
  { n: "02", title: "Валидиране", status: "Завършено", state: "done", detail: "96 валидни · 4 за преглед" },
  { n: "03", title: "Напомняне", status: "Насрочено", state: "scheduled", detail: "05.10 · 3 дни преди събитието" },
  { n: "04", title: "Matching", status: "Готово за преглед", state: "ready", detail: "2 218 оценени двойки" },
  { n: "05", title: "Match имейли", status: "Нужно е ръчно одобрение", state: "manual", detail: "Изпращат се само от организатор" },
  { n: "06", title: "Последваща връзка", status: "Насрочена", state: "scheduled", detail: "09.10 · благодарност и обратна връзка" },
];

/* ------------------------------------------------------------------ */
/* Automations                                                          */
/* ------------------------------------------------------------------ */

export interface Automation {
  key: string;
  title: string;
  description: string;
  status: string;
  tone: Tone;
  lastRun: string;
  nextRun: string;
  sent: number | null;
  failed: number | null;
  summary: string;
}

export const automations: Automation[] = [
  {
    key: "confirmation",
    title: "Потвърждение на регистрация",
    description: "Изпраща се веднага след валидна регистрация.",
    status: "Активна",
    tone: "success",
    lastRun: "Днес, 14:31",
    nextRun: "При нова регистрация",
    sent: 96,
    failed: 0,
    summary: "96 изпратени",
  },
  {
    key: "reminder",
    title: "Напомняне за събитието",
    description: "Насрочено — 3 дни преди събитието.",
    status: "Насрочена",
    tone: "gold",
    lastRun: "Днес, 12:00 (подготовка)",
    nextRun: "05 октомври, 10:00",
    sent: 80,
    failed: 0,
    summary: "80 насрочени",
  },
  {
    key: "match",
    title: "Match имейл",
    description: "Никога не се изпраща автоматично.",
    status: "Ръчно одобрение",
    tone: "wine",
    lastRun: "—",
    nextRun: "Очаква организатор",
    sent: 0,
    failed: null,
    summary: "Очаква одобрение",
  },
  {
    key: "thanks",
    title: "Благодарност и обратна връзка",
    description: "Насрочено — 1 ден след събитието.",
    status: "Насрочена",
    tone: "gold",
    lastRun: "—",
    nextRun: "09 октомври, 11:00",
    sent: null,
    failed: null,
    summary: "Насрочена",
  },
];

export const communicationStatus = [
  { key: "confirmation", label: "Потвърждение", value: "96 / 96", sub: "доставени", progress: 100, tone: "success" as Tone, failed: 0 },
  { key: "reminder", label: "Напомняне", value: "80 / 96", sub: "насрочени за доставка", progress: 83, tone: "gold" as Tone, failed: 2 },
  { key: "match", label: "Match имейл", value: "—", sub: "Очаква одобрение", progress: 0, tone: "wine" as Tone, failed: 0 },
  { key: "thanks", label: "Благодарност", value: "—", sub: "Насрочена за 09.10", progress: 0, tone: "neutral" as Tone, failed: 0 },
];

export const failedEmails = [
  { id: "P022", name: "Михаела Христова", flow: "Напомняне", reason: "Пощенската кутия е пълна", at: "Днес, 12:00" },
  { id: "P087", name: "Мирослав Доцев", flow: "Напомняне", reason: "Временна грешка при доставка", at: "Днес, 12:00" },
];

export const systemFlow = [
  { label: "Tally", sub: "Регистрации" },
  { label: "Google Sheets", sub: "Оперативни данни" },
  { label: "Потвърждение", sub: "n8n" },
  { label: "Напомняне", sub: "n8n" },
  { label: "Одобрение на matching", sub: "Организатор" },
  { label: "Match имейл", sub: "Ръчно" },
  { label: "Последваща връзка", sub: "n8n" },
];

/* ------------------------------------------------------------------ */
/* Matching (display-only projection from the external engine)          */
/* ------------------------------------------------------------------ */

export const matchingSummary = {
  validParticipants: 96,
  possiblePairs: 2500,
  eligiblePairs: 2218,
  scoredPairs: 2218,
  config: "real-v1",
  status: "Готово за преглед",
  lastRun: "07 октомври 2026, 22:14",
};

export const matchingAudit = [
  { label: "Версия на алгоритъма", value: "sos-match 1.4.2" },
  { label: "Версия на нормализацията", value: "norm-2026.09" },
  { label: "Config ID", value: "real-v1" },
  { label: "Input hash", value: "sha256:9f4c…e21a" },
  { label: "Run ID", value: "run_2026-10-07T22:14:08Z_7a3d" },
];

export type Alignment = "Силно съвпадение" | "Добро припокриване" | "Съвместимо" | "Добро съвпадение" | "Частично съвпадение";

export interface Dimension {
  key: string;
  label: string;
  level: number; // 0–1, for the indicator only
  summary: Alignment;
}

export interface PairResult {
  rank: number;
  partnerId: string;
  mutual: number;
  coverage: number;
  aToB: number;
  bToA: number;
  dimensions: Dimension[];
}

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

// Hand-authored projection for the featured participant from the brief.
const featured: Record<string, PairResult[]> = {
  P017: [
    { rank: 1, partnerId: "P064", mutual: 82, coverage: 85, aToB: 84, bToA: 80, dimensions: dims([0.9, 0.76, 0.68, 0.8, 0.79]) },
    { rank: 2, partnerId: "P071", mutual: 79, coverage: 88, aToB: 81, bToA: 77, dimensions: dims([0.84, 0.8, 0.7, 0.74, 0.72]) },
    { rank: 3, partnerId: "P093", mutual: 76, coverage: 82, aToB: 75, bToA: 77, dimensions: dims([0.78, 0.73, 0.82, 0.69, 0.7]) },
  ],
};

/**
 * Stable placeholder projection for every other participant so the Results
 * screen is browsable. These are fixtures, not computed matches — the real
 * ranking comes from the external deterministic engine.
 */
function fixtureMatches(p: Participant): PairResult[] {
  const n = parseInt(p.id.slice(1), 10);
  const pool = participants.filter((x) => x.gender !== p.gender && x.registration === "valid");
  return [0, 1, 2].map((r) => {
    const partner = pool[(n * 7 + r * 11) % pool.length]!;
    const mutual = 84 - r * 3 - (n % 5);
    const offset = (n % 3) + 1;
    const l = (k: number) => Math.min(0.95, Math.max(0.55, (mutual + ((n + k * 13 + r) % 11) - 5) / 100));
    return {
      rank: r + 1,
      partnerId: partner.id,
      mutual,
      coverage: 80 + ((n + r) % 10),
      aToB: mutual + offset,
      bToA: mutual - offset,
      dimensions: dims([l(1), l(2), l(3), l(4), l(5)]),
    };
  });
}

export function getTopMatches(participantId: string): PairResult[] {
  const p = getParticipant(participantId);
  if (!p || p.registration !== "valid") return [];
  return featured[participantId] ?? fixtureMatches(p);
}

/* ------------------------------------------------------------------ */
/* Activity                                                             */
/* ------------------------------------------------------------------ */

export const activity = [
  { time: "14:32", text: "Нов участник се регистрира", meta: "P100 · Tally", tone: "success" as Tone },
  { time: "14:31", text: "Изпратен имейл за потвърждение", meta: "P100 · n8n", tone: "neutral" as Tone },
  { time: "12:00", text: "Подготовката на напомнянията завърши", meta: "80 насрочени", tone: "gold" as Tone },
  { time: "Вчера", text: "Google Sheet е синхронизиран", meta: "100 реда", tone: "neutral" as Tone },
  { time: "Вчера", text: "4 регистрации са маркирани за преглед", meta: "Валидиране", tone: "warning" as Tone },
];
