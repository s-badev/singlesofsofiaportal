import { describe, expect, it } from "vitest";

import { eventStats, getTopMatches } from "@/lib/mock-data";

describe("Current event participant fixtures", () => {
  it("has 100 registrations, 96 valid and 4 needing review", () => {
    expect(eventStats.registrations).toBe(100);
    expect(eventStats.valid).toBe(96);
    expect(eventStats.needsReview).toBe(4);
  });

  it("keeps the group balanced at 50 women and 50 men", () => {
    expect(eventStats.women).toBe(50);
    expect(eventStats.men).toBe(50);
  });

  it("has 92 match-ready participants and 4 requiring review", () => {
    expect(eventStats.matchReady).toBe(92);
    expect(eventStats.matchReview).toBe(4);
  });

  it("has sent no match emails (sending is manual only)", () => {
    expect(eventStats.matchEmailsSent).toBe(0);
  });

  it("shows Anna Petrova's top match as Ivan Ivanov at 82%", () => {
    const [first] = getTopMatches("P017");
    expect(first!.partnerId).toBe("P064");
    expect(first!.mutual).toBe(82);
  });
});

describe("event readiness", () => {
  it("has 92 ready for matching and 4 valid profiles missing required information", () => {
    expect(eventStats.matchReady).toBe(92);
    expect(eventStats.missingRequired).toBe(4);
  });
});
