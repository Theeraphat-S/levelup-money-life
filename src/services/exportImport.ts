import type { Account, Allocation, GamificationState, PresetItem, Quest, RecurringBill, SavingsGoal, TaxProfile, Transaction, TransactionCategory, Transfer } from "../types";
import { TRANSACTION_CATEGORIES } from "../types";
import type { CategoryDef } from "../utils/categories";
import { getLocalTodayISO } from "../utils/dates";

// Built-in ids, or custom ids created by the category manager ("cat-…")
function isKnownCategoryId(value: string): boolean {
  return (TRANSACTION_CATEGORIES as readonly string[]).includes(value) || /^cat-[\w-]+$/.test(value);
}

/**
 * Escapes a string field for CSV RFC 4180
 */
function escapeCSVField(str: string | number | boolean | undefined | null): string {
  if (str === undefined || str === null) return "";
  const val = String(str);
  if (val.includes(",") || val.includes('"') || val.includes("\n") || val.includes("\r")) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

/**
 * Exports transactions to a downloadable CSV file
 */
export function exportToCSV(transactions: Transaction[], filename?: string): void {
  const headers = ["ID", "Name", "Amount", "Date", "Category", "Cleared", "Notes", "Account"];
  const rows = transactions.map((t) => [
    escapeCSVField(t.id),
    escapeCSVField(t.name),
    escapeCSVField(t.amount),
    escapeCSVField(t.date),
    escapeCSVField(t.category),
    escapeCSVField(t.cleared ? "true" : "false"),
    escapeCSVField(t.notes || ""),
    escapeCSVField(t.accountId || ""),
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStr = getLocalTodayISO();
  link.setAttribute("href", url);
  link.setAttribute("download", filename || `levelup_transactions_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// RFC 4180 rows: quoted fields may hold commas, doubled quotes and line breaks.
function splitCSVRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field.trim()); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field.trim()); field = "";
      if (row.some(Boolean)) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

// Columns of the basic format when the header names none of ours: Name, Amount, Date, Category, Cleared, Notes
const BASIC_COLUMNS = ["name", "amount", "date", "category", "cleared", "notes"];

/**
 * Parses CSV text into transactions. Columns are found by the header row (our export's
 * "ID,Name,Amount,Date,Category,Cleared,Notes,Account"), else read in the basic order.
 * Rows with an unreadable amount or a date not in YYYY-MM-DD are skipped.
 */
export function parseCSV(csvText: string): Transaction[] {
  const [header, ...rows] = splitCSVRows(csvText.replace(/^﻿/, ""));
  if (!header) return [];
  const names = header.map((h) => h.toLowerCase());
  const columns = names.includes("amount") ? names : BASIC_COLUMNS;
  const today = getLocalTodayISO();

  const transactions: Transaction[] = [];
  for (const cols of rows) {
    const get = (name: string) => {
      const index = columns.indexOf(name);
      return index >= 0 ? cols[index] ?? "" : "";
    };
    const amount = parseFloat(get("amount").replace(/,/g, ""));
    const date = get("date") || today;
    if (!Number.isFinite(amount) || !ISO_DATE.test(date)) continue;
    const category = get("category");
    const cleared = get("cleared").toLowerCase();
    const accountId = get("account");
    transactions.push({
      id: get("id") || crypto.randomUUID(),
      name: get("name") || "Entry",
      amount,
      date,
      category: isKnownCategoryId(category) ? category : "Food",
      cleared: cleared === "true" || cleared === "1",
      notes: get("notes"),
      ...(accountId ? { accountId } : {}),
    });
  }
  return transactions;
}

export type BackupData = {
  version: string;
  exportedAt: string;
  transactions: Transaction[];
  allocations: Allocation[];
  quests: Quest[];
  income: number;
  gamification?: GamificationState;
  taxProfile?: TaxProfile;
  presets?: PresetItem[];
  savingsGoals?: SavingsGoal[];
  recurringBills?: RecurringBill[];
  accounts?: Account[]; // Added in 5.0.0; older backups restore into the default account
  transfers?: Transfer[];
  defaultAccountId?: string;
  categories?: CategoryDef[]; // Added in 5.1.0; older backups keep the current categories
};

/**
 * Exports complete application snapshot as JSON backup
 */
export function exportBackupJSON(data: Omit<BackupData, "version" | "exportedAt">): void {
  const fullBackup: BackupData = {
    version: "5.1.0",
    exportedAt: new Date().toISOString(),
    ...data,
  };

  const jsonStr = JSON.stringify(fullBackup, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStr = getLocalTodayISO();
  link.setAttribute("href", url);
  link.setAttribute("download", `levelup_backup_${dateStr}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Validates and parses a JSON backup file
 */
export function parseBackupJSON(jsonStr: string): BackupData {
  const parsed = JSON.parse(jsonStr);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid JSON format");
  }
  if (!Array.isArray(parsed.transactions)) {
    throw new Error("Missing transactions array in backup file");
  }
  // Check everything before the caller overwrites anything, so a broken file changes nothing.
  const isText = (v: unknown) => typeof v === "string" && v.length > 0;
  const allValid = (list: unknown, check: (item: Record<string, unknown>) => boolean) =>
    list === undefined || (Array.isArray(list) && list.every((item) => item && typeof item === "object" && check(item)));
  const checks: Array<[string, unknown, (item: Record<string, unknown>) => boolean]> = [
    ["transactions", parsed.transactions, (t) => isText(t.id) && typeof t.name === "string" && Number.isFinite(t.amount) &&
      typeof t.date === "string" && ISO_DATE.test(t.date) && isText(t.category)],
    ["allocations", parsed.allocations, (a) => isText(a.id) && typeof a.label === "string" && Number.isFinite(a.percent) && isText(a.color)],
    ["quests", parsed.quests, (q) => isText(q.id) && typeof q.title === "string" && isText(q.date) && Number.isFinite(q.xp)],
    ["savingsGoals", parsed.savingsGoals, (g) => isText(g.id) && typeof g.title === "string" &&
      Number.isFinite(g.targetAmount) && Number.isFinite(g.currentAmount) && isText(g.icon) && isText(g.status) &&
      isText(g.category) && isText(g.createdAt) && isText(g.updatedAt)],
    ["recurringBills", parsed.recurringBills, (b) => isText(b.id) && Number.isFinite(b.amount) && Array.isArray(b.payments)],
  ];
  for (const [name, list, check] of checks) {
    if (!allValid(list, check)) throw new Error(`Invalid ${name} in backup file`);
  }
  return parsed as BackupData;
}

