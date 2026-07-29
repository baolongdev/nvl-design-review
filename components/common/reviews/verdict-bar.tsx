'use client';

import { cn } from '@/lib/utils';
import type { ReviewStats } from '@/mock-data/reviews';
import { totalChecked } from '@/mock-data/reviews';
import { verdictOrder, verdicts } from '@/mock-data/verdicts';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * Thanh tỷ lệ kết luận của một hồ sơ.
 *
 * Chọn thanh xếp chồng thay vì donut: ở kích thước nhỏ trong bảng danh sách,
 * mắt so sánh chiều dài chính xác hơn nhiều so với so sánh góc quạt.
 */
export function VerdictBar({
   stats,
   className,
   height = 'h-1.5',
   showLegend = false,
}: {
   stats: ReviewStats;
   className?: string;
   height?: string;
   showLegend?: boolean;
}) {
   const total = totalChecked(stats);
   if (total === 0) {
      return <div className={cn('w-full rounded-full bg-muted', height, className)} />;
   }

   const segments = verdictOrder
      .map((id) => ({
         verdict: verdicts.find((v) => v.id === id)!,
         count: stats[id as keyof ReviewStats] ?? 0,
      }))
      .filter((s) => s.count > 0);

   return (
      <div className={cn('w-full', className)}>
         <TooltipProvider delayDuration={150}>
            <div className={cn('flex w-full overflow-hidden rounded-full bg-muted', height)}>
               {segments.map(({ verdict, count }) => (
                  <Tooltip key={verdict.id}>
                     <TooltipTrigger asChild>
                        <div
                           className="h-full transition-opacity hover:opacity-80"
                           style={{
                              width: `${(count / total) * 100}%`,
                              backgroundColor: verdict.color,
                           }}
                        />
                     </TooltipTrigger>
                     <TooltipContent side="top">
                        {verdict.name}: {count} ({Math.round((count / total) * 100)}%)
                     </TooltipContent>
                  </Tooltip>
               ))}
            </div>
         </TooltipProvider>

         {showLegend && (
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
               {segments.map(({ verdict, count }) => (
                  <span
                     key={verdict.id}
                     className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
                  >
                     <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: verdict.color }}
                     />
                     {verdict.shortName}
                     <span className="font-medium text-foreground tabular">{count}</span>
                  </span>
               ))}
            </div>
         )}
      </div>
   );
}
