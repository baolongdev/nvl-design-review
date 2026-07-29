import type { User } from '@/mock-data/users';
import { create } from 'zustand';

export type MembersSort =
   'name-asc' | 'name-desc' | 'joined-asc' | 'joined-desc' | 'zones-asc' | 'zones-desc';

export interface MembersFilterState {
   filters: {
      role: User['role'][];
   };
   sort: MembersSort;

   setSort: (sort: MembersSort) => void;
   setFilter: (type: 'role', ids: User['role'][]) => void;
   toggleFilter: (type: 'role', id: User['role']) => void;
   clearFilters: () => void;
   clearFilterType: (type: 'role') => void;

   hasActiveFilters: () => boolean;
   getActiveFiltersCount: () => number;
}

export const useMembersFilterStore = create<MembersFilterState>((set, get) => ({
   filters: { role: [] },
   sort: 'name-asc',

   setSort: (sort) => set({ sort }),

   setFilter: (type, ids) => set((state) => ({ filters: { ...state.filters, [type]: ids } })),

   toggleFilter: (type, id) =>
      set((state) => {
         const current = state.filters[type];
         const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
         return { filters: { ...state.filters, [type]: next } };
      }),

   clearFilters: () => set({ filters: { role: [] } }),

   clearFilterType: (type) => set((state) => ({ filters: { ...state.filters, [type]: [] } })),

   hasActiveFilters: () => Object.values(get().filters).some((arr) => arr.length > 0),

   getActiveFiltersCount: () =>
      Object.values(get().filters).reduce((sum, arr) => sum + arr.length, 0),
}));
