import { describe, expect, it } from "vitest";

import {
  FOLLOW_UP_AT,
  REMINDER_AT,
  deriveCommPhase,
  getTimeline,
  activeMatchingProvider,
  eventStats,
  getMatchingProvider,
  getParticipant,
  getTopMatches,
  integrations,
} from "@/lib/mock-data";

// Fixed test clock — never the machine date.
const TEST_NOW = "2026-11-04T15:30";
const { comms, scheduledComms, automations, communicationStatus } = getTimeline(TEST_NOW);

describe("Current event participant fixtures", () => {
  it("has 100 registrations, 96 valid and 4 needing review", () => {
    expect(eventStats.registrations).toBe(100);
    expect(eventStats.valid).toBe(96);
    expect(eventStats.needsReview).toBe(4);
  });

  it("has 50 women and 50 men registered, 48 of each confirmed", () => {
    expect(eventStats.women).toBe(50);
    expect(eventStats.men).toBe(50);
    expect(eventStats.confirmedWomen).toBe(48);
    expect(eventStats.confirmedMen).toBe(48);
  });

  it("has 92 match-ready participants and 4 requiring review", () => {
    expect(eventStats.matchReady).toBe(92);
    expect(eventStats.matchReview).toBe(4);
  });

  it("has sent no match emails (sending is manual only)", () => {
    expect(eventStats.matchEmailsSent).toBe(0);
    expect(comms.matchEmailSent).toBe(0);
  });

  it("uses Bulgarian names for the brief's example participants", () => {
    expect(getParticipant("P017")!.name).toBe("Анна Петрова");
    expect(getParticipant("P064")!.name).toBe("Иван Иванов");
    expect(getParticipant("P071")!.name).toBe("Георги Петров");
    expect(getParticipant("P093")!.name).toBe("Мартин Димитров");
  });
});

describe("event readiness", () => {
  it("has 92 ready for matching and 4 valid profiles missing required information", () => {
    expect(eventStats.matchReady).toBe(92);
    expect(eventStats.missingRequired).toBe(4);
  });
});

describe("communication counters agree everywhere", () => {
  it("shows the reminder (02.11 · 10:00) as sent to 96 people, because the test clock is past it", () => {
    expect(TEST_NOW > REMINDER_AT).toBe(true);
    expect(scheduledComms.reminder.label).toBe("Изпратено");
    expect(comms.reminderSent).toBe(96);
    expect(comms.reminderScheduled).toBe(0);
    expect(comms.reminderFailed).toBe(0);
  });

  it("shows the same reminder figures on the automation card and the communication status", () => {
    const card = automations.find((a) => a.key === "reminder")!;
    const status = communicationStatus.find((c) => c.key === "reminder")!;
    expect(card.status).toBe("Изпратено");
    expect(card.primary).toBe(comms.reminderSent);
    expect(status.value).toBe("96 / 96");
    expect(card.failed).toBe(status.failed);
  });

  it("keeps the follow-up (06.11 · 11:00) planned until its time", () => {
    expect(scheduledComms.followUp.label).toBe("Планирано");
    expect(deriveCommPhase(FOLLOW_UP_AT, "2026-11-06T11:00")).toBe("sent");
  });

  it("has 92 match emails ready and 4 held for review", () => {
    expect(comms.matchEmailReady).toBe(92);
    expect(comms.matchEmailHeld).toBe(4);
  });
});

describe("matching provider", () => {
  it("uses Claude Workflow as the current provider", () => {
    expect(activeMatchingProvider.name).toBe("Claude Workflow");
    expect(integrations.find((i) => i.name === "Singles of Sofia Matching Engine")!.state).toBe("future");
  });

  it("shows Anna Petrova's top match as Ivan Ivanov without invented scores under Claude", () => {
    const [first] = getTopMatches("P017");
    expect(first!.partnerId).toBe("P064");
    expect(first!.scores).toBeUndefined();
    expect(first!.dimensions).toBeUndefined();
  });

  it("would show the 82% mutual score only with the future engine", () => {
    const [first] = getTopMatches("P017", getMatchingProvider("sos_engine"));
    expect(first!.scores!.mutual).toBe(82);
  });

  it("returns no results for a participant held out of the run", () => {
    expect(getTopMatches("P012")).toEqual([]);
  });
});
