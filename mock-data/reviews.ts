/**
 * Hồ sơ thẩm định — một lần chạy công cụ AI trên một bộ bản vẽ PDF.
 *
 * Tương ứng Step 2 → Step 3 của quy trình 4 bước: TVTK nộp hồ sơ, công cụ AI
 * thẩm định và ra kết quả. Hồ sơ mẫu `PN2-DN-01` lấy theo file thật trong
 * `references/` (48 trang, PDF vector khổ ~A0).
 */
export type ReviewStatus = 'cho-xu-ly' | 'dang-xu-ly' | 'hoan-thanh' | 'loi';

export interface ProcessStep {
   id: string;
   name: string;
   detail?: string;
   status: 'done' | 'running' | 'pending' | 'error';
   durationSec?: number;
}

export interface ReviewStats {
   'dat': number;
   'khong-dat': number;
   'canh-bao': number;
   'cho-duyet': number;
   'khong-xac-dinh': number;
   'da-duyet': number;
}

export interface Review {
   id: string;
   code: string;
   name: string;
   fileName: string;
   fileSizeMb: number;
   totalPages: number;
   zoneId: string;
   houseType: string;
   chtkVersion: string;
   /** Id các nhóm tiêu chí được chọn kiểm tra trong lần chạy này. */
   groupIds: string[];
   status: ReviewStatus;
   progress: number;
   steps: ProcessStep[];
   submittedById: string;
   reviewerId: string;
   stats: ReviewStats;
   createdAt: string;
   completedAt?: string;
   durationSec?: number;
   /** PDF vector cho phép đọc text trực tiếp; scan thì phải qua OCR. */
   isVector: boolean;
   /** URL tới file PDF — khi chưa nối backend có thể dùng sample PDF công khai. */
   pdfUrl?: string;
}

const doneSteps = (parseSec: number, checkSec: number, reportSec: number): ProcessStep[] => [
   { id: 'upload', name: 'Nhận file & kiểm tra định dạng', status: 'done', durationSec: 2 },
   {
      id: 'parse',
      name: 'Trích xuất text và dimension từ PDF',
      detail: 'PyMuPDF — không cần OCR vì bản vẽ là PDF vector',
      status: 'done',
      durationSec: parseSec,
   },
   {
      id: 'extract',
      name: 'Nhận diện kích thước, vật liệu, ghi chú',
      status: 'done',
      durationSec: checkSec,
   },
   { id: 'rules', name: 'Đối chiếu với ngưỡng CHTK', status: 'done', durationSec: reportSec },
   { id: 'report', name: 'Tổng hợp báo cáo kết quả', status: 'done', durationSec: 3 },
];

