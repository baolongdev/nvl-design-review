import Members from '@/components/common/members/members';
import MembersHeader from '@/components/layout/headers/members/header';
import MainLayout from '@/components/layout/main-layout';

export const metadata = { title: 'Thành viên' };

export default function MembersPage() {
   return (
      <MainLayout header={<MembersHeader />}>
         <Members />
      </MainLayout>
   );
}
