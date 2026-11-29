export function naira(n: number, compact = false) {
  const sign = n < 0 ? '-' : '';
  const v = Math.abs(n);
  if (compact && v >= 1_000_000) return `${sign}₦${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1)}m`;
  if (compact && v >= 10_000) return `${sign}₦${Math.round(v / 1000)}k`;
  return `${sign}₦${Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export function num(n: number) {
  return String(Math.round(n * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function shortDate(d: Date | string) {
  const x = typeof d === 'string' ? new Date(d) : d;
  return `${x.getDate()} ${MONTHS[x.getMonth()]}`;
}

export function longDate(d: Date | string) {
  const x = typeof d === 'string' ? new Date(d) : d;
  return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
}

export function time(d: string) {
  const x = new Date(d);
  return `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`;
}

/** Parse a user-typed number like "12,500" or "2.5". */
export function parseNum(text: string) {
  const n = Number(text.replace(/[,₦\s]/g, ''));
  return Number.isFinite(n) ? n : NaN;
}
