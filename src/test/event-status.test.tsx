import { describe, expect, it } from "vitest";

import { activity, currentEvent, deriveEventStatus, events, getWorkflow, matchingLabel, readinessStages, workflowTitles } from "@/lib/mock-data";

const at = (date: string, registrationDeadline: string | null = null, registrationOpensAt: string | null = null) => ({
  date,
  registrationDeadline,
  registrationOpensAt,
});

describe("date-aware event status", () => {
  it("shows The Taste of Connection 2 (05.11.2026) as upcoming", () => {
    expect(currentEvent.name).toBe("The Taste of Connection 2");
    expect(currentEvent.date).toBe("2026-11-05");
    expect(deriveEventStatus(currentEvent)).toBe("upcoming");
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
    expect(getWorkflow(halloween).map((s) => s.title)).toEqual([
      "Регистрация", "Валидиране", "Напомняне", "Събитие", "Последваща връзка",
    ]);
  });
});

describe("current event matching has not run yet", () => {
  it("is labelled ready to start, with 92 ready and no completed run in activity", () => {
    expect(matchingLabel[currentEvent.matching].label).toBe("Готово за стартиране");
    expect(readinessStages.find((s) => s.label === "Matching")?.note).toBe("92 готови");
    expect(readinessStages.find((s) => s.label === "Валидиране")?.note).toBe("4 за преглед");
    expect(activity.some((a) => a.text.includes("завърши"))).toBe(false);
  });
});
