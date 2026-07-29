import { create } from 'zustand';

export type FilterType = 'verdict' | 'severity' | 'group' | 'checkType' | 'assignee' | 'review';

export interface FilterState {
   filters: Record<FilterType, string[]>;

   setFilter: (type: FilterType, ids: string[]) => void;
   toggleFilter: (type: FilterType, id: string) => void;
   clearFilters: () => void;
   clearFilterType: (type: FilterType) => void;

   hasActiveFilters: () => boolean;
   getActiveFiltersCount: () => number;
}

const empty = (): Record<FilterType, string[]> => ({
   verdict: [],
   severity: [],
   group: [],
   checkType: [],
   assignee: [],
   review: [],
});

export const useFilterStore = create<FilterState>((set, get) => ({
   filters: empty(),

   setFilter: (type, ids) => {
      set((state) => ({ filters: { ...state.filters, [type]: ids } }));
   },

   toggleFilter: (type, id) => {
      set((state) => {
         const current = state.filters[type];
         const next = current.includes(id)
            ? current.filter((item) => item !== id)
            : [...current, id];
         return { filters: { ...state.filters, [type]: next } };
      });
   },

   clearFilters: () => set({ filters: empty() }),

   clearFilterType: (type) => {
      set((state) => ({ filters: { ...state.filters, [type]: [] } }));
   },

   hasActiveFilters: () => Object.values(get().filters).some((arr) => arr.length > 0),

   getActiveFiltersCount: () =>
      Object.values(get().filters).reduce((acc, arr) => acc + arr.length, 0),
}));
