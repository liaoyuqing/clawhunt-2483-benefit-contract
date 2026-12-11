import type { EntitlementLine } from './types';
import { percentUsed } from './money';

export type UsageLevel = 'normal' | 'near' | 'over';

export interface UsageView {
  remaining: number;
  over: number;
  percent: number;
  level: UsageLevel;
  remainingText: string;
  overText: string;
}

export function usageView(line: EntitlementLine): UsageView {
  const remaining = line.total - line.used;
  const over = remaining < 0 ? Math.abs(remaining) : 0;
  const percent = percentUsed(line.used, line.total);
  const level: UsageLevel = over > 0 ? 'over' : percent >= 80 ? 'near' : 'normal';
  return {
    remaining,
    over,
    percent,
    level,
    remainingText: over > 0 ? '已超额 ' + over : String(remaining),
    overText: over > 0 ? '已超额 ' + over : '',
  };
}

export function hasOverQuota(lines: EntitlementLine[]): boolean {
  return lines.some((line) => usageView(line).over > 0);
}
