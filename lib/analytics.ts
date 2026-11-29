import type { Product, Sale } from '@/lib/store';

const DAY = 86_400_000;

export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function salesBetween(sales: Sale[], from: Date, to: Date) {
  const a = from.getTime();
  const b = to.getTime();
  return sales.filter((s) => {
    const t = new Date(s.at).getTime();
    return t >= a && t < b;
  });
}

export function summarize(sales: Sale[]) {
  let revenue = 0;
  let cost = 0;
  let units = 0;
  for (const s of sales)
    for (const i of s.items) {
      revenue += i.qty * i.price;
      cost += i.qty * i.cost;
      units += i.qty;
    }
  return { revenue, cost, profit: revenue - cost, units, count: sales.length, margin: revenue ? (revenue - cost) / revenue : 0 };
}

export type Period = 'today' | '7d' | '30d' | 'all';

export function periodRange(p: Period, now = new Date()): [Date, Date] {
  const end = new Date(startOfDay(now).getTime() + DAY);
  if (p === 'today') return [startOfDay(now), end];
  if (p === '7d') return [new Date(end.getTime() - 7 * DAY), end];
  if (p === '30d') return [new Date(end.getTime() - 30 * DAY), end];
  return [new Date(0), end];
}

/** Revenue per day for the last `days` days, oldest first. */
export function dailyRevenue(sales: Sale[], days: number, now = new Date()) {
  const today = startOfDay(now).getTime();
  return Array.from({ length: days }, (_, i) => {
    const from = new Date(today - (days - 1 - i) * DAY);
    const to = new Date(from.getTime() + DAY);
    return { date: from, revenue: summarize(salesBetween(sales, from, to)).revenue };
  });
}

export function topProducts(sales: Sale[], n = 5) {
  const map = new Map<string, { name: string; revenue: number; units: number }>();
  for (const s of sales)
    for (const i of s.items) {
      const cur = map.get(i.productId) ?? { name: i.name, revenue: 0, units: 0 };
      cur.revenue += i.qty * i.price;
      cur.units += i.qty;
      map.set(i.productId, cur);
    }
  return [...map.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.revenue - a.revenue).slice(0, n);
}

export function inventoryValue(products: Product[]) {
  return products.reduce((t, p) => ({ atCost: t.atCost + p.qty * p.cost, atPrice: t.atPrice + p.qty * p.price }), { atCost: 0, atPrice: 0 });
}

export function lowStock(products: Product[]) {
  return products.filter((p) => p.qty <= p.reorder).sort((a, b) => a.qty - b.qty);
}

/** Percentage change from previous to current, or null when there is no baseline. */
export function change(current: number, previous: number) {
  if (!previous) return null;
  return (current - previous) / previous;
}
