'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { ArrowRight, TriangleAlert } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { passRateTone } from '@/lib/review-utils';
import { chtkVersions } from '@/mock-data/criteria-groups';
import { actionableCount, passRate, totalChecked } from '@/mock-data/reviews';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { actionableVerdicts } from '@/mock-data/verdicts';
import { useFindingsStore } from '@/store/findings-store';
import { useReviewsStore } from '@/store/reviews-store';
import { FindingLine } from '../findings/finding-line';
import { ReviewLine } from '../reviews/review-line';
import { PassRateByGroup } from './pass-rate-by-group';
import { ReliabilityProfile } from './reliability-profile';
import { StatTile } from './stat-tile';

export default function Dashboard() {
   const reviews = useReviewsStore((s) => s.reviews);
   const findings = useFindingsStore((s) => s.findings);

   const done = useMemo(() => reviews.filter((rv) => rv.status === 'hoan-thanh'), [reviews]);

   const avgPassRate = useMemo(() => {
      if (!done.length) return 0;
      return Math.round(done.reduce((sum, rv) => sum + passRate(rv.stats), 0) / done.length);
   }, [done]);

   const totalCriteria = useMemo(
      () => done.reduce((sum, rv) => sum + totalChecked(rv.stats), 0),
      [done]
   );

   const todo = useMemo(() => done.reduce((sum, rv) => sum + actionableCount(rv.stats), 0), [done]);

   const needsAttention = useMemo(
      () =>
         findings
            .filter((f) => actionableVerdicts.includes(f.verdictId))
            .sort((a, b) => {
               const rank = (id: string) => (id === 'khong-dat' ? 0 : id === 'canh-bao' ? 1 : 2);
               return rank(a.verdictId) - rank(b.verdictId) || b.confidence - a.confidence;
            })
            .slice(0, 8),
      [findings]
   );

   const recent = useMemo(
      () =>
         reviews
            .slice()
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5),
      [reviews]
   );

   const activeChtk = chtkVersions.find((v) => v.available);
   const stuck = reviews.filter((rv) => rv.status === 'loi');

   return (
      <div className="space-y-5 p-5">
         {stuck.length > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/5 p-3.5">
               <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
               <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                     {stuck.length} hồ sơ dừng do không đọc được nội dung
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                     {stuck.map((rv) => rv.code).join(', ')} là bản scan, không có text layer. Cần
                     bật OCR hoặc yêu cầu TVTK nộp lại PDF vector.
                  </p>
               </div>
               <Button size="xs" variant="outline" asChild>
                  <Link href={`/${ORG_SLUG}/reviews/${stuck[0].id}/processing`}>Xử lý</Link>
               </Button>
            </div>
         )}

         <div data-tour="dashboard-stats" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
               label="Việc cần xử lý"
               value={todo}
               unit="tiêu chí"
               tone={todo > 0 ? 'destructive' : 'success'}
               hint="Không đạt, cảnh báo và các mục chờ người thẩm định quyết định."
            />
            <StatTile
               label="Tỷ lệ đạt trung bình"
               value={`${avgPassRate}%`}
               tone={passRateTone(avgPassRate)}
               hint="Tính trên số tiêu chí kết luận được, không gộp mục thiếu dữ liệu."
            />
            <StatTile
               label="Tiêu chí đã kiểm tra"
               value={totalCriteria}
               hint={`Trên ${done.length} hồ sơ đã thẩm định xong.`}
            />
            <StatTile
               label="Bộ tiêu chuẩn"
               value={activeChtk?.name.replace('CHTK ', '') ?? '—'}
               hint={`${activeChtk?.ruleCount ?? 0} tiêu chí đang áp dụng. Cấp 3 và 5 sao chưa có dữ liệu.`}
            />
         </div>

         <div className="grid gap-4 lg:grid-cols-2">
            <PassRateByGroup findings={findings} />
            <ReliabilityProfile findings={findings} />
         </div>

         <section
            data-tour="dashboard-pending"
            className="overflow-hidden rounded-xl border bg-card"
         >
            <header className="flex items-center justify-between border-b px-4 py-2.5">
               <div>
                  <h2 className="text-sm font-semibold">Cần xử lý trước</h2>
                  <p className="text-[11px] text-muted-foreground">
                     Xếp theo mức nghiêm trọng rồi tới độ tin cậy — chắc chắn sai thì làm trước.
                  </p>
               </div>
               <Button size="xs" variant="ghost" asChild>
                  <Link href={`/${ORG_SLUG}/findings`}>
                     Xem tất cả
                     <ArrowRight className="size-3.5" />
                  </Link>
               </Button>
            </header>
            {needsAttention.map((finding) => (
               <FindingLine key={finding.id} finding={finding} />
            ))}
            {needsAttention.length === 0 && (
               <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  Không còn tiêu chí nào cần xử lý.
               </p>
            )}
         </section>

         <section
            data-tour="dashboard-recent"
            className="overflow-hidden rounded-xl border bg-card"
         >
            <header className="flex items-center justify-between border-b px-4 py-2.5">
               <h2 className="text-sm font-semibold">Hồ sơ gần đây</h2>
               <Button size="xs" variant="ghost" asChild>
                  <Link href={`/${ORG_SLUG}/reviews`}>
                     Xem tất cả
                     <ArrowRight className="size-3.5" />
                  </Link>
               </Button>
            </header>
            {recent.map((review) => (
               <ReviewLine key={review.id} review={review} />
            ))}
         </section>
      </div>
   );
}
