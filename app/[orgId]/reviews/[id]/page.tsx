import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { Download, FileSpreadsheet } from 'lucide-react';

import { ReviewWorkspace } from '@/components/common/viewer/review-workspace';
import { TopBar } from '@/components/layout/headers/top-bar';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import { getHouseType } from '@/mock-data/criteria-groups';
import { getReview } from '@/mock-data/reviews';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
   const { id } = await params;
   const review = getReview(id);
   if (!review) notFound();

   // Hồ sơ chưa chạy xong thì không có gì để xem — đưa về màn hình tiến trình.
   if (review.status !== 'hoan-thanh') {
      redirect(`/${ORG_SLUG}/reviews/${review.id}/processing`);
   }

   const houseType = getHouseType(review.houseType);

   return (
      <MainLayout
         headersNumber={1}
         header={
            <TopBar
               title={review.code}
               subtitle={`${review.totalPages} trang · ${houseType?.name ?? ''} · CHTK 4 SAO`}
               showSearch={false}
               actions={
                  <>
                     <Button size="xs" variant="ghost">
                        <FileSpreadsheet className="size-3.5" />
                        <span className="hidden sm:inline">Xuất Excel</span>
                     </Button>
                     <Button size="xs" variant="secondary">
                        <Download className="size-3.5" />
                        <span className="hidden sm:inline">PDF đánh dấu</span>
                     </Button>
                     <Button size="xs" variant="ghost" asChild>
                        <Link href={`/${ORG_SLUG}/findings`}>Dạng danh sách</Link>
                     </Button>
                  </>
               }
            />
         }
      >
         <Suspense fallback={null}>
            <ReviewWorkspace review={review} />
         </Suspense>
      </MainLayout>
   );
}
