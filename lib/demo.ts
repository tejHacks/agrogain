/** A sample farm business with a fortnight of sales, for trying the app. */
import { getState, setState, uid, dayKey, type Movement, type Product, type Sale, type Staff, type Task } from '@/lib/store';

export function loadDemo() {
  const businessId = uid();
  const now = Date.now();
  const at = (daysAgo: number, hour = 10) => {
    const d = new Date(now - daysAgo * 86_400_000);
    d.setHours(hour, (daysAgo * 7) % 60, 0, 0);
    return d.toISOString();
  };
  const mk = (name: string, category: string, unit: string, price: number, cost: number, qty: number, reorder: number): Product => ({
    id: uid(), businessId, name, category, unit, price, cost, qty, reorder, createdAt: at(20),
  });
  const products = [
    mk('Yellow maize', 'Grains', 'bag (50 kg)', 42000, 33000, 38, 10),
    mk('Garri (white)', 'Processed', 'paint bucket', 2500, 1800, 60, 20),
    mk('Fresh tomatoes', 'Vegetables', 'basket', 28000, 19000, 4, 5),
    mk('Catfish (table size)', 'Livestock', 'kg', 3200, 2300, 85, 30),
    mk('Crate of eggs', 'Poultry', 'crate', 4800, 3900, 22, 15),
    mk('Yam tubers', 'Tubers', 'tuber', 3500, 2400, 140, 40),
    mk('NPK 15-15-15', 'Inputs', 'bag (50 kg)', 38000, 34000, 3, 5),
  ];
  const sales: Sale[] = [];
  const movements: Movement[] = products.map((p) => ({ id: uid(), businessId, productId: p.id, type: 'restock', qty: p.qty, at: at(20, 8), by: null, note: 'Opening stock' }));
  const customers = ['Mama Tunde', 'Alhaji Musa', 'Chinedu Stores', '', 'Ngozi', 'Bukka Express', ''];
  for (let d = 13; d >= 0; d--) {
    const count = 2 + ((d * 5) % 4);
    for (let k = 0; k < count; k++) {
      const p = products[(d * 3 + k * 2) % products.length];
      const qty = 1 + ((d + k) % 3);
      const item = { productId: p.id, name: p.name, qty, price: p.price, cost: p.cost };
      const when = at(d, 9 + k * 2);
      sales.push({ id: uid(), businessId, items: [item], total: qty * p.price, customer: customers[(d + k) % customers.length] || undefined, at: when, by: null });
      movements.push({ id: uid(), businessId, productId: p.id, type: 'sale', qty: -qty, at: when, by: null });
    }
  }
  const staff: Staff[] = [
    { id: uid(), businessId, name: 'Aisha Bello', role: 'Manager', perms: ['products', 'inventory', 'sales', 'analytics', 'farm'] },
    { id: uid(), businessId, name: 'Emeka Obi', role: 'Sales attendant', perms: ['sales'] },
  ];
  const today = new Date();
  const plus = (n: number) => dayKey(new Date(today.getTime() + n * 86_400_000));
  const tasks: Task[] = [
    { id: uid(), businessId, title: 'Feed the catfish (morning and evening)', date: plus(0), done: false },
    { id: uid(), businessId, title: 'Collect and grade eggs', date: plus(0), done: true },
    { id: uid(), businessId, title: 'Buy 5 bags of NPK before it runs out', date: plus(1), done: false },
    { id: uid(), businessId, title: 'Weed the maize plot', date: plus(3), done: false },
  ];
  const s = getState();
  setState({
    businesses: [...s.businesses, { id: businessId, name: 'Green Acres Farm', type: 'Mixed farm', state: 'Oyo', createdAt: at(20) }],
    activeBusinessId: businessId,
    actingStaffId: null,
    products: [...s.products, ...products],
    sales: [...s.sales, ...sales],
    movements: [...s.movements, ...movements],
    staff: [...s.staff, ...staff],
    tasks: [...s.tasks, ...tasks],
  });
}
