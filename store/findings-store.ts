import {
   findings as seedFindings,
   groupFindingsByVerdict,
   type Finding,
} from '@/mock-data/findings';
import type { User } from '@/mock-data/users';
import { create } from 'zustand';

export interface FindingFilters {
   verdict: string[];
   severity: string[];
   group: string[];
   checkType: string[];
   assignee: string[];
   review: string[];
}

interface FindingsState {
   findings: Finding[];
   findingsByVerdict: Record<string, Finding[]>;

   getAllFindings: () => Finding[];
   getFindingById: (id: string) => Finding | undefined;
   getByReview: (reviewId: string) => Finding[];

   updateFinding: (id: string, patch: Partial<Finding>) => void;
   /** DMD xác nhận kết luận của AI — bước 4 của quy trình. */
   updateVerdict: (id: string, verdictId: string) => void;
   updateSeverity: (id: string, severityId: string) => void;
   updateAssignee: (id: string, assignee: User | null) => void;
   setHumanNote: (id: string, note: string) => void;

   searchFindings: (query: string) => Finding[];
   filterFindings: (filters: Partial<FindingFilters>, scopeReviewId?: string) => Finding[];
}

const reindex = (list: Finding[]) => ({
   findings: list,
   findingsByVerdict: groupFindingsByVerdict(list),
});

export const useFindingsStore = create<FindingsState>((set, get) => ({
   ...reindex(seedFindings),

   getAllFindings: () => get().findings,

   getFindingById: (id) => get().findings.find((f) => f.id === id),

   getByReview: (reviewId) => get().findings.filter((f) => f.reviewId === reviewId),

   updateFinding: (id, patch) => {
      set((state) => reindex(state.findings.map((f) => (f.id === id ? { ...f, ...patch } : f))));
   },

   updateVerdict: (id, verdictId) => get().updateFinding(id, { verdictId }),

   updateSeverity: (id, severityId) => get().updateFinding(id, { severityId }),

   updateAssignee: (id, assignee) => get().updateFinding(id, { assignee }),

   setHumanNote: (id, humanNote) => get().updateFinding(id, { humanNote }),

   searchFindings: (query) => {
      const q = query.trim().toLowerCase();
      if (!q) return get().findings;
      return get().findings.filter(
         (f) =>
            f.title.toLowerCase().includes(q) ||
            f.code.toLowerCase().includes(q) ||
            f.ruleCode.toLowerCase().includes(q) ||
            (f.found ?? '').toLowerCase().includes(q) ||
            f.aiNote.toLowerCase().includes(q)
      );
   },

   filterFindings: (filters, scopeReviewId) => {
      let list = get().findings;

      if (scopeReviewId) {
         list = list.filter((f) => f.reviewId === scopeReviewId);
      }
      if (filters.verdict?.length) {
         list = list.filter((f) => filters.verdict!.includes(f.verdictId));
      }
      if (filters.severity?.length) {
         list = list.filter((f) => filters.severity!.includes(f.severityId));
      }
      if (filters.group?.length) {
         list = list.filter((f) => filters.group!.includes(f.groupId));
      }
      if (filters.checkType?.length) {
         list = list.filter((f) => filters.checkType!.includes(f.checkTypeId));
      }
      if (filters.assignee?.length) {
         list = list.filter((f) =>
            f.assignee
               ? filters.assignee!.includes(f.assignee.id)
               : filters.assignee!.includes('unassigned')
         );
      }
      if (filters.review?.length) {
         list = list.filter((f) => filters.review!.includes(f.reviewId));
      }

      return list;
   },
}));
