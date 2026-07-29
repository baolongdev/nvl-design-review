import { notFound } from 'next/navigation';

import { ProcessStepper } from '@/components/common/reviews/process-stepper';
import { TopBar } from '@/components/layout/headers/top-bar';
import MainLayout from '@/components/layout/main-layout';
import { getReview } from '@/mock-data/reviews';

export default async function ProcessingPage({ params }: { params: Promise<{ id: string }> }) {
   const { id } = await params;
   const review = getReview(id);
   if (!review) notFound();

   return (
      <MainLayout
         headersNumber={1}
         header={
            <TopBar
               title={`Đang thẩm định: ${review.code}`}
               subtitle={`${review.totalPages} trang`}
               showSearch={false}
            />
         }
      >
         <ProcessStepper review={review} />
      </MainLayout>
   );
}
