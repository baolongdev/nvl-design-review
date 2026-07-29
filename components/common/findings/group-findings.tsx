'use client';

import { FC, useRef } from 'react';
import { useDrop } from 'react-dnd';
import { AnimatePresence, motion } from 'motion/react';

import { cn } from '@/lib/utils';
import type { Finding } from '@/mock-data/findings';
import { sortFindingsBySeverity } from '@/mock-data/findings';
import { useFindingsStore } from '@/store/findings-store';
import { useViewStore } from '@/store/view-store';
import { FindingCard, FindingDragType } from './finding-card';
import { FindingLine } from './finding-line';

export interface FindingGroupMeta {
   id: string;
   name: string;
   color: string;
   icon?: React.FC;
   /** Chú thích ngắn hiện cạnh tiêu đề nhóm — ví dụ độ tin cậy kỳ vọng của nhóm A/B/C/D. */
   hint?: string;
   /** Chỉ nhóm theo kết luận mới cho phép kéo thả để đổi kết luận. */
   droppableVerdictId?: string;
}

interface GroupFindingsProps {
   meta: FindingGroupMeta;
   findings: Finding[];
   count: number;
   scopeReviewId?: string;
}

export function GroupFindings({ meta, findings, count, scopeReviewId }: GroupFindingsProps) {
   const { viewType } = useViewStore();
   const isGrid = viewType === 'grid';
   const sorted = sortFindingsBySeverity(findings);
   const Icon = meta.icon;

   return (
      <div
         className={cn(
            isGrid ? 'overflow-hidden rounded-md h-full flex-shrink-0 w-[348px] flex flex-col' : ''
         )}
      >
         <div
            className={cn(
               'sticky top-0 z-10 bg-container w-full',
               isGrid ? 'rounded-t-md h-[50px]' : 'h-10'
            )}
         >
            <div
               className={cn(
                  'w-full h-full flex items-center justify-between',
                  isGrid ? 'px-3' : 'px-6'
               )}
               style={{ backgroundColor: isGrid ? `${meta.color}12` : `${meta.color}0a` }}
            >
               <div className="flex items-center gap-2 min-w-0">
                  {Icon ? (
                     <Icon />
                  ) : (
                     <span
                        className="size-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.color }}
                     />
                  )}
                  <span className="text-sm font-medium truncate">{meta.name}</span>
                  <span className="text-sm text-muted-foreground tabular">{count}</span>
               </div>
               {meta.hint && (
                  <span className="text-[11px] text-muted-foreground shrink-0 hidden sm:inline">
                     {meta.hint}
                  </span>
               )}
            </div>
         </div>

         {isGrid ? (
            <FindingCardList
               findings={sorted}
               droppableVerdictId={meta.droppableVerdictId}
               groupName={meta.name}
            />
         ) : (
            <div className="space-y-0">
               {sorted.map((finding) => (
                  <FindingLine
                     key={finding.id}
                     finding={finding}
                     layoutId
                     scopeReviewId={scopeReviewId}
                  />
               ))}
               {sorted.length === 0 && (
                  <p className="px-6 py-4 text-xs text-muted-foreground">
                     Không có tiêu chí nào trong nhóm này.
                  </p>
               )}
            </div>
         )}
      </div>
   );
}

const FindingCardList: FC<{
   findings: Finding[];
   droppableVerdictId?: string;
   groupName: string;
}> = ({ findings, droppableVerdictId, groupName }) => {
   const ref = useRef<HTMLDivElement>(null);
   const { updateVerdict } = useFindingsStore();

   const [{ isOver }, drop] = useDrop(
      () => ({
         accept: FindingDragType,
         canDrop: () => Boolean(droppableVerdictId),
         drop(item: Finding, monitor) {
            if (!droppableVerdictId) return;
            if (monitor.didDrop() && item.verdictId !== droppableVerdictId) {
               updateVerdict(item.id, droppableVerdictId);
            }
         },
         collect: (monitor) => ({ isOver: !!monitor.isOver() && !!droppableVerdictId }),
      }),
      [droppableVerdictId, updateVerdict]
   );
   drop(ref);

   return (
      <div ref={ref} className="flex-1 h-full overflow-y-auto p-2 space-y-2 bg-muted/40 relative">
         <AnimatePresence>
            {isOver && (
               <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.1 }}
                  className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none bg-background/90"
               >
                  <div className="bg-background border rounded-md p-3 shadow-md max-w-[90%]">
                     <p className="text-sm font-medium text-center">
                        Đổi kết luận sang “{groupName}”
                     </p>
                  </div>
               </motion.div>
            )}
         </AnimatePresence>
         {findings.map((finding) => (
            <FindingCard key={finding.id} finding={finding} />
         ))}
         {findings.length === 0 && (
            <p className="p-3 text-xs text-muted-foreground">Chưa có tiêu chí nào.</p>
         )}
      </div>
   );
};
