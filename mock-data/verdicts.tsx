import React from 'react';

/**
 * Kết luận thẩm định cho một tiêu chí CHTK.
 *
 * `dat` / `khong-dat` là kết luận máy đưa ra khi đối chiếu được giá trị trích
 * xuất với ngưỡng CHTK. `canh-bao` dùng khi tìm thấy giá trị nhưng độ tin cậy
 * thấp hoặc dữ liệu mâu thuẫn. `khong-xac-dinh` là khi không tìm thấy dữ liệu
 * trên bản vẽ — khác hẳn với "không đạt", và trộn lẫn hai loại này là cách
 * nhanh nhất để mất niềm tin của người thẩm định.
 * `cho-duyet` dành cho nhóm tiêu chí chủ quan (nhóm D) mà AI chỉ gợi ý.
 * `da-duyet` là trạng thái sau khi DMD xác nhận lại — bước 4 của quy trình.
 */
export interface Verdict {
   id: string;
   name: string;
   shortName: string;
   color: string;
   description: string;
   icon: React.FC;
}

const ring = (color: string, dash: string) => (
   <circle
      cx="7"
      cy="7"
      r="6"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeDasharray={dash}
      strokeDashoffset="-0.7"
   />
);

export const PassIcon: React.FC = () => (
   <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      {ring('#16A34A', '3.14 0')}
      <path
         d="M4.4 7.1L6.3 9L9.6 5.2"
         stroke="#16A34A"
         strokeWidth="1.6"
         strokeLinecap="round"
         strokeLinejoin="round"
      />
   </svg>
);

export const FailIcon: React.FC = () => (
   <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      {ring('#DC2626', '3.14 0')}
      <path
         d="M4.9 4.9L9.1 9.1M9.1 4.9L4.9 9.1"
         stroke="#DC2626"
         strokeWidth="1.6"
         strokeLinecap="round"
      />
   </svg>
);

export const WarningIcon: React.FC = () => (
   <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      {ring('#F59E0B', '3.14 0')}
      <path d="M7 3.9V7.6" stroke="#F59E0B" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="7" cy="10" r="0.95" fill="#F59E0B" />
   </svg>
);

export const UnknownIcon: React.FC = () => (
   <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle
         cx="7"
         cy="7"
         r="6"
         fill="none"
         stroke="#94A3B8"
         strokeWidth="2"
         strokeDasharray="1.4 1.74"
         strokeDashoffset="0.65"
      />
      <path
         d="M5.6 5.5C5.6 4.7 6.2 4.1 7 4.1C7.8 4.1 8.4 4.7 8.4 5.4C8.4 6.5 7 6.5 7 7.8"
         stroke="#94A3B8"
         strokeWidth="1.4"
         strokeLinecap="round"
         fill="none"
      />
      <circle cx="7" cy="10" r="0.9" fill="#94A3B8" />
   </svg>
);

export const NeedsHumanIcon: React.FC = () => (
   <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      {ring('#2563EB', '3.14 0')}
      <path d="M7 1.2A5.8 5.8 0 0 1 7 12.8Z" fill="#2563EB" />
   </svg>
);

export const ApprovedIcon: React.FC = () => (
   <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="6.2" fill="#8B5CF6" />
      <path
         d="M4.4 7.1L6.3 9L9.6 5.2"
         stroke="#fff"
         strokeWidth="1.7"
         strokeLinecap="round"
         strokeLinejoin="round"
      />
   </svg>
);

export const verdicts: Verdict[] = [
   {
      id: 'khong-dat',
      name: 'Không đạt',
      shortName: 'Không đạt',
      color: '#DC2626',
      description: 'Giá trị trên bản vẽ không thoả ngưỡng CHTK. Cần TVTK điều chỉnh.',
      icon: FailIcon,
   },
   {
      id: 'canh-bao',
      name: 'Cảnh báo',
      shortName: 'Cảnh báo',
      color: '#F59E0B',
      description: 'Tìm thấy giá trị nhưng độ tin cậy thấp hoặc dữ liệu mâu thuẫn giữa các trang.',
      icon: WarningIcon,
   },
   {
      id: 'cho-duyet',
      name: 'Chờ người thẩm định',
      shortName: 'Chờ duyệt',
      color: '#2563EB',
      description: 'Tiêu chí mang tính phán đoán chủ quan. AI chỉ đưa gợi ý, người quyết định.',
      icon: NeedsHumanIcon,
   },
   {
      id: 'khong-xac-dinh',
      name: 'Không xác định',
      shortName: 'Không XĐ',
      color: '#94A3B8',
      description: 'Không tìm thấy dữ liệu tương ứng trên bản vẽ. Không đồng nghĩa với không đạt.',
      icon: UnknownIcon,
   },
   {
      id: 'dat',
      name: 'Đạt',
      shortName: 'Đạt',
      color: '#16A34A',
      description: 'Giá trị trích xuất thoả ngưỡng CHTK.',
      icon: PassIcon,
   },
   {
      id: 'da-duyet',
      name: 'Đã duyệt',
      shortName: 'Đã duyệt',
      color: '#8B5CF6',
      description: 'DMD đã thẩm định lại kết quả AI và xác nhận. Bước 4 của quy trình.',
      icon: ApprovedIcon,
   },
];

export const getVerdict = (id: string): Verdict | undefined => verdicts.find((v) => v.id === id);

export const VerdictIcon: React.FC<{ verdictId: string }> = ({ verdictId }) => {
   const verdict = getVerdict(verdictId);
   if (!verdict) return null;
   const Icon = verdict.icon;
   return <Icon />;
};

/** Thứ tự hiển thị trong bảng kết quả: việc cần xử lý trước, việc đã xong sau. */
export const verdictOrder: string[] = [
   'khong-dat',
   'canh-bao',
   'cho-duyet',
   'khong-xac-dinh',
   'dat',
   'da-duyet',
];

/** Các kết luận tính là "cần người xử lý" — dùng cho badge đếm trên sidebar. */
export const actionableVerdicts = ['khong-dat', 'canh-bao', 'cho-duyet'];
