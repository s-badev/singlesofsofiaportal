import { describe, expect, it } from "vitest";

import { currentEvent, deriveEventStatus, events, getTimeline, getWorkflow, matchingLabel, readinessStages, workflowTitles } from "@/lib/mock-data";

// Fixed test clock — never the machine date.
const TEST_NOW = "2026-11-04T15:30";

const at = (date: string, registrationDeadline: string | null = null, registrationOpensAt: string | null = null) => ({
  date,
  registrationDeadline,
  registrationOpensAt,
});

describe("date-aware event status", () => {
  it("shows The Taste of Connection 2 (05.11.2026) as upcoming", () => {
    expect(currentEvent.name).toBe("The Taste of Connection 2");
    expect(currentEvent.date).toBe("2026-11-05");
    expect(deriveEventStatus(currentEvent, "2026-11-04")).toBe("upcoming");
  });

  it("has the confirmed time and venue for The Taste of Connection 2", () => {
    expect(currentEvent.time).toBe("19:30");
    expect(currentEvent.venue).toBe("Osteria Tartufo - Budapest");
    expect(currentEvent.city).toBe("София");
  });

  it("marks a past event within 30 days as completed", () => {
    expect(deriveEventStatus(at("2026-10-29"), "2026-11-01")).toBe("completed");
  });

  it("archives a past event older than 30 days", () => {
    expect(deriveEventStatus(at("2026-08-28"), "2026-11-01")).toBe("archived");
  });

  it("is registration open while the deadline has not passed", () => {
    expect(deriveEventStatus(at("2026-11-20", "2026-11-15"), "2026-11-01")).toBe("registration_open");
  });

  it("is registration closed after the deadline but before the event", () => {
    expect(deriveEventStatus(at("2026-11-20", "2026-11-15"), "2026-11-17")).toBe("registration_closed");
  });

  it("lists only the eight real Singles of Sofia events", () => {
    expect(events.map((e) => e.name)).toEqual([
      "The Taste of Connection 2",
      "The Love Spell – Halloween Edition",
      "The Taste of Connection",
      "Before We Met",
      "Fall in Love",
      "Autumn Crush",
      "Last Rooftop Date Night of the Summer",
      "Meet me on the Rooftop – Part 3 – Singles of Sofia Birthday",
    ]);
  });
});

describe("timeline depends on matchingEnabled", () => {
  it("uses Matching and Match emails when matching is enabled", () => {
    expect(workflowTitles(true)).toEqual([
      "Регистрация", "Валидиране", "Напомняне", "Matching", "Match имейли", "Последваща връзка",
    ]);
  });

  it("uses Event instead of matching steps when matching is disabled", () => {
    const halloween = events.find((e) => e.name.startsWith("The Love Spell"))!;
    expect(getWorkflow(halloween, TEST_NOW).map((s) => s.title)).toEqual([
      "Регистрация", "Валидиране", "Напомняне", "Събитие", "Последваща връзка",
    ]);
  });
});

describe("current event matching has not run yet", () => {
  it("is labelled ready to start, with 92 ready and no completed run in activity", () => {
    expect(matchingLabel[currentEvent.matching].label).toBe("Готово за стартиране");
    expect(readinessStages.find((s) => s.label === "Matching")?.note).toBe("92 готови");
    expect(readinessStages.find((s) => s.label === "Валидиране")?.note).toBe("4 за преглед");
    expect(getTimeline(TEST_NOW).activity.some((a) => a.text.includes("завърши"))).toBe(false);
  });
});

describe("statuses follow the clock for The Taste of Connection 2 (05.11.2026 · 19:30)", () => {
  const at = (now: string) => {
    const t = getTimeline(now);
    return {
      event: deriveEventStatus(currentEvent, t.today),
      reminder: t.scheduledComms.reminder.label,
      followUp: t.scheduledComms.followUp.label,
    };
  };

  it("before the event: Предстоящо, reminder Изпратено, follow-up Планирано", () => {
    expect(at("2026-11-04T15:30")).toEqual({ event: "upcoming", reminder: "Изпратено", followUp: "Планирано" });
  });

  it("before the reminder slot (02.11 · 10:00) the reminder is still Планирано", () => {
    expect(at("2026-11-02T09:59").reminder).toBe("Планирано");
  });

  it("after the event but before follow-up: Завършено, follow-up Планирано", () => {
    expect(at("2026-11-06T09:00")).toMatchObject({ event: "completed", followUp: "Планирано" });
  });

  it("after the follow-up slot (06.11 · 11:00): follow-up Изпратено", () => {
    expect(at("2026-11-06T11:00").followUp).toBe("Изпратено");
  });

  it("timeline and automation cards agree with the same clock", () => {
    const t = getTimeline("2026-11-06T12:00");
    expect(getWorkflow(currentEvent, t.now).find((s) => s.title === "Последваща връзка")?.status).toBe("Изпратено");
    expect(t.automations.find((a) => a.key === "thanks")?.status).toBe("Изпратено");
  });
});
