'use client';

import { useMemo } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import { cn } from '@/lib/utils';
import { checkTypes, criteriaGroups } from '@/mock-data/criteria-groups';
import type { Finding } from '@/mock-data/findings';
import { verdictOrder, verdicts } from '@/mock-data/verdicts';
import { useFilterStore } from '@/store/filter-store';
import { useFindingsStore } from '@/store/findings-store';
import { useGroupByStore } from '@/store/group-by-store';
import { useSearchStore } from '@/store/search-store';
import { useViewStore } from '@/store/view-store';
import { CustomDragLayer } from './finding-card';
import { GroupFindings, type FindingGroupMeta } from './group-findings';
import { FindingLine } from './finding-line';

/** Định nghĩa các nhóm hiển thị cho từng trục gom nhóm. */
function groupMetas(groupBy: 'verdict' | 'group' | 'checkType'): FindingGroupMeta[] {
   if (groupBy === 'group') {
      return criteriaGroups.map((g) => ({
         id: g.id,
         name: `${g.code}. ${g.name}`,
         color: g.color,
      }));
   }
   if (groupBy === 'checkType') {
      return checkTypes.map((c) => ({
         id: c.id,
         name: `Nhóm ${c.tier} — ${c.name}`,
         color: c.color,
         hint: `tin cậy ${c.expectedConfidence}`,
      }));
   }
   return verdictOrder.map((id) => {
      const v = verdicts.find((item) => item.id === id)!;
      return {
         id: v.id,
         name: v.name,
         color: v.color,
         icon: v.icon,
         droppableVerdictId: v.id,
      };
   });
}

const keyOf = (finding: Finding, groupBy: 'verdict' | 'group' | 'checkType') =>
   groupBy === 'group'
      ? finding.groupId
      : groupBy === 'checkType'
        ? finding.checkTypeId
        : finding.verdictId;

export default function AllFindings({ reviewId }: { reviewId?: string }) {
   const { isSearchOpen, searchQuery } = useSearchStore();
   const { viewType } = useViewStore();
   const { groupBy } = useGroupByStore();
   const { filters, hasActiveFilters } = useFilterStore();
   const { findings, filterFindings, searchFindings } = useFindingsStore();

   const isGrid = viewType === 'grid';
   const isSearching = isSearchOpen && searchQuery.trim() !== '';

   const visible = useMemo(() => {
      if (isSearching) {
         const found = searchFindings(searchQuery);
         return reviewId ? found.filter((f) => f.reviewId === reviewId) : found;
      }
      if (hasActiveFilters()) return filterFindings(filters, reviewId);
      return reviewId ? findings.filter((f) => f.reviewId === reviewId) : findings;
   }, [
      isSearching,
      searchQuery,
      searchFindings,
      hasActiveFilters,
      filters,
      filterFindings,
      findings,
      reviewId,
   ]);

   const metas = useMemo(() => groupMetas(groupBy), [groupBy]);

   const buckets = useMemo(() => {
      const result: Record<string, Finding[]> = {};
      for (const meta of metas) result[meta.id] = [];
      for (const finding of visible) {
         const key = keyOf(finding, groupBy);
         (result[key] ||= []).push(finding);
      }
      return result;
   }, [metas, visible, groupBy]);

   if (isSearching) {
      return (
         <div className="w-full h-full">
            <div className="px-6 py-3 text-xs text-muted-foreground border-b">
               {visible.length} kết quả cho “{searchQuery}”
            </div>
            {visible.map((finding) => (
               <FindingLine key={finding.id} finding={finding} scopeReviewId={reviewId} />
            ))}
            {visible.length === 0 && (
               <p className="px-6 py-8 text-sm text-muted-foreground">
                  Không tìm thấy tiêu chí nào khớp.
               </p>
            )}
         </div>
      );
   }

   return (
      <div className={cn('w-full h-full', isGrid && 'overflow-x-auto')}>
         <DndProvider backend={HTML5Backend}>
            <CustomDragLayer />
            <div className={cn(isGrid && 'flex h-full gap-3 px-2 py-2 min-w-max')}>
               {metas.map((meta) => (
                  <GroupFindings
                     key={meta.id}
                     meta={meta}
                     findings={buckets[meta.id] ?? []}
                     count={buckets[meta.id]?.length ?? 0}
                     scopeReviewId={reviewId}
                  />
               ))}
            </div>
         </DndProvider>
      </div>
   );
}
