'use client';

import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { DragSourceMonitor, useDrag, useDragLayer, useDrop } from 'react-dnd';
import { getEmptyImage } from 'react-dnd-html5-backend';

import { ContextMenu, ContextMenuTrigger } from '@/components/ui/context-menu';
import type { Finding } from '@/mock-data/findings';
import { AssigneeUser } from './assignee-user';
import { CheckTypeBadge, ConfidenceMeter, GroupBadge, ValueCompare } from './badges';
import { FindingContextMenu } from './finding-context-menu';
import { SeveritySelector } from './severity-selector';
import { VerdictSelector } from './verdict-selector';

export const FindingDragType = 'FINDING';

const passing = (verdictId: string) => verdictId === 'dat' || verdictId === 'da-duyet';

function CardBody({ finding }: { finding: Finding }) {
   return (
      <>
         <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
               <SeveritySelector severityId={finding.severityId} findingId={finding.id} />
               <span className="text-xs text-muted-foreground font-medium tabular">
                  {finding.ruleCode}
               </span>
            </div>
            <VerdictSelector verdictId={finding.verdictId} findingId={finding.id} />
         </div>

         <h3 className="text-sm font-semibold mb-2 line-clamp-2">{finding.title}</h3>

         <ValueCompare
            found={finding.found}
            expected={finding.expected}
            ok={passing(finding.verdictId)}
            className="mb-2.5"
         />

         <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-snug">
            {finding.aiNote}
         </p>

         <div className="flex flex-wrap items-center gap-1.5 mb-3 min-h-[1.5rem]">
            <CheckTypeBadge checkTypeId={finding.checkTypeId} />
            <GroupBadge groupId={finding.groupId} />
         </div>

         <div className="flex items-center justify-between mt-auto pt-2 gap-2">
            <ConfidenceMeter confidence={finding.confidence} />
            <span className="text-xs text-muted-foreground tabular">
               {finding.page ? `tr. ${finding.page}` : 'không có vị trí'}
            </span>
            <AssigneeUser user={finding.assignee} findingId={finding.id} />
         </div>
      </>
   );
}

export function CustomDragLayer() {
   const { itemType, isDragging, item, currentOffset } = useDragLayer((monitor) => ({
      item: monitor.getItem() as Finding,
      itemType: monitor.getItemType(),
      currentOffset: monitor.getSourceClientOffset(),
      isDragging: monitor.isDragging(),
   }));

   if (!isDragging || itemType !== FindingDragType || !currentOffset) return null;

   return (
      <div
         className="fixed pointer-events-none z-50 left-0 top-0"
         style={{
            transform: `translate(${currentOffset.x}px, ${currentOffset.y}px)`,
            width: '348px',
         }}
      >
         <div className="w-full p-3 bg-background rounded-md border border-border/50 overflow-hidden">
            <CardBody finding={item} />
         </div>
      </div>
   );
}

export function FindingCard({ finding }: { finding: Finding }) {
   const ref = useRef<HTMLDivElement>(null);

   const [{ isDragging }, drag, preview] = useDrag(() => ({
      type: FindingDragType,
      item: finding,
      collect: (monitor: DragSourceMonitor) => ({ isDragging: monitor.isDragging() }),
   }));

   useEffect(() => {
      preview(getEmptyImage(), { captureDraggingState: true });
   }, [preview]);

   const [, drop] = useDrop(() => ({ accept: FindingDragType }));

   drag(drop(ref));

   return (
      <ContextMenu>
         <ContextMenuTrigger asChild>
            <motion.div
               ref={ref}
               className="w-full p-3 bg-background rounded-md shadow-xs border border-border/50 cursor-default"
               layoutId={`finding-grid-${finding.id}`}
               style={{
                  opacity: isDragging ? 0.5 : 1,
                  cursor: isDragging ? 'grabbing' : 'default',
               }}
            >
               <CardBody finding={finding} />
            </motion.div>
         </ContextMenuTrigger>
         <FindingContextMenu finding={finding} />
      </ContextMenu>
   );
}
