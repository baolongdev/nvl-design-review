import { getReview } from './reviews';
import { findings, type Finding } from './findings';
import { getUser, type User } from './users';

export type NotificationType =
   | 'ai-hoan-thanh' // AI chạy xong một hồ sơ
   | 'ai-loi' // Pipeline lỗi (ví dụ PDF scan, thiếu text layer)
   | 'giao-viec' // Gán tiêu chí cho người xử lý
   | 'binh-luan' // Bình luận trên một tiêu chí
   | 'nhac-den' // Được nhắc tên
   | 'da-duyet' // DMD xác nhận kết luận
   | 'mo-lai' // Mở lại tiêu chí đã đóng
   | 'nop-ho-so'; // TVTK nộp hồ sơ mới

export interface NotificationItem {
   id: string;
   type: NotificationType;
   /** Tiêu đề ngắn hiển thị ở dòng đầu. */
   title: string;
   content: string;
   actor: User;
   reviewId: string;
   findingId?: string;
   timestamp: string;
   read: boolean;
}

const f = (id: string): Finding | undefined => findings.find((x) => x.id === id);

const firstOf = (reviewId: string, verdictId: string): Finding | undefined =>
   findings.find((x) => x.reviewId === reviewId && x.verdictId === verdictId);

const raw: Array<Omit<NotificationItem, 'actor'> & { actorId: string }> = [
   {
      id: 'n-1',
      type: 'ai-loi',
      title: 'SH2-03 — không đọc được text layer',
      content:
         'Pipeline dừng ở bước trích xuất: file là bản scan, không có text layer. Cần bật OCR hoặc yêu cầu TVTK nộp lại PDF vector.',
      actorId: 'khue',
      reviewId: 'rv-06',
      timestamp: '2026-07-29T07:33:00+07:00',
      read: false,
   },
   {
      id: 'n-2',
      type: 'nop-ho-so',
      title: 'TV-12 — hồ sơ mới được nộp',
      content: 'Đỗ Minh Tuấn đã nộp TV-12_MatDung_R02.pdf (52 trang). Hệ thống đang thẩm định.',
      actorId: 'tuan',
      reviewId: 'rv-03',
      timestamp: '2026-07-29T08:05:00+07:00',
      read: false,
   },
   {
      id: 'n-3',
      type: 'ai-hoan-thanh',
      title: 'PN2-DN-01 — thẩm định xong',
      content:
         'Đã kiểm tra 52 tiêu chí trên 48 trang trong 51 giây. 13 tiêu chí không đạt, 5 cảnh báo, 4 cần người quyết định.',
      actorId: 'khue',
      reviewId: 'rv-01',
      timestamp: '2026-07-28T09:13:03+07:00',
      read: false,
   },
   {
      id: 'n-4',
      type: 'giao-viec',
      title: 'Bạn được giao 13 tiêu chí không đạt',
      content:
         'Lê Trường Thọ đã chuyển các tiêu chí không đạt của PN2-DN-01 sang TVTK để điều chỉnh theo CHTK.',
      actorId: 'tho',
      reviewId: 'rv-01',
      timestamp: '2026-07-28T10:02:00+07:00',
      read: false,
   },
   {
      id: 'n-5',
      type: 'binh-luan',
      title: 'Bình luận trên tiêu chí 1.3 — Lan can kính',
      content:
         'Kính 8.38mm không đạt CHTK. Đề nghị TVTK cập nhật sang kính dán cường lực 10.76mm và phụ kiện inox 304 trung cấp.',
      actorId: 'tho',
      reviewId: 'rv-01',
      timestamp: '2026-07-28T10:15:00+07:00',
      read: false,
   },
   {
      id: 'n-6',
      type: 'nhac-den',
      title: 'Nhắc tên trong tiêu chí 1.4.1 — Cửa đi mở',
      content:
         'Chênh 100mm chiều cao cửa. Nhờ anh Khuê xem giúp mức ảnh hưởng tới concept mặt đứng trước khi đồng bộ theo CHTK.',
      actorId: 'an',
      reviewId: 'rv-01',
      timestamp: '2026-07-28T11:40:00+07:00',
      read: true,
   },
   {
      id: 'n-7',
      type: 'da-duyet',
      title: 'Tiêu chí 4.1.2 đã được xác nhận',
      content: 'Lớp trát vữa M75 dày 15mm khớp CHTK. Lê Trường Thọ đã duyệt kết luận của AI.',
      actorId: 'tho',
      reviewId: 'rv-01',
      timestamp: '2026-07-28T13:05:00+07:00',
      read: true,
   },
   {
      id: 'n-8',
      type: 'ai-hoan-thanh',
      title: 'SH2-02 — thẩm định xong',
      content: 'Tỷ lệ đạt 83%. 4 tiêu chí không đạt, tập trung ở nhóm Chi tiết cấu tạo.',
      actorId: 'khue',
      reviewId: 'rv-02',
      timestamp: '2026-07-27T14:41:02+07:00',
      read: true,
   },
   {
      id: 'n-9',
      type: 'mo-lai',
      title: 'Mở lại tiêu chí 5.1.1 — Trần ngoài nhà',
      content:
         'Bản vẽ R02 vẫn thiếu thanh shadowline. Mở lại để TVTK cập nhật theo chi tiết điển hình.',
      actorId: 'ngan',
      reviewId: 'rv-04',
      timestamp: '2026-07-26T16:20:00+07:00',
      read: true,
   },
   {
      id: 'n-10',
      type: 'ai-hoan-thanh',
      title: 'VL-05 — thẩm định xong',
      content: 'Tỷ lệ đạt 89%. 2 tiêu chí không đạt ở nhóm Kích thước công trình.',
      actorId: 'khue',
      reviewId: 'rv-05',
      timestamp: '2026-07-25T16:01:00+07:00',
      read: true,
   },
];

export const notifications: NotificationItem[] = raw.map((n) => ({
   ...n,
   actor: getUser(n.actorId)!,
   findingId:
      n.type === 'binh-luan'
         ? firstOf(n.reviewId, 'khong-dat')?.id
         : n.type === 'nhac-den' || n.type === 'mo-lai'
           ? firstOf(n.reviewId, 'cho-duyet')?.id
           : n.type === 'da-duyet'
             ? firstOf(n.reviewId, 'da-duyet')?.id
             : undefined,
}));

export const unreadCount = () => notifications.filter((n) => !n.read).length;

export const notificationReview = (n: NotificationItem) => getReview(n.reviewId);

export const notificationFinding = (n: NotificationItem) =>
   n.findingId ? f(n.findingId) : undefined;
