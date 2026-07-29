import MainLayout from '@/components/layout/main-layout';
import Settings from '@/components/common/settings/settings';
import SettingsHeader from '@/components/layout/headers/settings/header';
import { accountItems, featuresItems } from '@/mock-data/sidebar-nav';

/**
 * Các mục cài đặt con hiện dùng chung một trang tổng quan. Giữ route để thanh
 * bên không dẫn tới 404, và hiển thị đúng tên mục trên header.
 */
export default async function SettingsSubPage({
   params,
}: {
   params: Promise<{ orgId: string; slug: string[] }>;
}) {
   const { orgId, slug } = await params;
   const url = `/${orgId}/settings/${slug.join('/')}`;
   const item = [...accountItems, ...featuresItems].find((entry) => entry.url === url);

   return (
      <MainLayout header={<SettingsHeader title={item?.name ?? 'Cài đặt'} />} headersNumber={1}>
         <Settings />
      </MainLayout>
   );
}
