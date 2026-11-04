import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import {
  STORAGE_KEY,
  approveMatch,
  decideParticipant,
  deriveStats,
  getActionItems,
  getPrototypeState,
  resetPrototypeState,
  sendMatchEmails,
  startMatchingRun,
  usePortalStats,
} from "@/lib/prototype-state";
import { searchPortal } from "@/lib/search";

const stats = () => deriveStats(getPrototypeState());
const readyIds = () => stats().view.filter((p) => p.matching === "ready").map((p) => p.id);

beforeEach(() => resetPrototypeState());

describe("match approval", () => {
  it("starts with 92 in the run and 0 approved", () => {
    startMatchingRun();
    expect(stats().inRun).toBe(92);
    expect(stats().approved).toBe(0);
    expect(stats().waitingApproval).toBe(92);
  });

  it("counts approvals from shared state (12 approved → 80 waiting)", () => {
    startMatchingRun();
    readyIds().slice(0, 12).forEach((id, i) => approveMatch(id, readyIds()[(i + 50) % 92]!));
    expect(stats().approved).toBe(12);
    expect(stats().waitingApproval).toBe(80);
  });

  it("updates every reader at once", () => {
    const { result } = renderHook(() => usePortalStats());
    act(() => {
      startMatchingRun();
      approveMatch("P017", "P064");
    });
    expect(result.current.approved).toBe(1);
  });
});

describe("match email eligibility", () => {
  it("sends only to approved participants (32 sent, 60 still waiting)", () => {
    startMatchingRun();
    readyIds().slice(0, 32).forEach((id) => approveMatch(id, "P064"));
    const r = sendMatchEmails();
    expect(r.sent).toBe(32);
    expect(r.waiting).toBe(60);
    expect(stats().emailsSent).toBe(32);
    expect(stats().view.filter((p) => p.matchEmail === "waiting")).toHaveLength(60);
  });

  it("sends nothing when nobody is approved", () => {
    startMatchingRun();
    expect(sendMatchEmails().sent).toBe(0);
  });
});

describe("persistence and reset", () => {
  it("saves the run and approvals in localStorage and clears them on reset", () => {
    startMatchingRun();
    approveMatch("P017", "P064");
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);
    expect(saved.matchingRun).not.toBeNull();
    expect(saved.approvals).toEqual({ P017: "P064" });
    resetPrototypeState();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(stats().runStarted).toBe(false);
    expect(stats().approved).toBe(0);
  });
});

describe("action center", () => {
  it("lists 4 registrations for review until one is resolved", () => {
    const item = () => getActionItems(stats()).find((i) => i.key === "reg-review");
    expect(item()!.text).toBe("4 регистрации за преглед");
    decideParticipant("P034", "approved");
    expect(item()!.text).toBe("3 регистрации за преглед");
  });

  it("does not show approval alerts before matching runs", () => {
    expect(getActionItems(stats()).some((i) => i.key === "approval")).toBe(false);
  });

  it("removes an excluded participant from the run and its approval", () => {
    startMatchingRun();
    approveMatch("P017", "P064");
    decideParticipant("P017", "excluded");
    expect(stats().inRun).toBe(91);
    expect(stats().approved).toBe(0);
  });
});

describe("global search", () => {
  it("finds participants by name or ID and events by name", () => {
    const people = stats().view;
    expect(searchPortal("Анна", people).participants.map((p) => p.id)).toContain("P017");
    expect(searchPortal("p064", people).participants[0]!.id).toBe("P064");
    expect(searchPortal("taste", people).events.map((e) => e.name)).toEqual(["The Taste of Connection 2", "The Taste of Connection"]);
  });
});
