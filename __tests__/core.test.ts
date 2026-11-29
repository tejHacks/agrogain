jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(() => Promise.resolve(null)), setItem: jest.fn(() => Promise.resolve()) }));

import { buildRoadmap, guides, states, suggestPlantDate, zoneOf } from '@/data/advisory';
import { crops, diseases, matchDiseases } from '@/data/diseases';
import { dailyRevenue, inventoryValue, lowStock, periodRange, salesBetween, summarize, topProducts } from '@/lib/analytics';
import { loadDemo } from '@/lib/demo';
import { naira, parseNum } from '@/lib/format';
import {
  actAs, addBusiness, adjustStock, can, getState, initialState, recordSale, saveProduct, saveStaff, setState, switchBusiness,
} from '@/lib/store';

beforeEach(() => setState({ ...initialState, loaded: true }));

describe('businesses, stock and sales', () => {
  it('records a sale, reduces stock and logs movements', () => {
    addBusiness({ name: 'Farm A', type: 'Crop farm', state: 'Oyo' });
    const id = saveProduct({ name: 'Maize', category: 'Grains', unit: 'bag', price: 40000, cost: 30000, qty: 10, reorder: 3 });
    const sale = recordSale([{ productId: id, qty: 4 }], 'Mama Tunde');
    const s = getState();
    expect(sale.total).toBe(160000);
    expect(s.products[0].qty).toBe(6);
    expect(s.movements.map((m) => m.qty)).toEqual([10, -4]);
    expect(summarize(s.sales).profit).toBe(40000);
  });

  it('refuses to sell more than is in stock', () => {
    addBusiness({ name: 'Farm A', type: 'Crop farm', state: 'Oyo' });
    const id = saveProduct({ name: 'Eggs', category: 'Poultry', unit: 'crate', price: 4800, cost: 3900, qty: 2, reorder: 5 });
    expect(() => recordSale([{ productId: id, qty: 3 }])).toThrow(/Only 2/);
    expect(getState().products[0].qty).toBe(2);
  });

  it('keeps each business separate', () => {
    const a = addBusiness({ name: 'Farm A', type: 'Crop farm', state: 'Oyo' });
    saveProduct({ name: 'Maize', category: 'Grains', unit: 'bag', price: 1, cost: 1, qty: 1, reorder: 0 });
    const b = addBusiness({ name: 'Shop B', type: 'Agro-dealer', state: 'Kano' });
    saveProduct({ name: 'NPK', category: 'Inputs', unit: 'bag', price: 1, cost: 1, qty: 1, reorder: 0 });
    const byBiz = (id: string) => getState().products.filter((p) => p.businessId === id).map((p) => p.name);
    expect(byBiz(a.id)).toEqual(['Maize']);
    expect(byBiz(b.id)).toEqual(['NPK']);
    switchBusiness(a.id);
    expect(getState().activeBusinessId).toBe(a.id);
  });

  it('never lets stock go below zero on adjustment', () => {
    addBusiness({ name: 'Farm A', type: 'Crop farm', state: 'Oyo' });
    const id = saveProduct({ name: 'Yam', category: 'Tubers', unit: 'tuber', price: 1, cost: 1, qty: 5, reorder: 0 });
    adjustStock(id, -9, 'adjust');
    expect(getState().products[0].qty).toBe(0);
  });
});

describe('staff permissions', () => {
  it('limits what a staff member can do while acting as them', () => {
    addBusiness({ name: 'Farm A', type: 'Crop farm', state: 'Oyo' });
    saveStaff({ name: 'Emeka', role: 'Sales attendant', perms: ['sales'] });
    const emeka = getState().staff[0];
    expect(can(getState(), 'analytics')).toBe(true);
    actAs(emeka.id);
    expect(can(getState(), 'sales')).toBe(true);
    expect(can(getState(), 'analytics')).toBe(false);
    expect(can(getState(), 'products')).toBe(false);
    actAs(null);
    expect(can(getState(), 'staff')).toBe(true);
  });
});

describe('analytics', () => {
  it('summarises the demo farm', () => {
    loadDemo();
    const s = getState();
    const sales = s.sales;
    expect(sales.length).toBeGreaterThan(20);
    const series = dailyRevenue(sales, 7);
    expect(series).toHaveLength(7);
    const [from, to] = periodRange('7d');
    expect(series.reduce((t, d) => t + d.revenue, 0)).toBe(summarize(salesBetween(sales, from, to)).revenue);
    expect(topProducts(sales, 3)).toHaveLength(3);
    expect(lowStock(s.products).map((p) => p.name)).toEqual(expect.arrayContaining(['NPK 15-15-15']));
    expect(inventoryValue(s.products).atPrice).toBeGreaterThan(inventoryValue(s.products).atCost);
  });
});

describe('crop doctor', () => {
  it('every disease uses symptoms its crop lists, and has a plan', () => {
    for (const d of diseases) {
      const crop = crops.find((c) => c.id === d.crop)!;
      for (const s of d.symptoms) expect(crop.symptoms.map((x) => x.id)).toContain(s);
      expect(d.plan.length).toBeGreaterThan(0);
      expect(d.treatment.length).toBeGreaterThan(0);
    }
  });

  it('ranks the best-matching disease first', () => {
    const m = matchDiseases('maize', ['ragged-holes', 'frass']);
    expect(m[0].disease.id).toBe('faw');
    expect(matchDiseases('tomato', ['sudden-wilt', 'brown-stem'])[0].disease.id).toBe('bacterial-wilt');
    expect(matchDiseases('cassava', [])).toEqual([]);
  });
});

describe('crop advisory', () => {
  it('maps all 36 states and the FCT to a zone', () => {
    expect(states).toHaveLength(37);
    expect(zoneOf('Kano')).toBe('north');
    expect(zoneOf('Benue')).toBe('middle');
    expect(zoneOf('Lagos')).toBe('south');
  });

  it('builds a dated roadmap ending at harvest', () => {
    const plant = new Date(2027, 5, 10);
    const r = buildRoadmap('maize', 'Kaduna', plant);
    expect(r.inWindow).toBe(true);
    expect(r.harvest.getTime() - plant.getTime()).toBe(14 * 7 * 86_400_000);
    expect(r.steps[0].date.getTime()).toBeLessThan(plant.getTime());
    expect(buildRoadmap('yam', 'Sokoto', plant).suitable).toBe(false);
  });

  it('suggests the next planting window', () => {
    const d = suggestPlantDate('maize', 'Kano', new Date(2026, 10, 29));
    expect([d.getFullYear(), d.getMonth() + 1, d.getDate()]).toEqual([2027, 6, 1]);
    for (const g of guides) expect(g.steps.at(-1)!.week).toBe(g.maturityWeeks);
  });
});

describe('format', () => {
  it('formats and parses naira', () => {
    expect(naira(1250000)).toBe('₦1,250,000');
    expect(naira(1250000, true)).toBe('₦1.3m');
    expect(naira(42000, true)).toBe('₦42k');
    expect(parseNum('12,500')).toBe(12500);
  });
});
