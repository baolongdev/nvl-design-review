'use client';

import { cn } from '@/lib/utils';
import { confidenceTone, formatConfidence } from '@/lib/review-utils';
import { getCheckType, getCriteriaGroup } from '@/mock-data/criteria-groups';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

/** Nhãn nhóm tiêu chí CHTK (1–5). */
export function GroupBadge({ groupId, className }: { groupId: string; className?: string }) {
   const group = getCriteriaGroup(groupId);
   if (!group) return null;

   return (
      <span
         className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
            className
         )}
         style={{ borderColor: `${group.color}40`, color: group.color }}
      >
         <span className="size-1.5 rounded-full" style={{ backgroundColor: group.color }} />
         {group.shortName}
      </span>
   );
}

/**
 * Nhãn loại kiểm tra (A/B/C/D).
 *
 * Đây là tín hiệu quan trọng nhất trên một dòng kết quả: nó nói cho người
 * thẩm định biết kết luận này đến từ phép đo trực tiếp hay từ suy đoán.
 */
export function CheckTypeBadge({
   checkTypeId,
   className,
}: {
   checkTypeId: string;
   className?: string;
}) {
   const type = getCheckType(checkTypeId);
   if (!type) return null;

   return (
      <TooltipProvider delayDuration={200}>
         <Tooltip>
            <TooltipTrigger asChild>
               <span
                  className={cn(
                     'inline-flex size-5 items-center justify-center rounded text-[10px] font-bold',
                     className
                  )}
                  style={{ backgroundColor: `${type.color}1f`, color: type.color }}
               >
                  {type.tier}
               </span>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-72">
               <p className="font-medium">
                  Nhóm {type.tier} — {type.name}
               </p>
               <p className="mt-1 text-xs opacity-80">{type.method}</p>
               <p className="mt-1 text-xs opacity-80">
                  Độ tin cậy kỳ vọng: {type.expectedConfidence}
               </p>
            </TooltipContent>
         </Tooltip>
      </TooltipProvider>
   );
}

const toneClass = {
   success: 'text-success',
   warning: 'text-warning',
   destructive: 'text-destructive',
} as const;

/** Thanh đo độ tin cậy — con số trần trụi khó đọc lướt, nên kèm thanh màu. */
export function ConfidenceMeter({
   confidence,
   className,
   showLabel = true,
}: {
   confidence: number;
   className?: string;
   showLabel?: boolean;
}) {
   const tone = confidenceTone(confidence);
   const bar = {
      success: 'bg-success',
      warning: 'bg-warning',
      destructive: 'bg-destructive',
   }[tone];

   return (
      <TooltipProvider delayDuration={200}>
         <Tooltip>
            <TooltipTrigger asChild>
               <span className={cn('inline-flex items-center gap-1.5', className)}>
                  <span className="relative h-1 w-8 overflow-hidden rounded-full bg-muted">
                     <span
                        className={cn('absolute inset-y-0 left-0 rounded-full', bar)}
                        style={{ width: `${Math.round(confidence * 100)}%` }}
                     />
                  </span>
                  {showLabel && (
                     <span className={cn('text-[11px] tabular', toneClass[tone])}>
                        {formatConfidence(confidence)}
                     </span>
                  )}
               </span>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-64">
               Độ tin cậy của phép trích xuất: {formatConfidence(confidence)}.
               {confidence < 0.6 && ' Dưới 60% — cần người kiểm tra lại trên bản vẽ.'}
            </TooltipContent>
         </Tooltip>
      </TooltipProvider>
   );
}

/**
 * Cặp giá trị "tìm được → yêu cầu". Dùng font mono vì đây là số liệu kỹ thuật;
 * căn chữ số đều nhau giúp quét nhanh cả cột.
 */
export function ValueCompare({
   found,
   expected,
   ok,
   className,
}: {
   found: string | null;
   expected: string;
   ok: boolean;
   className?: string;
}) {
   return (
      <span className={cn('inline-flex items-center gap-1.5 font-mono text-[11px]', className)}>
         <span
            className={cn(
               'rounded px-1.5 py-0.5 tabular',
               found === null
                  ? 'bg-muted text-muted-foreground italic'
                  : ok
                    ? 'bg-success/10 text-success'
                    : 'bg-destructive/10 text-destructive'
            )}
         >
            {found ?? 'không tìm thấy'}
         </span>
         <span className="text-muted-foreground">/</span>
         <span className="rounded bg-muted px-1.5 py-0.5 text-muted-foreground tabular">
            {expected}
         </span>
      </span>
   );
}
