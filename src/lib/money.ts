/** Money is stored as integer cents and displayed in yuan. */
export function formatYuan(cents: number, withUnit = true): string {
  const rounded = Math.round(cents);
  const negative = rounded < 0;
  const abs = Math.abs(rounded);
  const yuan = Math.floor(abs / 100);
  const fen = abs % 100;
  const head = yuan.toLocaleString('en-US');
  const tail = fen === 0 ? '' : '.' + String(fen).padStart(2, '0');
  return (negative ? '-' : '') + head + tail + (withUnit ? ' 元' : '');
}

export function quarterlyCents(monthlyCents: number, months: number): number {
  return monthlyCents * months;
}

export function percentUsed(used: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((used / total) * 100));
}
