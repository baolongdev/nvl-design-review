import MainLayout from '@/components/layout/main-layout';
import Settings from '@/components/common/settings/settings';
import SettingsHeader from '@/components/layout/headers/settings/header';

export const metadata = { title: 'Cấu hình hệ thống' };

export default function SettingsPage() {
   return (
      <MainLayout header={<SettingsHeader />} headersNumber={1}>
         <Settings />
      </MainLayout>
   );
}
