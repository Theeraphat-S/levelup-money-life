import { describe, it, expect } from "vitest";
import { SAMPLE_TRANSACTIONS, SAMPLE_ALLOCATIONS, SAMPLE_QUESTS } from "../constants/sampleData";
import { parseBackupJSON, parseCSV } from "./exportImport";

describe("Sample Data & Defaults Integrity", () => {
  it("should have valid sample transactions", () => {
    expect(SAMPLE_TRANSACTIONS.length).toBeGreaterThan(0);
    SAMPLE_TRANSACTIONS.forEach((tx) => {
      expect(tx.id).toBeDefined();
      expect(tx.name).toBeTruthy();
      expect(typeof tx.amount).toBe("number");
      expect(tx.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(typeof tx.cleared).toBe("boolean");
    });
  });

  it("should have balanced sample allocations", () => {
    const totalPercent = SAMPLE_ALLOCATIONS.reduce((sum, a) => sum + a.percent, 0);
    expect(totalPercent).toBe(100);
  });

  it("should have valid sample quests with positive XP", () => {
    expect(SAMPLE_QUESTS.length).toBeGreaterThan(0);
    SAMPLE_QUESTS.forEach((q) => {
      expect(q.id).toBeDefined();
      expect(q.title).toBeTruthy();
      expect(q.xp).toBeGreaterThan(0);
      expect(typeof q.done).toBe("boolean");
    });
  });
});

describe("backup compatibility", () => {
  it("loads recurring bills from new backups and accepts older backups without them", () => {
    expect(parseBackupJSON('{"transactions":[],"recurringBills":[]}').recurringBills).toEqual([]);
    expect(parseBackupJSON('{"transactions":[]}').recurringBills).toBeUndefined();
  });
});

describe("custom categories in backups and CSV", () => {
  it("carries categories in new backups and leaves them out of old ones", () => {
    const categories = [{ id: "cat-pets", name: "Pets", icon: "PawPrint", color: "#A055A8", bucket: "Needs", builtIn: false, hidden: false }];
    expect(parseBackupJSON(JSON.stringify({ transactions: [], categories })).categories).toEqual(categories);
    expect(parseBackupJSON('{"transactions":[]}').categories).toBeUndefined();
  });

  it("keeps custom category ids from CSV but maps unknown names to Food", () => {
    const csv = [
      "ID,Name,Amount,Date,Category,Cleared,Notes,Account",
      "11111111-aaaa-bbbb-cccc-000000000001,Cat food,-120,2026-10-05,cat-pets,true,,",
      "11111111-aaaa-bbbb-cccc-000000000002,Thing,-50,2026-10-05,Whatever,true,,",
    ].join("\n");
    expect(parseCSV(csv).map((t) => t.category)).toEqual(["cat-pets", "Food"]);
  });
});

describe("CSV import edge cases", () => {
  it("reads the basic format by position even when a name has a dash", () => {
    const csv = "Name,Amount,Date,Category\n7-Eleven Silom,-120,2026-12-05,Food";
    expect(parseCSV(csv)).toMatchObject([{ name: "7-Eleven Silom", amount: -120, date: "2026-12-05", category: "Food" }]);
  });

  it("reads quoted notes with line breaks and a leading BOM, as our export writes them", () => {
    const csv = '﻿ID,Name,Amount,Date,Category,Cleared,Notes,Account\r\nabc,"Rent, Dec",-12500,2026-12-01,Home,true,"line 1\r\nline 2",kb';
    expect(parseCSV(csv)).toEqual([
      { id: "abc", name: "Rent, Dec", amount: -12500, date: "2026-12-01", category: "Home", cleared: true, notes: "line 1\r\nline 2", accountId: "kb" },
    ]);
  });

  it("skips rows with a date not in YYYY-MM-DD or an unreadable amount", () => {
    const csv = "Name,Amount,Date\nA,-1,05/12/2026\nB,abc,2026-12-05\nC,\"1,250\",2026-12-05";
    expect(parseCSV(csv).map((t) => [t.name, t.amount])).toEqual([["C", 1250]]);
  });
});

describe("backup validation", () => {
  it("rejects a backup with a broken row before anything is restored", () => {
    const tx = { id: "a", name: "A", amount: "abc", date: "2026-12-05", category: "Food", cleared: true };
    expect(() => parseBackupJSON(JSON.stringify({ transactions: [tx] }))).toThrow("Invalid transactions");
    expect(() => parseBackupJSON(JSON.stringify({ transactions: [], savingsGoals: [{ id: "g" }] }))).toThrow("Invalid savingsGoals");
    expect(() => parseBackupJSON(JSON.stringify({ transactions: [], recurringBills: [{ id: "x", amount: 100 }] }))).toThrow("Invalid recurringBills");
  });
});
