import AllFindings from '@/components/common/findings/all-findings';
import FindingsHeader from '@/components/layout/headers/findings/header';
import MainLayout from '@/components/layout/main-layout';

export const metadata = { title: 'Kết quả tiêu chí' };

export default function FindingsPage() {
   return (
      <MainLayout header={<FindingsHeader />}>
         <AllFindings />
      </MainLayout>
   );
}
