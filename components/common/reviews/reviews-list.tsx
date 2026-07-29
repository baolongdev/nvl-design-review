'use client';

import { useMemo } from 'react';

import { actionableCount, passRate, type Review } from '@/mock-data/reviews';
import { useReviewsFilterStore } from '@/store/reviews-filter-store';
import { useReviewsStore } from '@/store/reviews-store';
import { useSearchStore } from '@/store/search-store';
import { reviewStatusMeta } from '@/lib/review-utils';
import { ReviewLine } from './review-line';

export default function ReviewsList({ zoneId }: { zoneId?: string }) {
   const { reviews, searchReviews } = useReviewsStore();
   const { filters, sort } = useReviewsFilterStore();
   const { isSearchOpen, searchQuery } = useSearchStore();

   const visible = useMemo(() => {
      let list = isSearchOpen && searchQuery.trim() ? searchReviews(searchQuery) : reviews;

      if (zoneId) list = list.filter((rv) => rv.zoneId === zoneId);
      if (filters.status.length) list = list.filter((rv) => filters.status.includes(rv.status));
      if (filters.zone.length) list = list.filter((rv) => filters.zone.includes(rv.zoneId));
      if (filters.houseType.length)
         list = list.filter((rv) => filters.houseType.includes(rv.houseType));

      const byDate = (a: Review, b: Review) =>
         new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

      return list.slice().sort((a, b) => {
         switch (sort) {
            case 'date-asc':
               return byDate(a, b);
            case 'code-asc':
               return a.code.localeCompare(b.code);
            case 'code-desc':
               return b.code.localeCompare(a.code);
            case 'passrate-asc':
               return passRate(a.stats) - passRate(b.stats);
            case 'passrate-desc':
               return passRate(b.stats) - passRate(a.stats);
            case 'actionable-desc':
               return actionableCount(b.stats) - actionableCount(a.stats);
            default:
               return byDate(b, a);
         }
      });
   }, [reviews, searchReviews, isSearchOpen, searchQuery, zoneId, filters, sort]);

   const grouped = useMemo(() => {
      const buckets: Record<string, Review[]> = {};
      for (const rv of visible) (buckets[rv.status] ||= []).push(rv);
      return buckets;
   }, [visible]);

   if (visible.length === 0) {
      return (
         <div className="flex h-full items-center justify-center p-8 text-center">
            <div>
               <p className="text-sm font-medium">Không có hồ sơ nào khớp</p>
               <p className="mt-1 text-xs text-muted-foreground">
                  Thử bỏ bớt bộ lọc, hoặc tải lên một bộ bản vẽ mới để bắt đầu thẩm định.
               </p>
            </div>
         </div>
      );
   }

   // Đang xử lý và lỗi luôn lên đầu — đó là những hồ sơ cần can thiệp ngay.
   const order = ['dang-xu-ly', 'loi', 'cho-xu-ly', 'hoan-thanh'] as const;

   return (
      <div className="w-full">
         {order
            .filter((status) => grouped[status]?.length)
            .map((status) => {
               const meta = reviewStatusMeta[status];
               return (
                  <section key={status}>
                     <div
                        className="sticky top-0 z-10 flex h-10 items-center gap-2 px-6"
                        style={{ backgroundColor: `${meta.color}0a` }}
                     >
                        <span
                           className="size-2.5 rounded-full"
                           style={{ backgroundColor: meta.color }}
                        />
                        <span className="text-sm font-medium">{meta.label}</span>
                        <span className="text-sm text-muted-foreground tabular">
                           {grouped[status].length}
                        </span>
                     </div>
                     {grouped[status].map((review) => (
                        <ReviewLine key={review.id} review={review} />
                     ))}
                  </section>
               );
            })}
      </div>
   );
}
