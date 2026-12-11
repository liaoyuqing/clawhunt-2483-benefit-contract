import { describe, expect, it } from 'vitest';
import { formatYuan, percentUsed, quarterlyCents } from './money';

describe('formatYuan', () => {
  it('renders a whole yuan amount with thousands separators', () => {
    expect(formatYuan(960_000)).toBe('9,600 元');
  });

  it('keeps two decimals only when cents are present', () => {
    expect(formatYuan(960_050)).toBe('9,600.50 元');
    expect(formatYuan(1_234_500)).toBe('12,345 元');
  });

  it('handles zero and negative amounts', () => {
    expect(formatYuan(0)).toBe('0 元');
    expect(formatYuan(-250_000)).toBe('-2,500 元');
  });

  it('can omit the unit for table cells', () => {
    expect(formatYuan(880_000, false)).toBe('8,800');
  });
});

describe('percentUsed', () => {
  it('caps at 100 when the quota is exceeded', () => {
    expect(percentUsed(46, 40)).toBe(100);
    expect(percentUsed(24, 200)).toBe(12);
  });

  it('returns 0 for a zero total', () => {
    expect(percentUsed(5, 0)).toBe(0);
  });
});

describe('quarterlyCents', () => {
  it('multiplies the monthly amount in cents', () => {
    expect(quarterlyCents(960_000, 3)).toBe(2_880_000);
  });
});
