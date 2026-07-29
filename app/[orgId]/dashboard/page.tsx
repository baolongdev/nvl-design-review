import Dashboard from '@/components/common/dashboard/dashboard';
import { IntroTour } from '@/components/common/layout/intro-tour';
import { TopBar } from '@/components/layout/headers/top-bar';
import MainLayout from '@/components/layout/main-layout';

export const metadata = { title: 'Bảng điều khiển' };

export default function DashboardPage() {
   return (
      <MainLayout
         headersNumber={1}
         header={
            <TopBar
               title="Bảng điều khiển"
               subtitle="Tổng quan thẩm định theo CHTK 4 SAO"
               showSearch={false}
            />
         }
      >
         <IntroTour autoStart />
         <Dashboard />
      </MainLayout>
   );
}
