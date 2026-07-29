import ReviewsList from '@/components/common/reviews/reviews-list';
import ReviewsHeader from '@/components/layout/headers/reviews/header';
import MainLayout from '@/components/layout/main-layout';

export const metadata = { title: 'Hồ sơ thẩm định' };

export default function ReviewsPage() {
   return (
      <MainLayout header={<ReviewsHeader />}>
         <ReviewsList />
      </MainLayout>
   );
}
