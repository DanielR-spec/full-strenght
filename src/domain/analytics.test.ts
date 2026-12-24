import { describe, expect, it } from 'vitest';
import {
  entryVolumeKg,
  estimatedOneRepMaxKg,
  groupByWeek,
  personalRecords,
  weekStart,
  weeklyFrequency,
  weeklyVolume,
  type LoggedEntry,
} from './analytics';

const e = (date: string, weight: string, sets: number, reps: number, unit: LoggedEntry['unit'] = 'kg'): LoggedEntry => ({
  date, weight, unit, sets, reps,
});

describe('analytics', () => {
  it('computes volume and converts lb to kg', () => {
    expect(entryVolumeKg(e('2026-01-05', '100', 3, 5))).toBe(1500);
    expect(entryVolumeKg(e('2026-01-05', '220.462', 1, 1, 'lb'))).toBeCloseTo(100, 1);
  });

  it('treats bodyweight and invalid weights as zero volume', () => {
    expect(entryVolumeKg(e('2026-01-05', '0', 3, 10, 'BW'))).toBe(0);
    expect(entryVolumeKg(e('2026-01-05', 'abc', 3, 10))).toBe(0);
    expect(entryVolumeKg(e('2026-01-05', '-50', 3, 10))).toBe(0);
  });

  it('estimates 1RM with Epley and returns the weight for single reps', () => {
    expect(estimatedOneRepMaxKg(e('2026-01-05', '100', 1, 1))).toBe(100);
    expect(estimatedOneRepMaxKg(e('2026-01-05', '100', 1, 10))).toBeCloseTo(133.33, 1);
    expect(estimatedOneRepMaxKg(e('2026-01-05', '100', 1, 0))).toBe(0);
  });

  it('finds personal records', () => {
    const pr = personalRecords([
      e('2026-01-05', '100', 3, 5),
      e('2026-01-12', '110', 1, 3),
      e('2026-01-19', '90', 5, 8),
    ]);
    expect(pr.heaviest?.date).toBe('2026-01-12');
    expect(pr.bestVolume?.date).toBe('2026-01-19');
    expect(pr.bestOneRepMax?.date).toBe('2026-01-12');
    expect(personalRecords([]).heaviest).toBeNull();
  });

  it('groups by Monday-start weeks, including Sundays', () => {
    expect(weekStart('2026-01-04')).toBe('2025-12-29');
    expect(weekStart('2026-01-05')).toBe('2026-01-05');
    const v = weeklyVolume([e('2026-01-04', '10', 1, 10), e('2026-01-05', '10', 1, 10), e('2026-01-06', '10', 1, 10)]);
    expect(v).toEqual([
      { week: '2025-12-29', volumeKg: 100 },
      { week: '2026-01-05', volumeKg: 200 },
    ]);
  });

  it('counts distinct training days per week', () => {
    expect(weeklyFrequency(['2026-01-05', '2026-01-05', '2026-01-07', '2026-01-13'])).toEqual([
      { week: '2026-01-05', sessions: 2 },
      { week: '2026-01-12', sessions: 1 },
    ]);
  });

  it('groups items by week, newest week first, keeping item order', () => {
    const items = [{ date: '2026-01-13' }, { date: '2026-01-07' }, { date: '2026-01-05' }];
    expect(groupByWeek(items)).toEqual([
      { week: '2026-01-12', items: [{ date: '2026-01-13' }] },
      { week: '2026-01-05', items: [{ date: '2026-01-07' }, { date: '2026-01-05' }] },
    ]);
  });
});
