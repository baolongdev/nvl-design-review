import Zones from '@/components/common/zones/zones';
import ZonesHeader from '@/components/layout/headers/zones/header';
import MainLayout from '@/components/layout/main-layout';

export const metadata = { title: 'Phân khu' };

export default function ZonesPage() {
   return (
      <MainLayout headersNumber={1} header={<ZonesHeader />}>
         <Zones />
      </MainLayout>
   );
}
