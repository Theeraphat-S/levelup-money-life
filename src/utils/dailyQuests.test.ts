import { describe, it, expect } from "vitest";
import { rolloverDailyQuests } from "./dailyQuests";
import type { Quest } from "../types";

const q = (over: Partial<Quest>): Quest => ({ id: "q1", title: "t", date: "2026-11-13", xp: 15, done: true, ...over });

describe("rolloverDailyQuests", () => {
  it("un-ticks and re-dates daily quests from a previous day", () => {
    const out = rolloverDailyQuests([q({}), q({ id: "q2", category: "daily" })], "2026-11-14");
    expect(out.every((x) => !x.done && x.date === "2026-11-14")).toBe(true);
  });

  it("keeps today's progress", () => {
    const list = [q({ date: "2026-11-14" })];
    expect(rolloverDailyQuests(list, "2026-11-14")).toBe(list);
  });

  it("leaves habit and milestone quests alone", () => {
    const list = [q({ category: "habit" }), q({ id: "m", category: "milestone" })];
    expect(rolloverDailyQuests(list, "2026-11-14")).toBe(list);
  });
});
