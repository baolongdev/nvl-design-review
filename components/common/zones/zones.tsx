'use client';

import Link from 'next/link';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { passRateTone } from '@/lib/review-utils';
import { getHouseType } from '@/mock-data/criteria-groups';
import { actionableCount, passRate } from '@/mock-data/reviews';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { zones } from '@/mock-data/zones';
import { useReviewsStore } from '@/store/reviews-store';
import { useSearchStore } from '@/store/search-store';
import { VerdictBar } from '../reviews/verdict-bar';

const toneText = {
   success: 'text-success',
   warning: 'text-warning',
   destructive: 'text-destructive',
} as const;

export default function Zones() {
   const reviews = useReviewsStore((s) => s.reviews);
   const { isSearchOpen, searchQuery } = useSearchStore();

   const rows = useMemo(() => {
      const q = isSearchOpen ? searchQuery.trim().toLowerCase() : '';

      return zones
         .filter((zone) => !q || zone.fullName.toLowerCase().includes(q))
         .map((zone) => {
            const zoneReviews = reviews.filter((rv) => rv.zoneId === zone.id);
            const done = zoneReviews.filter((rv) => rv.status === 'hoan-thanh');

            const rate = done.length
               ? Math.round(done.reduce((sum, rv) => sum + passRate(rv.stats), 0) / done.length)
               : null;

            const todo = done.reduce((sum, rv) => sum + actionableCount(rv.stats), 0);

            // Cộng dồn thống kê để vẽ một thanh tỷ lệ chung cho cả phân khu.
            const stats = done.reduce(
               (acc, rv) => {
                  for (const key of Object.keys(acc) as (keyof typeof acc)[]) {
                     acc[key] += rv.stats[key];
                  }
                  return acc;
               },
               {
                  'dat': 0,
                  'khong-dat': 0,
                  'canh-bao': 0,
                  'cho-duyet': 0,
                  'khong-xac-dinh': 0,
                  'da-duyet': 0,
               }
            );

            return { zone, count: zoneReviews.length, rate, todo, stats };
         });
   }, [reviews, isSearchOpen, searchQuery]);

   return (
      <div className="w-full">
         <div className="bg-container sticky top-0 z-10 flex items-center border-b px-6 py-1.5 text-xs text-muted-foreground">
            <div className="w-[45%] md:w-[32%]">Phân khu</div>
            <div className="hidden md:block w-[16%]">Loại nhà chủ đạo</div>
            <div className="w-[20%] md:w-[12%] text-right">Hồ sơ</div>
            <div className="hidden lg:block w-[18%] px-3">Tỷ lệ kết luận</div>
            <div className="w-[20%] md:w-[12%] text-right">Cần xử lý</div>
            <div className="w-[15%] md:w-[10%] text-right">Đạt</div>
         </div>

         {rows.map(({ zone, count, rate, todo, stats }) => (
            <Link
               key={zone.id}
               href={`/${ORG_SLUG}/zone/${zone.id}/reviews`}
               className="flex items-center border-b px-6 py-3 text-sm hover:bg-sidebar/50 last:border-b-0"
            >
               <div className="flex w-[45%] items-center gap-2.5 md:w-[32%]">
                  <div
                     className="flex size-8 shrink-0 items-center justify-center rounded-md"
                     style={{ backgroundColor: `${zone.color}1a`, color: zone.color }}
                  >
                     <zone.icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                     <div className="flex items-center gap-1.5">
                        <span className="truncate font-medium">{zone.name}</span>
                        {!zone.joined && (
                           <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                              chưa tham gia
                           </span>
                        )}
                     </div>
                     <p className="truncate text-xs text-muted-foreground">
                        {zone.memberIds.length} thành viên
                     </p>
                  </div>
               </div>

               <div className="hidden w-[16%] text-xs text-muted-foreground md:block">
                  {getHouseType(zone.primaryHouseType)?.name ?? '—'}
               </div>

               <div className="w-[20%] text-right text-xs tabular md:w-[12%]">{count}</div>

               <div className="hidden w-[18%] px-3 lg:block">
                  <VerdictBar stats={stats} />
               </div>

               <div className="w-[20%] text-right text-xs md:w-[12%]">
                  {todo > 0 ? (
                     <span className="font-medium text-destructive tabular">{todo}</span>
                  ) : (
                     <span className="text-muted-foreground">—</span>
                  )}
               </div>

               <div className="w-[15%] text-right md:w-[10%]">
                  {rate !== null ? (
                     <span
                        className={cn(
                           'text-sm font-semibold tabular',
                           toneText[passRateTone(rate)]
                        )}
                     >
                        {rate}%
                     </span>
                  ) : (
                     <span className="text-sm text-muted-foreground">—</span>
                  )}
               </div>
            </Link>
         ))}

         {rows.length === 0 && (
            <p className="px-6 py-8 text-center text-sm text-muted-foreground">
               Không có phân khu nào khớp.
            </p>
         )}
      </div>
   );
}

export { Button };
