import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { currentEvent, matchingLabel } from "@/lib/mock-data";
import { resetPrototypeState, startMatchingRun, useMatchingRun, useMatchingStatus } from "@/lib/prototype-state";

describe("current event matching run", () => {
  beforeEach(() => resetPrototypeState());
  it("is 'ready to start' until the organizer starts matching, then 'ready for review'", () => {
    const { result } = renderHook(() => ({ run: useMatchingRun(), status: useMatchingStatus(currentEvent) }));
    expect(result.current.run).toBeNull();
    expect(matchingLabel[result.current.status].label).toBe("Готово за стартиране");
    act(() => {
      startMatchingRun();
    });
    expect(result.current.run).not.toBeNull();
    expect(matchingLabel[result.current.status].label).toBe("Готово за преглед");
  });
});
