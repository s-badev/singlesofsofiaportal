import "@testing-library/jest-dom/vitest";

import { setNowOverride } from "@/lib/clock";

// Any helper called without an explicit `now` sees this fixed time, never the machine date.
setNowOverride("2026-11-04T15:30");

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
