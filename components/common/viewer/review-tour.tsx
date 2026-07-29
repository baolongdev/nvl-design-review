'use client';

import { useRef } from 'react';
import { driver, type Driver } from 'driver.js';
import 'driver.js/dist/driver.css';

/**
 * Steps chung cho toàn bộ guided tour.
 * Mỗi step trỏ tới một `data-tour="xxx"` attribute trên DOM — ổn định,
 * không phụ thuộc className hay cấu trúc DOM bên trong.
 */
const TOUR_STEPS = [
   {
      element: '[data-tour="workspace"]',
      popover: {
         title: 'Workspace — Khu vực làm việc',
         description:
            'Giao diện hai cột: bên trái là bản vẽ PDF, bên phải là kết quả thẩm định. ' +
            'Hai bên liên kết — bấm marker trên bản vẽ sẽ cuộn tới tiêu chí tương ứng.',
         side: 'right' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="sidebar"]',
      popover: {
         title: 'Sidebar — Điều hướng nhanh',
         description:
            'Truy cập nhanh các phân vùng: Dashboard, Hồ sơ, Zones, Rules, Findings, Members và Settings.',
         side: 'right' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="topbar"]',
      popover: {
         title: 'TopBar — Thông tin hồ sơ',
         description:
            'Hiển thị mã hồ sơ, số trang, loại nhà và bộ tiêu chuẩn. Bên phải là các nút xuất kết quả.',
         side: 'bottom' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="pdf-toolbar"]',
      popover: {
         title: 'PDF Toolbar — Điều khiển bản vẽ',
         description:
            'Chuyển trang bằng nút ◀ ▶ hoặc nhập số trang. Dùng Ctrl + scroll để zoom, Ctrl + kéo để di chuyển.',
         side: 'bottom' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="page-strip"]',
      popover: {
         title: 'Dải trang — Nhảy nhanh',
         description:
            'Các trang có phát hiện sai lệch. Chấm đỏ = không đạt, vàng = cảnh báo. Bấm để nhảy tới trang.',
         side: 'bottom' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="pdf-area"]',
      popover: {
         title: 'Bản vẽ PDF',
         description:
            'Bản vẽ PDF vector thật. Các ô màu chồng lên tại vị trí phát hiện sai lệch — bấm để chọn tiêu chí.',
         side: 'left' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="finding-markers"]',
      popover: {
         title: 'Finding Markers — Vị trí sai lệch',
         description:
            'Đỏ đậm = Không đạt, vàng = Cảnh báo, xanh lá = Đạt. Số trong vòng tròn = mã nhóm tiêu chí.',
         side: 'left' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="compliance-header"]',
      popover: {
         title: 'Kết quả thẩm định — Tổng quan',
         description:
            'Tỷ lệ đạt (%) trên tổng số tiêu chí đã kiểm tra. Thanh màu thể hiện tỷ lệ kết quả.',
         side: 'left' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="compliance-tabs"]',
      popover: {
         title: 'Bộ lọc kết quả',
         description:
            '"Cần xử lý" — tiêu chí không đạt/cảnh báo. "Tất cả" — mọi tiêu chí. "Đạt" — tiêu chí đạt.',
         side: 'left' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="criteria-groups"]',
      popover: {
         title: 'Nhóm tiêu chí',
         description:
            '5 nhóm: Mặt ngoài, Kích thước, Thang/Ramp, Cấu tạo, Hoàn thiện. Mỗi nhóm có màu riêng.',
         side: 'left' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="finding-row"]',
      popover: {
         title: 'Finding Row — Chi tiết tiêu chí',
         description:
            'Mã, tên, giá trị đo vs ngưỡng CHTK, kết luận, độ tin cậy AI. Bấm để nhảy tới vị trí trên bản vẽ.',
         side: 'left' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="verdict-selector"]',
      popover: {
         title: 'Phê duyệt kết luận',
         description:
            'Giữ nguyên kết luận AI hoặc đổi sang Đạt/Không đạt. Đây là bước quan trọng nhất.',
         side: 'left' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="actions"]',
      popover: {
         title: 'Xuất kết quả',
         description: 'Xuất Excel, tải PDF đánh dấu, chuyển dạng danh sách.',
         side: 'bottom' as const,
         align: 'end' as const,
      },
   },
   {
      popover: {
         title: 'Hoàn tất!',
         description:
            '<strong>Quy trình 4 bước:</strong><br/>' +
            '1. TVTK nộp PDF → 2. AI đối chiếu → ' +
            '3. Người thẩm định phê duyệt → 4. Xuất báo cáo<br/><br/>' +
            'Chạy lại tour bằng nút <b>?</b> ở góc phải.',
      },
   },
];

const DRIVER_CONFIG = {
   animate: true,
   allowClose: true,
   overlayColor: 'rgba(0, 0, 0, 0.55)',
   stagePadding: 8,
   stageRadius: 8,
   popoverOffset: 12,
   showProgress: true,
   showButtons: ['next', 'previous', 'close'] as ('next' | 'previous' | 'close' | 'close')[],
   nextBtnText: 'Tiếp',
   prevBtnText: 'Quay lại',
   doneBtnText: 'Hoàn tất',
   progressText: '{{current}}/{{total}}',
   allowKeyboardControl: true,
   steps: TOUR_STEPS,
};

/**
 * Hook để điều khiển Driver.js guided tour từ bất kỳ component nào.
 *
 * Usage:
 * ```tsx
 * const { startTour } = useReviewTour();
 * <Button onClick={startTour}>?</Button>
 * ```
 */
export function useReviewTour() {
   const driverRef = useRef<Driver | null>(null);

   const startTour = () => {
      driverRef.current?.destroy();
      driverRef.current = driver(DRIVER_CONFIG);
      driverRef.current.drive();
   };

   const destroyTour = () => {
      driverRef.current?.destroy();
      driverRef.current = null;
   };

   return { startTour, destroyTour };
}
