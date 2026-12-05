import { afterEach, describe, expect, it, vi } from "vitest";
import { getLocalTodayISO } from "./dates";

describe("getLocalTodayISO", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it("uses the local calendar day, not the UTC one", () => {
    vi.stubEnv("TZ", "Asia/Bangkok");
    // 01:30 on 14 Nov in Bangkok is still 13 Nov in UTC
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-13T18:30:00Z"));
    expect(getLocalTodayISO()).toBe("2026-11-14");
  });
});