export const reviews: Review[] = [
   {
      id: 'rv-01',
      code: 'PN2-DN-01',
      name: 'Bản vẽ mẫu PN2 Đà Nẵng — Shophouse điển hình',
      fileName: 'PN2.DN-Ban ve mau demo test AI.pdf',
      fileSizeMb: 24.8,
      totalPages: 48,
      zoneId: 'PN2-DN',
      houseType: 'shophouse',
      chtkVersion: '4-sao',
      groupIds: ['mat-ngoai', 'kich-thuoc', 'thang-ramp', 'cau-tao', 'hoan-thien'],
      status: 'hoan-thanh',
      progress: 100,
      steps: doneSteps(11, 26, 9),
      submittedById: 'hung',
      reviewerId: 'tho',
      stats: {
         'dat': 21,
         'khong-dat': 13,
         'canh-bao': 5,
         'cho-duyet': 4,
         'khong-xac-dinh': 6,
         'da-duyet': 3,
      },
      createdAt: '2026-07-28T09:12:00+07:00',
      completedAt: '2026-07-28T09:13:03+07:00',
      durationSec: 51,
      isVector: true,
      pdfUrl: '/PN2-DN-01.pdf',
   },
   {
      id: 'rv-02',
      code: 'SH2-02',
      name: 'Shophouse SH2 lô 12–24 — hồ sơ triển khai',
      fileName: 'SH2-02_TKKT_R03.pdf',
      fileSizeMb: 18.2,
      totalPages: 36,
      zoneId: 'SH2',
      houseType: 'shophouse',
      chtkVersion: '4-sao',
      groupIds: ['mat-ngoai', 'kich-thuoc', 'cau-tao', 'hoan-thien'],
      status: 'hoan-thanh',
      progress: 100,
      steps: doneSteps(8, 19, 7),
      submittedById: 'linh',
      reviewerId: 'thuong',
      stats: {
         'dat': 28,
         'khong-dat': 4,
         'canh-bao': 2,
         'cho-duyet': 1,
         'khong-xac-dinh': 3,
         'da-duyet': 6,
      },
      createdAt: '2026-07-27T14:40:00+07:00',
      completedAt: '2026-07-27T14:41:02+07:00',
      durationSec: 42,
      isVector: true,
      pdfUrl: '/PN2-DN-01.pdf',
   },
   {
      id: 'rv-03',
      code: 'TV-12',
      name: 'Townhouse TV lô 05–18 — điều chỉnh mặt đứng',
      fileName: 'TV-12_MatDung_R02.pdf',
      fileSizeMb: 31.5,
      totalPages: 52,
      zoneId: 'TV',
      houseType: 'townhouse',
      chtkVersion: '4-sao',
      groupIds: ['mat-ngoai', 'kich-thuoc', 'thang-ramp', 'cau-tao'],
      status: 'dang-xu-ly',
      progress: 62,
      steps: [
         { id: 'upload', name: 'Nhận file & kiểm tra định dạng', status: 'done', durationSec: 3 },
         {
            id: 'parse',
            name: 'Trích xuất text và dimension từ PDF',
            detail: '52/52 trang',
            status: 'done',
            durationSec: 14,
         },
         {
            id: 'extract',
            name: 'Nhận diện kích thước, vật liệu, ghi chú',
            detail: 'Đang xử lý trang 31/52 — "Mặt bằng TT tầng 1"',
            status: 'running',
         },
         { id: 'rules', name: 'Đối chiếu với ngưỡng CHTK', status: 'pending' },
         { id: 'report', name: 'Tổng hợp báo cáo kết quả', status: 'pending' },
      ],
      submittedById: 'tuan',
      reviewerId: 'duy',
      stats: {
         'dat': 0,
         'khong-dat': 0,
         'canh-bao': 0,
         'cho-duyet': 0,
         'khong-xac-dinh': 0,
         'da-duyet': 0,
      },
      createdAt: '2026-07-29T08:05:00+07:00',
      isVector: true,
      pdfUrl: '/PN2-DN-01.pdf',
   },
   {
      id: 'rv-04',
      code: 'SH3-01',
      name: 'Shophouse SH3 — chi tiết cấu tạo điển hình',
      fileName: 'SH3-01_ChiTiet_R01.pdf',
      fileSizeMb: 12.9,
      totalPages: 28,
      zoneId: 'SH3',
      houseType: 'shophouse',
      chtkVersion: '4-sao',
      groupIds: ['cau-tao', 'hoan-thien'],
      status: 'hoan-thanh',
      progress: 100,
      steps: doneSteps(6, 15, 5),
      submittedById: 'tuan',
      reviewerId: 'ngan',
      stats: {
         'dat': 12,
         'khong-dat': 7,
         'canh-bao': 3,
         'cho-duyet': 2,
         'khong-xac-dinh': 4,
         'da-duyet': 0,
      },
      createdAt: '2026-07-26T10:22:00+07:00',
      completedAt: '2026-07-26T10:22:48+07:00',
      durationSec: 34,
      isVector: true,
      pdfUrl: '/PN2-DN-01.pdf',
   },
   {
      id: 'rv-05',
      code: 'VL-05',
      name: 'Single Villa VL lô 03 — hồ sơ thiết kế cơ sở',
      fileName: 'VL-05_TKCS.pdf',
      fileSizeMb: 44.1,
      totalPages: 44,
      zoneId: 'VL',
      houseType: 'single-villa',
      chtkVersion: '4-sao',
      groupIds: ['mat-ngoai', 'kich-thuoc', 'thang-ramp'],
      status: 'hoan-thanh',
      progress: 100,
      steps: doneSteps(13, 22, 8),
      submittedById: 'linh',
      reviewerId: 'son',
      stats: {
         'dat': 24,
         'khong-dat': 2,
         'canh-bao': 1,
         'cho-duyet': 1,
         'khong-xac-dinh': 2,
         'da-duyet': 8,
      },
      createdAt: '2026-07-25T16:00:00+07:00',
      completedAt: '2026-07-25T16:01:00+07:00',
      durationSec: 58,
      isVector: true,
      pdfUrl: '/PN2-DN-01.pdf',
   },
   {
      id: 'rv-06',
      code: 'SH2-03',
      name: 'Shophouse SH2 lô 25–30 — bản scan',
      fileName: 'SH2-03_scan.pdf',
      fileSizeMb: 96.4,
      totalPages: 22,
      zoneId: 'SH2',
      houseType: 'shophouse',
      chtkVersion: '4-sao',
      groupIds: ['mat-ngoai', 'kich-thuoc'],
      status: 'loi',
      progress: 35,
      steps: [
         { id: 'upload', name: 'Nhận file & kiểm tra định dạng', status: 'done', durationSec: 6 },
         {
            id: 'parse',
            name: 'Trích xuất text và dimension từ PDF',
            detail: 'Không tìm thấy text layer — file là bản scan, cần bật OCR',
            status: 'error',
         },
         { id: 'extract', name: 'Nhận diện kích thước, vật liệu, ghi chú', status: 'pending' },
         { id: 'rules', name: 'Đối chiếu với ngưỡng CHTK', status: 'pending' },
         { id: 'report', name: 'Tổng hợp báo cáo kết quả', status: 'pending' },
      ],
      submittedById: 'hung',
      reviewerId: 'thuong',
      stats: {
         'dat': 0,
         'khong-dat': 0,
         'canh-bao': 0,
         'cho-duyet': 0,
         'khong-xac-dinh': 0,
         'da-duyet': 0,
      },
      createdAt: '2026-07-29T07:30:00+07:00',
      isVector: false,
      pdfUrl: '/PN2-DN-01.pdf',
   },
];

