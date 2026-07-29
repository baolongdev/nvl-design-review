import { create } from 'zustand';

export type ReviewsSort =
   | 'date-desc'
   | 'date-asc'
   | 'code-asc'
   | 'code-desc'
   | 'passrate-asc'
   | 'passrate-desc'
   | 'actionable-desc';

export interface ReviewsFilterState {
   filters: {
      status: string[];
      zone: string[];
      houseType: string[];
   };
   sort: ReviewsSort;

   setSort: (sort: ReviewsSort) => void;
   setFilter: (type: 'status' | 'zone' | 'houseType', ids: string[]) => void;
   toggleFilter: (type: 'status' | 'zone' | 'houseType', id: string) => void;
   clearFilters: () => void;
   clearFilterType: (type: 'status' | 'zone' | 'houseType') => void;

   hasActiveFilters: () => boolean;
   getActiveFiltersCount: () => number;
}

const empty = () => ({ status: [] as string[], zone: [] as string[], houseType: [] as string[] });

export const useReviewsFilterStore = create<ReviewsFilterState>((set, get) => ({
   filters: empty(),
   sort: 'date-desc',

   setSort: (sort) => set({ sort }),

   setFilter: (type, ids) => set((state) => ({ filters: { ...state.filters, [type]: ids } })),

   toggleFilter: (type, id) =>
      set((state) => {
         const current = state.filters[type];
         const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
         return { filters: { ...state.filters, [type]: next } };
      }),

   clearFilters: () => set({ filters: empty() }),

   clearFilterType: (type) => set((state) => ({ filters: { ...state.filters, [type]: [] } })),

   hasActiveFilters: () => Object.values(get().filters).some((arr) => arr.length > 0),

   getActiveFiltersCount: () =>
      Object.values(get().filters).reduce((sum, arr) => sum + arr.length, 0),
}));
