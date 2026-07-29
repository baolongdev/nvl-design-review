/**
 * 5 nhóm tiêu chí của bộ CHTK "Nhà ở thấp tầng" (sheet "4 SAO").
 * Nguồn: docs/TONG_HOP_DANH_GIA.md §3.
 */
export interface CriteriaGroup {
   id: string;
   /** Số thứ tự nhóm như trong file Excel: "1".."5" */
   code: string;
   name: string;
   shortName: string;
   color: string;
   description: string;
}

export const criteriaGroups: CriteriaGroup[] = [
   {
      id: 'mat-ngoai',
      code: '1',
      name: 'Mặt ngoài công trình',
      shortName: 'Mặt ngoài',
      color: '#8B5CF6',
      description: 'Hoàn thiện mặt tiền, phào chỉ, lan can, cửa đi, cửa sổ, cổng hàng rào, cote.',
   },
   {
      id: 'kich-thuoc',
      code: '2',
      name: 'Kích thước công trình',
      shortName: 'Kích thước',
      color: '#2563EB',
      description: 'Chiều cao tầng và bề rộng lọt lòng các phòng chức năng. Toàn số đo.',
   },
   {
      id: 'thang-ramp',
      code: '3',
      name: 'Thang bộ – Ramp hầm',
      shortName: 'Thang – Ramp',
      color: '#0D9488',
      description: 'Bề rộng vế thang, kích thước bậc, số bậc, độ dốc ramp hầm. Toàn số đo.',
   },
   {
      id: 'cau-tao',
      code: '4',
      name: 'Chi tiết cấu tạo điển hình',
      shortName: 'Cấu tạo',
      color: '#EA580C',
      description: 'Kicker, ron âm, trát vữa, chống thấm, sàn mái, sê nô, khe hở giữa hai nhà.',
   },
   {
      id: 'hoan-thien',
      code: '5',
      name: 'Chi tiết hoàn thiện điển hình',
      shortName: 'Hoàn thiện',
      color: '#DB2777',
      description: 'Trần thạch cao/silicate, hệ khung, chân tường, ngạch cửa, ốp đá.',
   },
];

export const getCriteriaGroup = (id: string): CriteriaGroup | undefined =>
   criteriaGroups.find((g) => g.id === id);

export const getCriteriaGroupByCode = (code: string): CriteriaGroup | undefined =>
   criteriaGroups.find((g) => g.code === code);

/**
 * Phân loại theo độ khả thi tự động hoá — docs/TONG_HOP_DANH_GIA.md §5.1.
 * Đây là trục quan trọng nhất của sản phẩm: nó quyết định người thẩm định
 * nên tin kết quả nào và phải tự kiểm tra lại kết quả nào.
 */
export interface CheckType {
   id: string;
   /** Nhãn nhóm trong tài liệu phân tích: A / B / C / D */
   tier: 'A' | 'B' | 'C' | 'D';
   name: string;
   shortName: string;
   color: string;
   /** Khoảng độ tin cậy kỳ vọng, dùng để hiển thị chú thích cho người dùng. */
   expectedConfidence: string;
   method: string;
}

export const checkTypes: CheckType[] = [
   {
      id: 'so-do',
      tier: 'A',
      name: 'Đối chiếu số đo',
      shortName: 'Số đo',
      color: '#16A34A',
      expectedConfidence: '90%+',
      method: 'Trích dimension text từ PDF vector, so trực tiếp với ngưỡng CHTK.',
   },
   {
      id: 'vat-lieu',
      tier: 'B',
      name: 'Đối chiếu vật liệu / thông số',
      shortName: 'Vật liệu',
      color: '#2563EB',
      expectedConfidence: '70–85%',
      method: 'Regex trên ghi chú bản vẽ kèm ngữ cảnh, so với cột tiêu chuẩn áp dụng.',
   },
   {
      id: 'hinh-hoc',
      tier: 'C',
      name: 'Phân tích hình học',
      shortName: 'Hình học',
      color: '#F59E0B',
      expectedConfidence: '50–70%',
      method: 'Cần vision AI: nhận diện wall line, leader, symbol rồi suy ra kích thước.',
   },
   {
      id: 'chu-quan',
      tier: 'D',
      name: 'Phán đoán chủ quan',
      shortName: 'Chủ quan',
      color: '#DC2626',
      expectedConfidence: 'Cần người',
      method: 'AI chỉ nêu gợi ý và dẫn chiếu CHTK. Quyết định thuộc về người thẩm định.',
   },
];

export const getCheckType = (id: string): CheckType | undefined =>
   checkTypes.find((c) => c.id === id);

/** Loại nhà — mỗi loại có ngưỡng CHTK riêng cho cùng một tiêu chí. */
export interface HouseType {
   id: string;
   name: string;
   shortName: string;
}

export const houseTypes: HouseType[] = [
   { id: 'shophouse', name: 'Shophouse', shortName: 'SH' },
   { id: 'townhouse', name: 'Townhouse / Nhà phố liên kế', shortName: 'TH' },
   { id: 'semi-villa', name: 'Semi Villa', shortName: 'SV' },
   { id: 'single-villa', name: 'Single Villa', shortName: 'SGV' },
   { id: 'shop-villa', name: 'Shop Villa', shortName: 'SHV' },
];

export const getHouseType = (id: string): HouseType | undefined =>
   houseTypes.find((h) => h.id === id);

/**
 * Các cấp sao của bộ CHTK. File Excel hiện chỉ có sheet "4 SAO" chứa dữ liệu;
 * 14 sheet còn lại đang trống nên 3 và 5 sao để trạng thái chưa sẵn sàng.
 */
export interface ChtkVersion {
   id: string;
   name: string;
   available: boolean;
   ruleCount: number;
   note?: string;
}

export const chtkVersions: ChtkVersion[] = [
   { id: '4-sao', name: 'CHTK 4 SAO', available: true, ruleCount: 52 },
   {
      id: '3-sao',
      name: 'CHTK 3 SAO',
      available: false,
      ruleCount: 0,
      note: 'Sheet trống trong file gửi kèm — chưa nhận được dữ liệu.',
   },
   {
      id: '5-sao',
      name: 'CHTK 5 SAO',
      available: false,
      ruleCount: 0,
      note: 'Sheet trống trong file gửi kèm — chưa nhận được dữ liệu.',
   },
];
