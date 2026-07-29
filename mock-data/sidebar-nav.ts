import {
   Bell,
   Building2,
   FileSearch,
   FileStack,
   Gauge,
   KeyRound,
   LayoutTemplate,
   ListChecks,
   Plug,
   Ruler,
   Settings,
   ShieldCheck,
   SlidersHorizontal,
   UserRound,
   Users,
} from 'lucide-react';

/** Slug tổ chức dùng trong route `/[orgId]/...`. */
export const ORG_SLUG = 'nvlg';

const at = (path: string) => `/${ORG_SLUG}${path}`;

export const inboxItems = [
   { name: 'Hộp thư', url: at('/inbox'), icon: Bell },
   { name: 'Việc của tôi', url: at('/findings?assignee=me'), icon: ListChecks },
];

export const workspaceItems = [
   { name: 'Bảng điều khiển', url: at('/dashboard'), icon: Gauge },
   { name: 'Hồ sơ thẩm định', url: at('/reviews'), icon: FileStack },
   { name: 'Kết quả tiêu chí', url: at('/findings'), icon: FileSearch },
   { name: 'Tiêu chuẩn CHTK', url: at('/rules'), icon: Ruler },
   { name: 'Phân khu', url: at('/zones'), icon: Building2 },
   { name: 'Thành viên', url: at('/members'), icon: Users },
];

export const accountItems = [
   { name: 'Tài khoản', url: at('/settings/account'), icon: UserRound },
   { name: 'Tuỳ chọn hiển thị', url: at('/settings/preferences'), icon: SlidersHorizontal },
   { name: 'Thông báo', url: at('/settings/notifications'), icon: Bell },
   { name: 'Bảo mật & truy cập', url: at('/settings/security'), icon: KeyRound },
];

export const featuresItems = [
   { name: 'Bộ tiêu chuẩn CHTK', url: at('/settings/chtk'), icon: Ruler },
   { name: 'Loại sản phẩm nhà', url: at('/settings/house-types'), icon: Building2 },
   { name: 'Ngưỡng độ tin cậy', url: at('/settings/confidence'), icon: ShieldCheck },
   { name: 'Mẫu báo cáo', url: at('/settings/templates'), icon: LayoutTemplate },
   { name: 'Tích hợp ACC / Autodesk', url: at('/settings/integrations'), icon: Plug },
   { name: 'Cấu hình chung', url: at('/settings/general'), icon: Settings },
];
