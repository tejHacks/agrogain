/**
 * AgroGain state, saved on the phone. Every record belongs to a business, so
 * one account can run several farms or shops side by side.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

export type Perm = 'products' | 'inventory' | 'sales' | 'analytics' | 'staff' | 'farm';
export const ALL_PERMS: Perm[] = ['products', 'inventory', 'sales', 'analytics', 'staff', 'farm'];
export const PERM_LABEL: Record<Perm, string> = {
  products: 'Add and edit products',
  inventory: 'Restock and adjust stock',
  sales: 'Record sales',
  analytics: 'See revenue and analytics',
  staff: 'Manage staff',
  farm: 'Farm tasks and crop doctor',
};

export const ROLES: Record<string, Perm[]> = {
  Manager: ['products', 'inventory', 'sales', 'analytics', 'farm'],
  'Sales attendant': ['sales'],
  Storekeeper: ['inventory', 'products'],
  'Farm hand': ['farm'],
};

export interface Business {
  id: string;
  name: string;
  type: string;
  state: string;
  createdAt: string;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  cost: number;
  qty: number;
  reorder: number;
  createdAt: string;
}

export interface Movement {
  id: string;
  businessId: string;
  productId: string;
  type: 'sale' | 'restock' | 'adjust';
  /** Signed change in quantity */
  qty: number;
  at: string;
  by: string | null;
  note?: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
  cost: number;
}

export interface Sale {
  id: string;
  businessId: string;
  items: SaleItem[];
  total: number;
  customer?: string;
  at: string;
  by: string | null;
}

export interface Staff {
  id: string;
  businessId: string;
  name: string;
  phone?: string;
  role: string;
  perms: Perm[];
}

export interface Task {
  id: string;
  businessId: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  done: boolean;
  /** Groups tasks from one treatment or roadmap */
  group?: { id: string; label: string; kind: 'treatment' | 'roadmap' };
}

export interface Diagnosis {
  id: string;
  businessId: string;
  crop: string;
  symptoms: string[];
  photoUri?: string;
  diseaseId?: string;
  confidence: number;
  at: string;
}

export interface State {
  loaded: boolean;
  activeBusinessId: string | null;
  /** null = the owner */
  actingStaffId: string | null;
  businesses: Business[];
  products: Product[];
  movements: Movement[];
  sales: Sale[];
  staff: Staff[];
  tasks: Task[];
  diagnoses: Diagnosis[];
}

const KEY = '@agrogain/state/v1';

export const initialState: State = {
  loaded: false,
  activeBusinessId: null,
  actingStaffId: null,
  businesses: [],
  products: [],
  movements: [],
  sales: [],
  staff: [],
  tasks: [],
  diagnoses: [],
};

let state: State = initialState;
const listeners = new Set<() => void>();

export const getState = () => state;

export function setState(update: Partial<State> | ((s: State) => Partial<State>)) {
  const patch = typeof update === 'function' ? update(state) : update;
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
  const { loaded: _l, ...rest } = state;
  AsyncStorage.setItem(KEY, JSON.stringify(rest)).catch(() => {});
}

export async function loadState() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    state = { ...initialState, ...(raw ? JSON.parse(raw) : {}), loaded: true };
  } catch {
    state = { ...initialState, loaded: true };
  }
  listeners.forEach((l) => l());
}

/** Select a slice. Return stored references (not new arrays) to avoid re-render loops. */
export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => select(state),
  );
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ── Permissions ──

export function permsOf(s: State): Perm[] {
  if (!s.actingStaffId) return ALL_PERMS;
  return s.staff.find((x) => x.id === s.actingStaffId)?.perms ?? ALL_PERMS;
}

export function can(s: State, perm: Perm) {
  return permsOf(s).includes(perm);
}

export function useCan(perm: Perm) {
  return useStore((s) => can(s, perm));
}

// ── Businesses ──

export function addBusiness(b: Omit<Business, 'id' | 'createdAt'>) {
  const business: Business = { ...b, id: uid(), createdAt: new Date().toISOString() };
  setState((s) => ({ businesses: [...s.businesses, business], activeBusinessId: business.id, actingStaffId: null }));
  return business;
}

export function switchBusiness(id: string) {
  setState({ activeBusinessId: id, actingStaffId: null });
}

// ── Products and stock ──

