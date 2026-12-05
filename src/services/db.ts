import { normalizeIconKey } from "../utils/iconKeys";
import Database from "@tauri-apps/plugin-sql";
import type { Allocation, Quest, SavingsGoal, TaxProfile, Transaction } from "../types";
import { getDefaultTaxProfile } from "./taxCalculator";
import { isDesktopApp } from "./desktop";

let dbPromise: Promise<Database | null> | null = null;

// One shared connection; concurrent first callers wait on the same load.
export function getDb(): Promise<Database | null> {
  dbPromise ??= Database.load("sqlite:levelup_money.db")
    .then(async (db) => {
      await initTables(db);
      return db;
    })
    .catch((err) => {
      // Outside Tauri (browser preview, tests) there is no native SQLite: LocalStorage for good.
      if (!isDesktopApp()) {
        console.warn("Tauri SQLite plugin unavailable, falling back to LocalStorage:", err);
        return null;
      }
      // In the app a failure may be transient (file locked): retry next call, never write elsewhere.
      dbPromise = null;
      throw err;
    });
  return dbPromise;
}

// Reads fall back to LocalStorage only in the browser; in the app a failed read must not look like
// an empty table, or the next snapshot save would delete every stored row.
function readLocal<T>(key: string, fallback: T, err?: unknown): T {
  if (err !== undefined && isDesktopApp()) throw err;
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : fallback;
}

