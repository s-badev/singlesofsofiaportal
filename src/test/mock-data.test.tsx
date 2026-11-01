import { describe, expect, it } from "vitest";

import {
  activeMatchingProvider,
  automations,
  communicationStatus,
  comms,
  eventStats,
  getMatchingProvider,
  getParticipant,
  getTopMatches,
  integrations,
} from "@/lib/mock-data";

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
  it("has the reminder planned for 96 people, none sent or failed before 02.11", () => {
    expect(comms.reminderScheduled).toBe(96);
    expect(comms.reminderSent).toBe(0);
    expect(comms.reminderFailed).toBe(0);
  });

  it("shows the same reminder figures on the automation card and the communication status", () => {
    const card = automations.find((a) => a.key === "reminder")!;
    const status = communicationStatus.find((c) => c.key === "reminder")!;
    expect(card.primary).toBe(comms.reminderScheduled);
    expect(card.failed).toBe(status.failed);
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
