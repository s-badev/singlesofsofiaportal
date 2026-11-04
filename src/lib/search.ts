import { events, type Participant, type PortalEvent } from "./mock-data";

export interface SearchResults {
  participants: Participant[];
  events: PortalEvent[];
}

const norm = (s: string) => s.toLowerCase().normalize("NFC");

/** Simple client-side filter across participant name / ID and event name. */
export function searchPortal(query: string, people: Participant[], limit = 6): SearchResults {
  const q = norm(query.trim());
  if (!q) return { participants: [], events: [] };
  return {
    participants: people.filter((p) => norm(p.name).includes(q) || norm(p.id).includes(q)).slice(0, limit),
    events: events.filter((e) => norm(e.name).includes(q)).slice(0, limit),
  };
}

/** One-line operational status for a participant, in the portal's vocabulary. */
export function participantHeadline(p: Participant): string {
  if (p.organizerStatus === "excluded") return "Изключен";
  if (p.organizerStatus === "withdrawn") return "Отказал участие";
  if (p.registration === "needs_review") return "Регистрация за преглед";
  if (p.matching === "waiting") return "Липсва информация за matching";
  if (p.matchEmail === "sent") return "Match имейл изпратен";
  if (p.matchEmail === "approved") return "Одобрен match";
  if (p.matchEmail === "waiting") return "Чака одобрение на match";
  if (p.matching === "ready") return "Готов за matching";
  return p.attendance === "confirmed" ? "Потвърден" : "Регистриран";
}
