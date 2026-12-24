import type { ExerciseHistoryItem } from '../types';

export type Unit = 'kg' | 'lb' | 'BW';

const LB_PER_KG = 2.20462;

export interface LoggedEntry {
  date: string; // YYYY-MM-DD
  weight: string;
  unit: Unit;
  sets: number;
  reps: number;
}

export function toKg(weight: number, unit: Unit): number {
  return unit === 'lb' ? weight / LB_PER_KG : weight;
}

export function parseWeight(raw: string): number {
  const n = parseFloat(raw);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Total volume (weight x sets x reps) in kg. Bodyweight entries count as 0. */
export function entryVolumeKg(e: LoggedEntry): number {
  if (e.unit === 'BW') return 0;
  return toKg(parseWeight(e.weight), e.unit) * Math.max(e.sets, 0) * Math.max(e.reps, 0);
}

/** Epley estimated one-rep max in kg. */
export function estimatedOneRepMaxKg(e: LoggedEntry): number {
  if (e.unit === 'BW' || e.reps <= 0) return 0;
  const w = toKg(parseWeight(e.weight), e.unit);
  return e.reps === 1 ? w : w * (1 + e.reps / 30);
}

export interface PersonalRecord {
  date: string;
  weightKg: number;
  estimatedOneRepMaxKg: number;
  volumeKg: number;
}

/** Heaviest weight, best e1RM and best single-entry volume across entries. */
export function personalRecords(entries: LoggedEntry[]): {
  heaviest: PersonalRecord | null;
  bestOneRepMax: PersonalRecord | null;
  bestVolume: PersonalRecord | null;
} {
  let heaviest: PersonalRecord | null = null;
  let bestOneRepMax: PersonalRecord | null = null;
  let bestVolume: PersonalRecord | null = null;
  for (const e of entries) {
    const rec: PersonalRecord = {
      date: e.date,
      weightKg: e.unit === 'BW' ? 0 : toKg(parseWeight(e.weight), e.unit),
      estimatedOneRepMaxKg: estimatedOneRepMaxKg(e),
      volumeKg: entryVolumeKg(e),
    };
    if (rec.weightKg > 0 && (!heaviest || rec.weightKg > heaviest.weightKg)) heaviest = rec;
    if (rec.estimatedOneRepMaxKg > 0 && (!bestOneRepMax || rec.estimatedOneRepMaxKg > bestOneRepMax.estimatedOneRepMaxKg)) bestOneRepMax = rec;
    if (rec.volumeKg > 0 && (!bestVolume || rec.volumeKg > bestVolume.volumeKg)) bestVolume = rec;
  }
  return { heaviest, bestOneRepMax, bestVolume };
}

/** Volume per week (Monday start), keyed by the Monday's YYYY-MM-DD, ascending. */
export function weeklyVolume(entries: LoggedEntry[]): { week: string; volumeKg: number }[] {
  const map = new Map<string, number>();
  for (const e of entries) {
    const key = weekStart(e.date);
    map.set(key, (map.get(key) ?? 0) + entryVolumeKg(e));
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([week, volumeKg]) => ({ week, volumeKg }));
}

/** Distinct training days per week, keyed by Monday. */
export function weeklyFrequency(dates: string[]): { week: string; sessions: number }[] {
  const days = new Map<string, Set<string>>();
  for (const d of dates) {
    const key = weekStart(d);
    if (!days.has(key)) days.set(key, new Set());
    days.get(key)!.add(d.slice(0, 10));
  }
  return [...days.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([week, s]) => ({ week, sessions: s.size }));
}

/** Groups items by Monday-start week, preserving item order; weeks are ordered newest first. */
export function groupByWeek<T extends { date: string }>(items: T[]): { week: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = weekStart(item.date);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }
  return [...groups.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([week, list]) => ({ week, items: list }));
}

export function weekStart(date: string): string {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const offset = (dt.getUTCDay() + 6) % 7; // Monday = 0
  dt.setUTCDate(dt.getUTCDate() - offset);
  return dt.toISOString().slice(0, 10);
}

export function toLoggedEntries(history: ExerciseHistoryItem[]): LoggedEntry[] {
  return history.map(h => ({ date: h.date, weight: h.weight, unit: h.unit, sets: h.sets, reps: h.reps }));
}
