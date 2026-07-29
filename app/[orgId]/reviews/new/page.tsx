import { UploadForm } from '@/components/common/reviews/upload-form';
import { TopBar } from '@/components/layout/headers/top-bar';
import MainLayout from '@/components/layout/main-layout';

export const metadata = { title: 'Thẩm định hồ sơ mới' };

export default function NewReviewPage() {
   return (
      <MainLayout
         headersNumber={1}
         header={<TopBar title="Thẩm định hồ sơ mới" showSearch={false} />}
      >
         <UploadForm />
      </MainLayout>
   );
}