async function initTables(db: Database) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      category TEXT NOT NULL,
      cleared INTEGER NOT NULL,
      notes TEXT
    )
  `);

  // Attempt migration if notes column does not exist
  try {
    await db.execute(`ALTER TABLE transactions ADD COLUMN notes TEXT`);
  } catch {
    // Column already exists
  }

  // Accounts migration: legacy rows keep NULL and resolve to the default account on load
  try {
    await db.execute(`ALTER TABLE transactions ADD COLUMN account_id TEXT`);
  } catch {
    // Column already exists
  }
  try {
    await db.execute(`ALTER TABLE transactions ADD COLUMN counter_account_id TEXT`);
  } catch {
    // Column already exists
  }

  await db.execute(`
    CREATE TABLE IF NOT EXISTS allocations (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      percent REAL NOT NULL,
      color TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS quests (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      xp INTEGER NOT NULL,
      done INTEGER NOT NULL,
      category TEXT
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS savings_goals (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      target_amount REAL NOT NULL,
      current_amount REAL NOT NULL,
      target_date TEXT,
      icon TEXT NOT NULL,
      color TEXT,
      status TEXT NOT NULL,
      milestones_reached TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  try {
    await db.execute(`ALTER TABLE savings_goals ADD COLUMN account_id TEXT`);
  } catch {
    // Column already exists
  }

  await db.execute(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);
}

// --- Transactions CRUD ---
export async function getTransactions(): Promise<Transaction[]> {
  try {
    const db = await getDb();
    if (!db) return readLocal("levelup.transactions", []);

    const rows = await db.select<Array<{
      id: string;
      name: string;
      amount: number;
      date: string;
      category: string;
      cleared: number;
      notes?: string;
      account_id?: string | null;
      counter_account_id?: string | null;
    }>>("SELECT * FROM transactions ORDER BY date DESC");

    return rows.map(({ account_id, counter_account_id, ...r }) => ({
      ...r,
      category: r.category as Transaction["category"],
      cleared: Boolean(r.cleared),
      notes: r.notes || "",
      ...(account_id ? { accountId: account_id } : {}),
      ...(counter_account_id ? { counterAccountId: counter_account_id } : {}),
    }));
  } catch (err) {
    console.error("Failed to get transactions from db:", err);
    return readLocal("levelup.transactions", [], err);
  }
}

export async function saveTransaction(tx: Transaction): Promise<void> {
  try {
    const db = await getDb();
    if (db) {
      await db.execute(
        `INSERT INTO transactions (id, name, amount, date, category, cleared, notes, account_id, counter_account_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT(id) DO UPDATE SET
           name=excluded.name,
           amount=excluded.amount,
           date=excluded.date,
           category=excluded.category,
           cleared=excluded.cleared,
           notes=excluded.notes,
           account_id=excluded.account_id,
           counter_account_id=excluded.counter_account_id`,
        [tx.id, tx.name, tx.amount, tx.date, tx.category, tx.cleared ? 1 : 0, tx.notes || "", tx.accountId ?? null, tx.counterAccountId ?? null]
      );
    }
  } catch (err) {
    console.error("Failed to save transaction to db:", err);
  }
}

export async function deleteTransaction(id: string): Promise<void> {
  try {
    const db = await getDb();
    if (db) {
      await db.execute("DELETE FROM transactions WHERE id = $1", [id]);
    }
  } catch (err) {
    console.error("Failed to delete transaction from db:", err);
  }
}

export async function saveAllTransactions(txs: Transaction[]): Promise<void> {
  const db = await getDb();
  if (!db) {
    localStorage.setItem("levelup.transactions", JSON.stringify(txs));
    return;
  }
  if (txs.some(tx => !Number.isFinite(tx.amount))) throw new Error("Invalid transaction amount");
  const payload = JSON.stringify(txs);
  // Insert the complete snapshot before removing old rows. Each SQL statement
  // is atomic; failure leaves existing rows intact and can safely be retried.
  await db.execute(`INSERT OR REPLACE INTO transactions (id, name, amount, date, category, cleared, notes, account_id, counter_account_id)
    SELECT json_extract(value, '$.id'), json_extract(value, '$.name'),
      json_extract(value, '$.amount'), json_extract(value, '$.date'),
      json_extract(value, '$.category'), json_extract(value, '$.cleared'),
      COALESCE(json_extract(value, '$.notes'), ''), json_extract(value, '$.accountId'),
      json_extract(value, '$.counterAccountId') FROM json_each($1)`, [payload]);
  await db.execute("DELETE FROM transactions WHERE id NOT IN (SELECT json_extract(value, '$.id') FROM json_each($1))", [payload]);
}

// --- Allocations CRUD ---
export async function getAllocations(): Promise<Allocation[]> {
  try {
    const db = await getDb();
    if (!db) return readLocal("levelup.allocations", []);
    return await db.select<Allocation[]>("SELECT * FROM allocations");
  } catch (err) {
    console.error("Failed to get allocations:", err);
    return readLocal("levelup.allocations", [], err);
  }
}

// Writes the whole list in one INSERT, then removes rows no longer in it. Each statement is
// atomic, so a bad row fails the insert and the old rows stay; nothing is deleted first.
async function replaceTable(db: Database, table: string, columns: Record<string, string>, payload: string) {
  const names = Object.keys(columns);
  await db.execute(
    `INSERT OR REPLACE INTO ${table} (${names.join(", ")}) SELECT ${names.map((n) => columns[n]).join(", ")} FROM json_each($1)`,
    [payload]
  );
  await db.execute(`DELETE FROM ${table} WHERE id NOT IN (SELECT json_extract(value, '$.id') FROM json_each($1))`, [payload]);
}

const field = (path: string) => `json_extract(value, '$.${path}')`;

export async function saveAllocations(allocations: Allocation[]): Promise<void> {
  localStorage.setItem("levelup.allocations", JSON.stringify(allocations));
  const db = await getDb();
  if (!db) return;
  await replaceTable(db, "allocations", {
    id: field("id"), label: field("label"), percent: field("percent"), color: field("color"),
  }, JSON.stringify(allocations));
}

// --- Quests CRUD ---
export async function getQuests(): Promise<Quest[]> {
  try {
    const db = await getDb();
    if (!db) return readLocal("levelup.quests", []);
    const rows = await db.select<Array<{
      id: string;
      title: string;
      date: string;
      xp: number;
      done: number;
      category?: string;
    }>>("SELECT * FROM quests");

    return rows.map((q) => ({
      ...q,
      done: Boolean(q.done),
      category: (q.category as Quest["category"]) || "daily",
    }));
  } catch (err) {
    console.error("Failed to get quests:", err);
    return readLocal("levelup.quests", [], err);
  }
}

export async function saveQuest(quest: Quest): Promise<void> {
  try {
    const db = await getDb();
    if (db) {
      await db.execute(
        `INSERT INTO quests (id, title, date, xp, done, category)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT(id) DO UPDATE SET
           title=excluded.title,
           date=excluded.date,
           xp=excluded.xp,
           done=excluded.done,
           category=excluded.category`,
        [quest.id, quest.title, quest.date, quest.xp, quest.done ? 1 : 0, quest.category || "daily"]
      );
    }
  } catch (err) {
    console.error("Failed to save quest to db:", err);
  }
}

export async function saveAllQuests(quests: Quest[]): Promise<void> {
  localStorage.setItem("levelup.quests", JSON.stringify(quests));
  const db = await getDb();
  if (!db) return;
  await replaceTable(db, "quests", {
    id: field("id"), title: field("title"), date: field("date"), xp: field("xp"),
    done: `CASE WHEN ${field("done")} THEN 1 ELSE 0 END`, category: `COALESCE(${field("category")}, 'daily')`,
  }, JSON.stringify(quests));
}

// --- Settings CRUD ---
export async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  try {
    const db = await getDb();
    if (!db) return readLocal(`levelup.setting.${key}`, defaultValue);
    const rows = await db.select<Array<{ key: string; value: string }>>(
      "SELECT value FROM settings WHERE key = $1",
      [key]
    );

    if (rows.length === 0) return defaultValue;
    return JSON.parse(rows[0].value) as T;
  } catch (err) {
    return readLocal(`levelup.setting.${key}`, defaultValue, err);
  }
}

export async function saveSetting<T>(key: string, value: T): Promise<void> {
  localStorage.setItem(`levelup.setting.${key}`, JSON.stringify(value));
  try {
    const db = await getDb();
    if (db) {
      const valStr = JSON.stringify(value);
      await db.execute(
        `INSERT INTO settings (key, value)
         VALUES ($1, $2)
         ON CONFLICT(key) DO UPDATE SET value=excluded.value`,
        [key, valStr]
      );
    }
  } catch (err) {
    console.error(`Failed to save setting ${key}:`, err);
  }
}

// --- Tax Profile CRUD ---
export async function getTaxProfile(): Promise<TaxProfile> {
  return getSetting<TaxProfile>("tax_profile", getDefaultTaxProfile());
}

export async function saveTaxProfile(profile: TaxProfile): Promise<void> {
  return saveSetting<TaxProfile>("tax_profile", profile);
}

// --- Savings Goals CRUD ---
export const INITIAL_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: "goal-emergency-fund",
    title: "เงินสำรองฉุกเฉิน (Emergency Fund)",
    category: "emergency",
    targetAmount: 150000,
    currentAmount: 45000,
    targetDate: "2026-12-31",
    icon: "shield",
    color: "#4D8E75",
    status: "active",
    milestonesReached: [25],
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
  {
    id: "goal-vacation",
    title: "ทริปเที่ยวสิ้นปี (Vacation Trip)",
    category: "travel",
    targetAmount: 40000,
    currentAmount: 20000,
    targetDate: "2026-11-30",
    icon: "airplane",
    color: "#C99A4B",
    status: "active",
    milestonesReached: [25, 50],
    createdAt: "2026-02-01",
    updatedAt: "2026-02-01",
  },
];

