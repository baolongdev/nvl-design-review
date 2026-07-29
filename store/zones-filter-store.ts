import { create } from 'zustand';

export type ZonesSort =
   'name-asc' | 'name-desc' | 'members-asc' | 'members-desc' | 'reviews-asc' | 'reviews-desc';

export interface ZonesFilterState {
   filters: {
      membership: ('joined' | 'not-joined')[];
      houseType: string[];
   };
   sort: ZonesSort;

   setSort: (sort: ZonesSort) => void;
   toggleFilter: (type: 'membership' | 'houseType', id: string) => void;
   clearFilters: () => void;
   clearFilterType: (type: 'membership' | 'houseType') => void;
   hasActiveFilters: () => boolean;
   getActiveFiltersCount: () => number;
}

export const useZonesFilterStore = create<ZonesFilterState>((set, get) => ({
   filters: { membership: [], houseType: [] },
   sort: 'name-asc',

   setSort: (sort) => set({ sort }),

   toggleFilter: (type, id) =>
      set((state) => {
         if (type === 'membership') {
            const typed = id as 'joined' | 'not-joined';
            const current = state.filters.membership;
            const next = current.includes(typed)
               ? current.filter((x) => x !== typed)
               : [...current, typed];
            return { filters: { ...state.filters, membership: next } };
         }
         const current = state.filters.houseType;
         const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
         return { filters: { ...state.filters, houseType: next } };
      }),

   clearFilters: () => set({ filters: { membership: [], houseType: [] } }),

   clearFilterType: (type) => set((state) => ({ filters: { ...state.filters, [type]: [] } })),

   hasActiveFilters: () => Object.values(get().filters).some((arr) => arr.length > 0),

   getActiveFiltersCount: () =>
      Object.values(get().filters).reduce((sum, arr) => sum + arr.length, 0),
}));
