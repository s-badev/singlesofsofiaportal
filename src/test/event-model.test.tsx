import { describe, expect, it } from "vitest";

import { currentEvent, eventStats, eventTypeLabel, events, questionnaireLabel } from "@/lib/mock-data";

describe("event type and questionnaire requirement", () => {
  it("marks The Taste of Connection 2 as a matching event with a required questionnaire", () => {
    expect(currentEvent.eventType).toBe("matching");
    expect(eventTypeLabel[currentEvent.eventType]).toBe("Matching event");
    expect(questionnaireLabel(currentEvent)).toBe("Задължителен");
  });

  it("shows non-matching events as 'Без matching' with no questionnaire required", () => {
    const halloween = events.find((e) => e.name.startsWith("The Love Spell"))!;
    expect(eventTypeLabel[halloween.eventType]).toBe("Без matching");
    expect(questionnaireLabel(halloween)).toBe("Не се изисква");
  });

  it("does not invent the questionnaire requirement for past matching events", () => {
    const bwm = events.find((e) => e.name === "Before We Met")!;
    expect(questionnaireLabel(bwm)).toBe("—");
  });
});

describe("registration ≠ confirmed ≠ valid questionnaire ≠ ready for matching", () => {
  it("keeps 100 registered, 96 valid, 96 confirmed, 92 ready", () => {
    expect(eventStats.registrations).toBe(100);
    expect(eventStats.validQuestionnaires).toBe(96);
    expect(eventStats.confirmed).toBe(96);
    expect(eventStats.matchReady).toBe(92);
  });

  it("keeps 48 of 50 women and 48 of 50 men confirmed against a limit of 50", () => {
    expect([currentEvent.women, eventStats.confirmedWomen, currentEvent.womenCapacity]).toEqual([50, 48, 50]);
    expect([currentEvent.men, eventStats.confirmedMen, currentEvent.menCapacity]).toEqual([50, 48, 50]);
  });
});