export async function getSavingsGoals(): Promise<SavingsGoal[]> {
  try {
    const db = await getDb();
    if (!db) return readLocal("levelup.savings_goals", INITIAL_SAVINGS_GOALS);

    const rows = await db.select<Array<{
      id: string;
      title: string;
      category: string;
      target_amount: number;
      current_amount: number;
      target_date: string | null;
      icon: string;
      color: string | null;
      status: string;
      milestones_reached: string;
      created_at: string;
      updated_at: string;
      account_id?: string | null;
    }>>("SELECT * FROM savings_goals ORDER BY created_at ASC");

    if (rows.length === 0) {
      // Sample goals only on a fresh install; a user who deleted every goal keeps an empty list.
      if (await getSetting("savingsGoalsSeeded", false)) return [];
      await saveSetting("savingsGoalsSeeded", true);
      const [{ count }] = await db.select<Array<{ count: number }>>("SELECT COUNT(*) AS count FROM transactions");
      if (count > 0) return [];
      await saveAllSavingsGoals(INITIAL_SAVINGS_GOALS);
      return INITIAL_SAVINGS_GOALS;
    }

    // Goals saved before icon keys hold Phosphor names; convert them and write the key back once.
    for (const r of rows) {
      const key = normalizeIconKey(r.icon, "savings");
      if (key !== r.icon) await db.execute("UPDATE savings_goals SET icon = $1 WHERE id = $2", [key, r.id]);
    }

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category as SavingsGoal["category"],
      targetAmount: r.target_amount,
      currentAmount: r.current_amount,
      targetDate: r.target_date || undefined,
      icon: normalizeIconKey(r.icon, "savings"),
      color: r.color || undefined,
      status: (r.status as SavingsGoal["status"]) || "active",
      milestonesReached: r.milestones_reached ? JSON.parse(r.milestones_reached) : [],
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      ...(r.account_id ? { accountId: r.account_id } : {}),
    }));
  } catch (err) {
    console.error("Failed to get savings goals:", err);
    return readLocal("levelup.savings_goals", INITIAL_SAVINGS_GOALS, err);
  }
}

