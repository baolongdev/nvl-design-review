'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import { FileText, TriangleAlert } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { passRateTone, reviewStatusMeta } from '@/lib/review-utils';
import { getHouseType } from '@/mock-data/criteria-groups';
import { actionableCount, passRate, type Review } from '@/mock-data/reviews';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { getUser } from '@/mock-data/users';
import { getZone } from '@/mock-data/zones';
import { VerdictBar } from './verdict-bar';

const toneText = {
   success: 'text-success',
   warning: 'text-warning',
   destructive: 'text-destructive',
} as const;

export function ReviewLine({ review }: { review: Review }) {
   const zone = getZone(review.zoneId);
   const houseType = getHouseType(review.houseType);
   const reviewer = getUser(review.reviewerId);
   const status = reviewStatusMeta[review.status];
   const StatusIcon = status.icon;

   const done = review.status === 'hoan-thanh';
   const rate = done ? passRate(review.stats) : null;
   const todo = done ? actionableCount(review.stats) : 0;

   const href =
      review.status === 'dang-xu-ly'
         ? `/${ORG_SLUG}/reviews/${review.id}/processing`
         : `/${ORG_SLUG}/reviews/${review.id}`;

   return (
      <Link
         href={href}
         className="w-full flex items-center gap-3 h-14 px-6 hover:bg-sidebar/50 border-b last:border-b-0"
      >
         <StatusIcon
            className={cn('size-4 shrink-0', review.status === 'dang-xu-ly' && 'animate-spin')}
            style={{ color: status.color }}
         />

         <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
               <span className="text-sm font-semibold truncate">{review.code}</span>
               <span className="text-xs text-muted-foreground truncate hidden md:inline">
                  {review.name}
               </span>
               {!review.isVector && (
                  <TooltipProvider delayDuration={200}>
                     <Tooltip>
                        <TooltipTrigger asChild>
                           <TriangleAlert className="size-3.5 shrink-0 text-warning" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-64">
                           File là bản scan, không có text layer. Phải bật OCR hoặc yêu cầu TVTK nộp
                           lại PDF vector.
                        </TooltipContent>
                     </Tooltip>
                  </TooltipProvider>
               )}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
               <span className="inline-flex items-center gap-1 tabular">
                  <FileText className="size-3" />
                  {review.totalPages} trang
               </span>
               {zone && <span className="hidden sm:inline">· {zone.name}</span>}
               {houseType && <span className="hidden lg:inline">· {houseType.name}</span>}
            </div>
         </div>

         <div className="hidden md:block w-40 shrink-0">
            {done ? (
               <VerdictBar stats={review.stats} />
            ) : review.status === 'dang-xu-ly' ? (
               <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                     className="h-full rounded-full bg-primary transition-all"
                     style={{ width: `${review.progress}%` }}
                  />
               </div>
            ) : null}
         </div>

         {/* Số việc cần xử lý đứng trước tỷ lệ đạt: đó mới là thứ quyết định hôm nay làm gì. */}
         <div className="w-24 shrink-0 text-right hidden sm:block">
            {done ? (
               todo > 0 ? (
                  <span className="text-xs font-medium text-destructive tabular">
                     {todo} cần xử lý
                  </span>
               ) : (
                  <span className="text-xs text-success">Không còn việc</span>
               )
            ) : (
               <span className="text-xs text-muted-foreground tabular">
                  {review.status === 'dang-xu-ly' ? `${review.progress}%` : status.label}
               </span>
            )}
         </div>

         <div className="w-12 shrink-0 text-right">
            {rate !== null ? (
               <span className={cn('text-sm font-semibold tabular', toneText[passRateTone(rate)])}>
                  {rate}%
               </span>
            ) : (
               <span className="text-sm text-muted-foreground">—</span>
            )}
         </div>

         <span className="hidden lg:inline text-xs text-muted-foreground shrink-0 w-12 text-right tabular">
            {format(new Date(review.createdAt), 'dd/MM')}
         </span>

         {reviewer && (
            <Avatar className="size-6 shrink-0">
               <AvatarImage src={reviewer.avatarUrl} alt={reviewer.fullName} />
               <AvatarFallback>{reviewer.fullName[0]}</AvatarFallback>
            </Avatar>
         )}
      </Link>
   );
}
