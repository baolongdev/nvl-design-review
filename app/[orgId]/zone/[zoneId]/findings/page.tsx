import { notFound } from 'next/navigation';

import AllFindings from '@/components/common/findings/all-findings';
import FindingsHeader from '@/components/layout/headers/findings/header';
import MainLayout from '@/components/layout/main-layout';
import { getZone } from '@/mock-data/zones';

export default async function ZoneFindingsPage({
   params,
}: {
   params: Promise<{ zoneId: string }>;
}) {
   const { zoneId } = await params;
   const zone = getZone(zoneId);
   if (!zone) notFound();

   return (
      <MainLayout header={<FindingsHeader title={`Kết quả tiêu chí · ${zone.name}`} />}>
         <AllFindings />
      </MainLayout>
   );
}
