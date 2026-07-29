import { Building2, Home, Hotel, Store, Warehouse, type LucideIcon } from 'lucide-react';

/**
 * Khu / phân khu dự án. Thay cho khái niệm "Team" của Circle: ở nghiệp vụ này
 * đơn vị tổ chức tự nhiên là phân khu, vì mỗi phân khu có một loại sản phẩm nhà
 * chủ đạo và do đó một tập ngưỡng CHTK khác nhau.
 */
export interface Zone {
   id: string;
   name: string;
   fullName: string;
   icon: LucideIcon;
   color: string;
   /** Loại nhà chủ đạo của phân khu — quyết định ngưỡng CHTK áp dụng mặc định. */
   primaryHouseType: string;
   houseTypes: string[];
   memberIds: string[];
   reviewCount: number;
   joined: boolean;
}

export const zones: Zone[] = [
   {
      id: 'PN2-DN',
      name: 'PN2 – Đà Nẵng',
      fullName: 'Phân khu PN2 — Đà Nẵng',
      icon: Building2,
      color: '#2563EB',
      primaryHouseType: 'shophouse',
      houseTypes: ['shophouse', 'townhouse'],
      memberIds: ['thao', 'tho', 'an', 'hung', 'linh', 'khue', 'son'],
      reviewCount: 6,
      joined: true,
   },
   {
      id: 'SH2',
      name: 'Khu SH2',
      fullName: 'Khu Shophouse SH2',
      icon: Store,
      color: '#EA580C',
      primaryHouseType: 'shophouse',
      houseTypes: ['shophouse'],
      memberIds: ['thao', 'tho', 'thuong', 'linh', 'khue', 'ngan'],
      reviewCount: 4,
      joined: true,
   },
   {
      id: 'SH3',
      name: 'Khu SH3',
      fullName: 'Khu Shophouse SH3',
      icon: Store,
      color: '#DB2777',
      primaryHouseType: 'shophouse',
      houseTypes: ['shophouse', 'shop-villa'],
      memberIds: ['thao', 'an', 'thuong', 'khue', 'ngan', 'tuan'],
      reviewCount: 3,
      joined: true,
   },
   {
      id: 'TV',
      name: 'Khu TV',
      fullName: 'Khu Townhouse & Villa',
      icon: Home,
      color: '#0D9488',
      primaryHouseType: 'townhouse',
      houseTypes: ['townhouse', 'semi-villa'],
      memberIds: ['thao', 'tho', 'khue', 'duy', 'ha'],
      reviewCount: 3,
      joined: true,
   },
   {
      id: 'VL',
      name: 'Khu VL',
      fullName: 'Khu Villa cao cấp',
      icon: Hotel,
      color: '#8B5CF6',
      primaryHouseType: 'single-villa',
      houseTypes: ['single-villa', 'semi-villa'],
      memberIds: ['thuong', 'khue', 'duy', 'tuan', 'son'],
      reviewCount: 2,
      joined: false,
   },
   {
      id: 'KHO',
      name: 'Kho mẫu chuẩn hoá',
      fullName: 'Kho bản vẽ điển hình đã chuẩn hoá',
      icon: Warehouse,
      color: '#64748B',
      primaryHouseType: 'townhouse',
      houseTypes: ['shophouse', 'townhouse', 'semi-villa', 'single-villa', 'shop-villa'],
      memberIds: ['khue', 'thao'],
      reviewCount: 0,
      joined: false,
   },
];

export const getZone = (id: string): Zone | undefined => zones.find((z) => z.id === id);

export const joinedZones = () => zones.filter((z) => z.joined);