export const getReview = (id: string): Review | undefined => reviews.find((rv) => rv.id === id);

export const getReviewByCode = (code: string): Review | undefined =>
   reviews.find((rv) => rv.code === code);

export function totalChecked(stats: ReviewStats): number {
   return Object.values(stats).reduce((sum, n) => sum + n, 0);
}

/**
 * Tỷ lệ đạt tính trên số tiêu chí **kết luận được** — cố ý loại "không xác định"
 * khỏi mẫu số. Gộp chúng vào sẽ làm tỷ lệ trông xấu hơn thực tế và khiến người
 * dùng hiểu nhầm "không tìm thấy dữ liệu" là "không đạt".
 */
export function passRate(stats: ReviewStats): number {
   const conclusive =
      stats['dat'] +
      stats['da-duyet'] +
      stats['khong-dat'] +
      stats['canh-bao'] +
      stats['cho-duyet'];
   if (conclusive === 0) return 0;
   return Math.round(((stats['dat'] + stats['da-duyet']) / conclusive) * 100);
}

/** Số tiêu chí cần người xử lý — con số duy nhất người thẩm định thực sự quan tâm. */
export function actionableCount(stats: ReviewStats): number {
   return stats['khong-dat'] + stats['canh-bao'] + stats['cho-duyet'];
}
