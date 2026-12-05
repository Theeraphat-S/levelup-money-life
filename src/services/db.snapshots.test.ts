import { beforeEach, describe, expect, it, vi } from "vitest";

const database = vi.hoisted(() => ({
  execute: vi.fn().mockResolvedValue({}),
  select: vi.fn(),
  load: vi.fn(),
  desktop: false,
}));
vi.mock("@tauri-apps/plugin-sql", () => ({ default: { load: database.load } }));
vi.mock("./desktop", () => ({ isDesktopApp: () => database.desktop }));

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  database.execute.mockResolvedValue({});
  database.desktop = false;
  localStorage.clear();
});

async function loadDb() {
  database.load.mockResolvedValueOnce({ execute: database.execute, select: database.select });
  const db = await import("./db");
  await db.getDb();
  database.execute.mockClear();
  return db;
}

describe("snapshot saves", () => {
  it("never deletes savings goals before the new list is written", async () => {
    const { saveAllSavingsGoals, INITIAL_SAVINGS_GOALS } = await loadDb();
    database.execute.mockRejectedValueOnce(new Error("NOT NULL constraint failed"));
    await expect(saveAllSavingsGoals(INITIAL_SAVINGS_GOALS)).rejects.toThrow("NOT NULL");
    expect(database.execute).toHaveBeenCalledTimes(1);
    expect(database.execute.mock.calls[0][0]).toContain("INSERT OR REPLACE INTO savings_goals");
  });

  it("writes quests and allocations as one insert then a delete of missing ids", async () => {
    const { saveAllQuests, saveAllocations } = await loadDb();
    await saveAllQuests([{ id: "q1", title: "Log", date: "2026-12-05", xp: 10, done: true }]);
    await saveAllocations([{ id: "needs", label: "Needs", percent: 50, color: "#000" }]);
    const sql = database.execute.mock.calls.map((call) => call[0] as string);
    expect(sql[0]).toContain("INSERT OR REPLACE INTO quests");
    expect(sql[1]).toContain("DELETE FROM quests WHERE id NOT IN");
    expect(sql[2]).toContain("INSERT OR REPLACE INTO allocations");
    expect(sql[3]).toContain("DELETE FROM allocations WHERE id NOT IN");
  });
});

describe("savings goal seeding", () => {
  it("keeps an empty list once the user has deleted every goal", async () => {
    database.select.mockImplementation(async (sql: string) => {
      if (sql.includes("FROM settings")) return [{ value: "true" }];
      return [];
    });
    const { getSavingsGoals } = await loadDb();
    expect(await getSavingsGoals()).toEqual([]);
    expect(database.execute).not.toHaveBeenCalledWith(expect.stringContaining("INSERT OR REPLACE INTO savings_goals"), expect.anything());
  });

  it("does not seed sample goals for a user who already has transactions", async () => {
    database.select.mockImplementation(async (sql: string) => {
      if (sql.includes("COUNT(*)")) return [{ count: 3 }];
      return [];
    });
    const { getSavingsGoals } = await loadDb();
    expect(await getSavingsGoals()).toEqual([]);
  });
});

describe("desktop read failures", () => {
  it("throws instead of showing LocalStorage as if the table were empty", async () => {
    database.desktop = true;
    const { getTransactions } = await loadDb();
    database.select.mockRejectedValueOnce(new Error("database is locked"));
    await expect(getTransactions()).rejects.toThrow("database is locked");
  });
});