export function saveProduct(p: Omit<Product, 'id' | 'createdAt' | 'businessId'> & { id?: string }) {
  const s = getState();
  if (!s.activeBusinessId) throw new Error('No active business');
  if (p.id) {
    setState({ products: s.products.map((x) => (x.id === p.id ? { ...x, ...p } : x)) });
    return p.id;
  }
  const product: Product = { ...p, id: uid(), businessId: s.activeBusinessId, createdAt: new Date().toISOString() };
  const opening: Movement[] = product.qty
    ? [{ id: uid(), businessId: product.businessId, productId: product.id, type: 'restock', qty: product.qty, at: product.createdAt, by: s.actingStaffId, note: 'Opening stock' }]
    : [];
  setState({ products: [...s.products, product], movements: [...s.movements, ...opening] });
  return product.id;
}

export function deleteProduct(id: string) {
  setState((s) => ({ products: s.products.filter((p) => p.id !== id) }));
}

export function adjustStock(productId: string, change: number, type: 'restock' | 'adjust', note?: string) {
  setState((s) => {
    const p = s.products.find((x) => x.id === productId);
    if (!p) return {};
    const qty = Math.max(0, p.qty + change);
    const m: Movement = { id: uid(), businessId: p.businessId, productId, type, qty: qty - p.qty, at: new Date().toISOString(), by: s.actingStaffId, note };
    return { products: s.products.map((x) => (x.id === productId ? { ...x, qty } : x)), movements: [...s.movements, m] };
  });
}

/** Record a sale. Throws if any item has less stock than requested. */
export function recordSale(lines: { productId: string; qty: number; price?: number }[], customer?: string) {
  const s = getState();
  if (!s.activeBusinessId) throw new Error('No active business');
  const items: SaleItem[] = lines
    .filter((l) => l.qty > 0)
    .map((l) => {
      const p = s.products.find((x) => x.id === l.productId);
      if (!p) throw new Error('Product not found');
      if (l.qty > p.qty) throw new Error(`Only ${p.qty} ${p.unit} of ${p.name} in stock`);
      return { productId: p.id, name: p.name, qty: l.qty, price: l.price ?? p.price, cost: p.cost };
    });
  if (!items.length) throw new Error('Add at least one item');
  const at = new Date().toISOString();
  const sale: Sale = { id: uid(), businessId: s.activeBusinessId, items, total: items.reduce((t, i) => t + i.qty * i.price, 0), customer: customer?.trim() || undefined, at, by: s.actingStaffId };
  const movements: Movement[] = items.map((i) => ({ id: uid(), businessId: sale.businessId, productId: i.productId, type: 'sale', qty: -i.qty, at, by: s.actingStaffId }));
  setState({
    sales: [...s.sales, sale],
    movements: [...s.movements, ...movements],
    products: s.products.map((p) => {
      const i = items.find((x) => x.productId === p.id);
      return i ? { ...p, qty: p.qty - i.qty } : p;
    }),
  });
  return sale;
}

// ── Staff ──

export function saveStaff(st: Omit<Staff, 'id' | 'businessId'> & { id?: string }) {
  const s = getState();
  if (!s.activeBusinessId) return;
  if (st.id) setState({ staff: s.staff.map((x) => (x.id === st.id ? { ...x, ...st } : x)) });
  else setState({ staff: [...s.staff, { ...st, id: uid(), businessId: s.activeBusinessId }] });
}

export function removeStaff(id: string) {
  setState((s) => ({ staff: s.staff.filter((x) => x.id !== id), actingStaffId: s.actingStaffId === id ? null : s.actingStaffId }));
}

export function actAs(staffId: string | null) {
  setState({ actingStaffId: staffId });
}

// ── Tasks ──

export function addTasks(tasks: Omit<Task, 'id' | 'businessId' | 'done'>[]) {
  const s = getState();
  if (!s.activeBusinessId) return;
  const created = tasks.map((t) => ({ ...t, id: uid(), businessId: s.activeBusinessId!, done: false }));
  setState({ tasks: [...s.tasks, ...created] });
}

export function toggleTask(id: string) {
  setState((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));
}

export function deleteTask(id: string) {
  setState((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
}

// ── Crop doctor ──

export function saveDiagnosis(d: Omit<Diagnosis, 'id' | 'businessId' | 'at'>) {
  const s = getState();
  if (!s.activeBusinessId) throw new Error('No active business');
  const diag: Diagnosis = { ...d, id: uid(), businessId: s.activeBusinessId, at: new Date().toISOString() };
  setState({ diagnoses: [...s.diagnoses, diag] });
  return diag;
}
