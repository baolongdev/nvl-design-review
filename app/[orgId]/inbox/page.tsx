import Inbox from '@/components/common/notifications/inbox';
import { TopBar } from '@/components/layout/headers/top-bar';
import MainLayout from '@/components/layout/main-layout';

export const metadata = { title: 'Hộp thư' };

export default function InboxPage() {
   return (
      <MainLayout headersNumber={1} header={<TopBar title="Hộp thư" showSearch={false} />}>
         <Inbox />
      </MainLayout>
   );
}
