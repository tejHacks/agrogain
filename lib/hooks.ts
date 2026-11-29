import { useMemo } from 'react';

import { useStore, type State } from '@/lib/store';

export function useActiveBusiness() {
  const id = useStore((s) => s.activeBusinessId);
  const businesses = useStore((s) => s.businesses);
  return businesses.find((b) => b.id === id) ?? null;
}

/** Records of the active business from one of the store's lists. */
export function useMine<K extends 'products' | 'sales' | 'movements' | 'staff' | 'tasks' | 'diagnoses'>(key: K): State[K] {
  const id = useStore((s) => s.activeBusinessId);
  const all = useStore((s) => s[key]);
  return useMemo(() => (all as { businessId: string }[]).filter((x) => x.businessId === id) as State[K], [all, id]);
}

export function useActor() {
  const id = useStore((s) => s.actingStaffId);
  const staff = useStore((s) => s.staff);
  return staff.find((x) => x.id === id) ?? null;
}
