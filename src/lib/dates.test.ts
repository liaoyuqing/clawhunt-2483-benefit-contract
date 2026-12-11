import { describe, expect, it } from 'vitest';
import { addDays, cardLevel, cardLevelBadge, cardLevelLabel, daysUntil, fromUtcDay, toUtcDay } from './dates';

describe('daysUntil', () => {
  it('counts whole days between two ISO dates', () => {
    expect(daysUntil('2026-12-31', '2026-12-11')).toBe(20);
    expect(daysUntil('2026-12-11', '2026-12-11')).toBe(0);
    expect(daysUntil('2026-12-01', '2026-12-11')).toBe(-10);
  });

  it('is stable across a month boundary', () => {
    expect(daysUntil('2027-01-02', '2026-12-31')).toBe(2);
  });
});

describe('cardLevel', () => {
  it('turns orange at 90 days and red at 30 days', () => {
    expect(cardLevel(91)).toBe('normal');
    expect(cardLevel(90)).toBe('warning');
    expect(cardLevel(31)).toBe('warning');
    expect(cardLevel(30)).toBe('danger');
    expect(cardLevel(0)).toBe('danger');
  });

  it('marks an expired contract separately', () => {
    expect(cardLevel(-1)).toBe('expired');
  });

  it('exposes a stable badge and label per level', () => {
    expect(cardLevelLabel('warning')).toBe('90 天内到期');
    expect(cardLevelLabel('danger')).toBe('30 天内到期');
    expect(cardLevelBadge('normal')).toBe('正常');
    expect(cardLevelBadge('expired')).toBe('已到期');
  });
});

describe('date helpers', () => {
  it('adds days across a year boundary', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('round-trips through the UTC day number', () => {
    expect(fromUtcDay(toUtcDay('2026-06-15'))).toBe('2026-06-15');
  });
});
