import RulesTable from '@/components/common/rules/rules-table';
import RulesHeader from '@/components/layout/headers/rules/header';
import MainLayout from '@/components/layout/main-layout';

export const metadata = { title: 'Tiêu chuẩn CHTK' };

export default function RulesPage() {
   return (
      <MainLayout header={<RulesHeader />}>
         <RulesTable />
      </MainLayout>
   );
}
