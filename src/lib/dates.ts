import type { CardLevel } from './types';

const DAY_MS = 86_400_000;

function pad2(value: number): string {
  return value < 10 ? '0' + value : String(value);
}

/** Parse a YYYY-MM-DD string into a UTC midnight timestamp (DST free). */
export function toUtcDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function fromUtcDay(ts: number): string {
  const date = new Date(ts);
  return date.getUTCFullYear() + '-' + pad2(date.getUTCMonth() + 1) + '-' + pad2(date.getUTCDate());
}

export function addDays(iso: string, days: number): string {
  return fromUtcDay(toUtcDay(iso) + days * DAY_MS);
}

/** Whole days from today to the end date; negative means already expired. */
export function daysUntil(endIso: string, todayIso: string): number {
  return Math.round((toUtcDay(endIso) - toUtcDay(todayIso)) / DAY_MS);
}

export function todayIso(now: Date = new Date()): string {
  return now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
}

export function nowStamp(now: Date = new Date()): string {
  return (
    now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()) +
    ' ' + pad2(now.getHours()) + ':' + pad2(now.getMinutes())
  );
}

/** 90 days left or fewer turns orange, 30 days or fewer turns red. */
export function cardLevel(remainingDays: number): CardLevel {
  if (remainingDays < 0) return 'expired';
  if (remainingDays <= 30) return 'danger';
  if (remainingDays <= 90) return 'warning';
  return 'normal';
}

export function cardLevelLabel(level: CardLevel): string {
  switch (level) {
    case 'expired':
      return '合同已到期';
    case 'danger':
      return '30 天内到期';
    case 'warning':
      return '90 天内到期';
    default:
      return '合同有效';
  }
}

export function cardLevelBadge(level: CardLevel): string {
  switch (level) {
    case 'expired':
      return '已到期';
    case 'danger':
      return '临期提醒';
    case 'warning':
      return '即将到期';
    default:
      return '正常';
  }
}