export async function saveSavingsGoal(goal: SavingsGoal): Promise<void> {
  try {
    const stored = localStorage.getItem("levelup.savings_goals");
    const list: SavingsGoal[] = stored ? JSON.parse(stored) : [...INITIAL_SAVINGS_GOALS];
    const idx = list.findIndex((g) => g.id === goal.id);
    if (idx >= 0) list[idx] = goal;
    else list.push(goal);
    localStorage.setItem("levelup.savings_goals", JSON.stringify(list));

    const db = await getDb();
    if (db) {
      await db.execute(
        `INSERT INTO savings_goals (id, title, category, target_amount, current_amount, target_date, icon, color, status, milestones_reached, created_at, updated_at, account_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         ON CONFLICT(id) DO UPDATE SET
           title=excluded.title,
           category=excluded.category,
           target_amount=excluded.target_amount,
           current_amount=excluded.current_amount,
           target_date=excluded.target_date,
           icon=excluded.icon,
           color=excluded.color,
           status=excluded.status,
           milestones_reached=excluded.milestones_reached,
           updated_at=excluded.updated_at,
           account_id=excluded.account_id`,
        [
          goal.id,
          goal.title,
          goal.category,
          goal.targetAmount,
          goal.currentAmount,
          goal.targetDate || null,
          goal.icon,
          goal.color || null,
          goal.status,
          JSON.stringify(goal.milestonesReached || []),
          goal.createdAt,
          goal.updatedAt,
          goal.accountId ?? null,
        ]
      );
    }
  } catch (err) {
    console.error("Failed to save savings goal to db:", err);
  }
}

export async function saveAllSavingsGoals(goals: SavingsGoal[]): Promise<void> {
  localStorage.setItem("levelup.savings_goals", JSON.stringify(goals));
  const db = await getDb();
  if (!db) return;
  await replaceTable(db, "savings_goals", {
    id: field("id"), title: field("title"), category: field("category"),
    target_amount: field("targetAmount"), current_amount: field("currentAmount"),
    target_date: field("targetDate"), icon: field("icon"), color: field("color"), status: field("status"),
    milestones_reached: `COALESCE(json(${field("milestonesReached")}), '[]')`,
    created_at: field("createdAt"), updated_at: field("updatedAt"), account_id: field("accountId"),
  }, JSON.stringify(goals));
}

export async function deleteSavingsGoal(id: string): Promise<void> {
  try {
    const stored = localStorage.getItem("levelup.savings_goals");
    if (stored) {
      const list: SavingsGoal[] = JSON.parse(stored);
      localStorage.setItem("levelup.savings_goals", JSON.stringify(list.filter((g) => g.id !== id)));
    }
    const db = await getDb();
    if (db) {
      await db.execute("DELETE FROM savings_goals WHERE id = $1", [id]);
    }
  } catch (err) {
    console.error("Failed to delete savings goal:", err);
  }
}


