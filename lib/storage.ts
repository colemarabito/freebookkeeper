import { Entity, Transaction, SavedStatement } from './types';

const ENTITIES_KEY = 'fb_entities';
const RULES_KEY = 'fb_rules';
const STATEMENTS_KEY = 'fb_statements';

// ── Entities ────────────────────────────────────────────────────────────────

export function getEntities(): Entity[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(ENTITIES_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveEntities(entities: Entity[]): void {
  localStorage.setItem(ENTITIES_KEY, JSON.stringify(entities));
}

// ── Learned Rules ───────────────────────────────────────────────────────────

export function getLearnedRules(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const data = localStorage.getItem(RULES_KEY);
  return data ? JSON.parse(data) : {};
}

export function saveLearnedRules(rules: Record<string, string>): void {
  localStorage.setItem(RULES_KEY, JSON.stringify(rules));
}

// ── Saved Statements ────────────────────────────────────────────────────────

export function getStatements(): SavedStatement[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STATEMENTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveStatement(stmt: SavedStatement): void {
  const stmts = getStatements();
  const idx = stmts.findIndex((s) => s.id === stmt.id);
  if (idx >= 0) stmts[idx] = stmt;
  else stmts.push(stmt);
  localStorage.setItem(STATEMENTS_KEY, JSON.stringify(stmts));
}

export function deleteStatement(id: string): void {
  const stmts = getStatements().filter((s) => s.id !== id);
  localStorage.setItem(STATEMENTS_KEY, JSON.stringify(stmts));
}

// ── Clear All ───────────────────────────────────────────────────────────────

export function clearAllData(): void {
  localStorage.removeItem(ENTITIES_KEY);
  localStorage.removeItem(RULES_KEY);
  localStorage.removeItem(STATEMENTS_KEY);
}
