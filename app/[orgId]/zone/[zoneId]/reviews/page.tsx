import { notFound } from 'next/navigation';

import ReviewsList from '@/components/common/reviews/reviews-list';
import ReviewsHeader from '@/components/layout/headers/reviews/header';
import MainLayout from '@/components/layout/main-layout';
import { getZone } from '@/mock-data/zones';

export default async function ZoneReviewsPage({ params }: { params: Promise<{ zoneId: string }> }) {
   const { zoneId } = await params;
   const zone = getZone(zoneId);
   if (!zone) notFound();

   return (
      <MainLayout header={<ReviewsHeader />}>
         <ReviewsList zoneId={zone.id} />
      </MainLayout>
   );
}
