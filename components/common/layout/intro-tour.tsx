'use client';

import { useEffect, useRef } from 'react';
import { driver, type Driver } from 'driver.js';
import 'driver.js/dist/driver.css';

const TOUR_STORAGE_KEY = 'nvl-intro-tour-seen';

/**
 * Steps giới thiệu toàn bộ ứng dụng — chạy lần đầu khi người dùng mới vào web.
 * Mỗi step trỏ tới `data-tour="xxx"` trên DOM.
 */
const INTRO_STEPS = [
   {
      popover: {
         title: 'Chào mừng đến NVL Design Review!',
         description:
            'Công cụ AI thẩm định hồ sơ thiết kế theo bộ tiêu chuẩn CHTK nội bộ Novaland. ' +
            'Hướng dẫn này sẽ giới thiệu các khu vực chính trên giao diện.',
      },
   },
   {
      element: '[data-tour="org-switcher"]',
      popover: {
         title: 'Đơn vị tổ chức',
         description:
            'Chuyển đổi giữa các tổ chức (GMS_NVLG hiện tại). ' +
            'Bấm vào để quản lý cài đặt tài khoản, mời thành viên, hoặc đăng xuất.',
         side: 'right' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="theme-toggle"]',
      popover: {
         title: 'Giao diện',
         description:
            'Chuyển đổi giữa chế độ Sáng / Tối / Hệ thống. ' +
            'Phù hợp khi làm việc ban ngày hoặc ban đêm.',
         side: 'right' as const,
         align: 'center' as const,
      },
   },
   {
      element: '[data-tour="nav-inbox"]',
      popover: {
         title: 'Hộp thư & Việc của tôi',
         description:
            '"Hộp thư" — tất cả thông báo mới từ hệ thống.\n' +
            '"Việc của tôi" — các tiêu chí cần bạn phê duyệt, sắp xếp theo mức nghiêm trọng.',
         side: 'right' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="nav-workspace"]',
      popover: {
         title: 'Không gian làm việc',
         description:
            '"Bảng điều khiển" — tổng quan tỷ lệ đạt, hồ sơ cần xử lý.\n' +
            '"Hồ sơ" — danh sách tất cả hồ sơ đã thẩm định.',
         side: 'right' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="nav-zones"]',
      popover: {
         title: 'Phân khu',
         description:
            'Mỗi phân khu (VD: Cát Tường, Thanh Hà…) có hồ sơ, findings, ' +
            'tiêu chuẩn và thành viên riêng. Bấm để mở rộng xem chi tiết.',
         side: 'right' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="sidebar-help"]',
      popover: {
         title: 'Trợ giúp',
         description:
            'Tài liệu hướng dẫn, phím tắt, và nút chạy lại hướng dẫn này. ' +
            'Bạn có thể xem lại tour bất kỳ lúc nào.',
         side: 'right' as const,
         align: 'end' as const,
      },
   },
   {
      element: '[data-tour="notifications-bell"]',
      popover: {
         title: 'Thông báo',
         description:
            ' chuông thông báo hiển thị số chưa đọc. Bấm để xem nhanh ' +
            'các cập nhật mới nhất: hồ sơ hoàn thành, finding cần xử lý…',
         side: 'bottom' as const,
         align: 'end' as const,
      },
   },
   {
      element: '[data-tour="dashboard-stats"]',
      popover: {
         title: 'Bảng điều khiển — Tổng quan',
         description:
            '4 ô thống kê chính:\n\n' +
            '• Việc cần xử lý — tiêu chí không đạt/cảnh báo\n' +
            '• Tỷ lệ đạt trung bình — trên tổng tiêu chí kết luận được\n' +
            '• Tiêu chí đã kiểm tra — tổng số đã phân tích\n' +
            '• Bộ tiêu chuẩn — phiên bản CHTK đang áp dụng',
         side: 'bottom' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="dashboard-pending"]',
      popover: {
         title: 'Cần xử lý trước',
         description:
            'Danh sách tiêu chí cần người thẩm định xử lý, ' +
            'sắp xếp theo mức nghiêm trọng rồi tới độ tin cậy. ' +
            'Chắc chắn sai thì làm trước — tiết kiệm thời gian.',
         side: 'top' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="dashboard-recent"]',
      popover: {
         title: 'Hồ sơ gần đây',
         description:
            '5 hồ sơ mới nhất. Bấm vào để mở workspace thẩm định ' +
            'với giao diện hai cột: bản vẽ PDF bên trái, kết quả bên phải.',
         side: 'top' as const,
         align: 'start' as const,
      },
   },
   {
      element: '[data-tour="new-review"]',
      popover: {
         title: 'Thẩm định hồ sơ mới',
         description:
            'Nút "+" ở góc trên bên phải để bắt đầu thẩm định một hồ sơ mới. ' +
            'Hệ thống sẽ tự động chạy AI phân tích và đối chiếu CHTK.',
         side: 'bottom' as const,
         align: 'end' as const,
      },
   },
   {
      popover: {
         title: 'Hoàn tất!',
         description:
            '<strong>Quy trình thẩm định 4 bước:</strong><br/><br/>' +
            '1. TVTK nộp hồ sơ PDF<br/>' +
            '2. AI trích xuất kích thước & đối chiếu CHTK<br/>' +
            '3. Người thẩm định phê duyệt kết quả<br/>' +
            '4. Xuất báo cáo cho TVTK<br/><br/>' +
            'Bạn có thể chạy lại hướng dẫn này bất kỳ lúc nào từ nút <b>?</b> ở sidebar.',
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
   showButtons: ['next', 'previous', 'close'] as ('next' | 'previous' | 'close')[],
   nextBtnText: 'Tiếp',
   prevBtnText: 'Quay lại',
   doneBtnText: 'Hoàn tất',
   progressText: '{{current}}/{{total}}',
   allowKeyboardControl: true,
   onDestroyed: () => {
      localStorage.setItem(TOUR_STORAGE_KEY, 'true');
   },
   steps: INTRO_STEPS,
};

interface IntroTourProps {
   /** Bật auto-start khi mount (dùng trên trang dashboard) */
   autoStart?: boolean;
}

/**
 * Component tour giới thiệu lần đầu.
 *
 * - Lưu `localStorage[nvl-intro-tour-seen] = true` sau khi hoàn tất hoặc đóng tour.
 * - Auto-start khi `autoStart=true` và chưa từng thấy tour.
 * - Export hook `useIntroTour` để component khác trigger thủ công.
 */
export function IntroTour({ autoStart = false }: IntroTourProps) {
   const driverRef = useRef<Driver | null>(null);

   useEffect(() => {
      if (!autoStart) return;

      const seen = localStorage.getItem(TOUR_STORAGE_KEY);
      if (seen) return;

      // Delay nhẹ để DOM render xong
      const timer = setTimeout(() => {
         driverRef.current = driver(DRIVER_CONFIG);
         driverRef.current.drive();
      }, 600);

      return () => {
         clearTimeout(timer);
         driverRef.current?.destroy();
      };
   }, [autoStart]);

   return null;
}

/**
 * Hook để chạy intro tour từ bất kỳ component nào.
 * Có thể dùng để chạy lại tour thủ công.
 */
export function useIntroTour() {
   const driverRef = useRef<Driver | null>(null);

   const startTour = () => {
      driverRef.current?.destroy();
      driverRef.current = driver(DRIVER_CONFIG);
      driverRef.current.drive();
   };

   const resetTour = () => {
      localStorage.removeItem(TOUR_STORAGE_KEY);
   };

   const destroyTour = () => {
      driverRef.current?.destroy();
      driverRef.current = null;
   };

   return { startTour, resetTour, destroyTour };
}
