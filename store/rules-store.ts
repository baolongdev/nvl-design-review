import { chtkRules as seedRules, type ChtkRule } from '@/mock-data/chtk-rules';
import { create } from 'zustand';

export type RulesSort = 'code-asc' | 'code-desc' | 'name-asc' | 'name-desc' | 'group-asc';

export interface RulesFilters {
   group: string[];
   checkType: string[];
   houseType: string[];
   ruleType: string[];
}

interface RulesState {
   rules: ChtkRule[];
   query: string;
   sort: RulesSort;
   filters: RulesFilters;

   setQuery: (query: string) => void;
   setSort: (sort: RulesSort) => void;
   toggleFilter: (type: keyof RulesFilters, id: string) => void;
   clearFilterType: (type: keyof RulesFilters) => void;
   clearFilters: () => void;
   hasActiveFilters: () => boolean;
   getActiveFiltersCount: () => number;

   addRule: (rule: ChtkRule) => void;
   updateRule: (id: string, patch: Partial<ChtkRule>) => void;
   toggleActive: (id: string) => void;
   deleteRule: (id: string) => void;

   /** Danh sách rule sau khi áp dụng tìm kiếm + bộ lọc + sắp xếp. */
   visibleRules: () => ChtkRule[];
}

const emptyFilters = (): RulesFilters => ({
   group: [],
   checkType: [],
   houseType: [],
   ruleType: [],
});

const compareCode = (a: string, b: string) =>
   a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });

export const useRulesStore = create<RulesState>((set, get) => ({
   rules: seedRules,
   query: '',
   sort: 'code-asc',
   filters: emptyFilters(),

   setQuery: (query) => set({ query }),
   setSort: (sort) => set({ sort }),

   toggleFilter: (type, id) => {
      set((state) => {
         const current = state.filters[type];
         const next = current.includes(id)
            ? current.filter((item) => item !== id)
            : [...current, id];
         return { filters: { ...state.filters, [type]: next } };
      });
   },

   clearFilterType: (type) => {
      set((state) => ({ filters: { ...state.filters, [type]: [] } }));
   },

   clearFilters: () => set({ filters: emptyFilters() }),

   hasActiveFilters: () => Object.values(get().filters).some((arr) => arr.length > 0),

   getActiveFiltersCount: () =>
      Object.values(get().filters).reduce((sum, arr) => sum + arr.length, 0),

   addRule: (rule) => set((state) => ({ rules: [...state.rules, rule] })),

   updateRule: (id, patch) => {
      set((state) => ({
         rules: state.rules.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)),
      }));
   },

   toggleActive: (id) => {
      set((state) => ({
         rules: state.rules.map((rule) =>
            rule.id === id ? { ...rule, active: !rule.active } : rule
         ),
      }));
   },

   deleteRule: (id) => set((state) => ({ rules: state.rules.filter((rule) => rule.id !== id) })),

   visibleRules: () => {
      const { rules, query, filters, sort } = get();
      const q = query.trim().toLowerCase();

      let list = rules.filter((rule) => {
         if (q) {
            const haystack = `${rule.code} ${rule.name} ${rule.note ?? ''} ${rule.searchKeywords.join(' ')}`;
            if (!haystack.toLowerCase().includes(q)) return false;
         }
         if (filters.group.length && !filters.group.includes(rule.groupId)) return false;
         if (filters.checkType.length && !filters.checkType.includes(rule.checkTypeId))
            return false;
         if (filters.ruleType.length && !filters.ruleType.includes(rule.ruleType)) return false;
         if (filters.houseType.length) {
            // Rule không giới hạn loại nhà thì áp dụng cho mọi loại — luôn khớp.
            const matches =
               rule.appliesTo.length === 0 ||
               rule.appliesTo.some((h) => filters.houseType.includes(h));
            if (!matches) return false;
         }
         return true;
      });

      list = list.slice().sort((a, b) => {
         switch (sort) {
            case 'code-desc':
               return compareCode(b.code, a.code);
            case 'name-asc':
               return a.name.localeCompare(b.name, 'vi');
            case 'name-desc':
               return b.name.localeCompare(a.name, 'vi');
            case 'group-asc':
               return a.groupId.localeCompare(b.groupId) || compareCode(a.code, b.code);
            default:
               return compareCode(a.code, b.code);
         }
      });

      return list;
   },
}));
