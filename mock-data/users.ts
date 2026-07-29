/**
 * Người dùng hệ thống.
 *
 * Hai vai trò nghiệp vụ quan trọng nhất:
 *  - `dmd`  — Ban điều hành Dự án / GMS_NVLG: người thẩm định lại kết quả AI (bước 4).
 *  - `tvtk` — Đơn vị tư vấn thiết kế: người nộp hồ sơ và chỉnh sửa theo góp ý.
 * Phân tách rõ vì quyền duyệt kết luận chỉ thuộc về DMD.
 */
export interface User {
   id: string;
   name: string;
   fullName: string;
   avatarUrl: string;
   email: string;
   status: 'online' | 'offline' | 'away';
   role: 'admin' | 'dmd' | 'tvtk' | 'guest';
   department: string;
   joinedDate: string;
   zoneIds: string[];
}

const avatarUrl = (seed: string) => `https://api.dicebear.com/9.x/glass/svg?seed=${seed}`;

export const statusUserColors = {
   online: '#16A34A',
   offline: '#94A3B8',
   away: '#F59E0B',
};

export const roleLabels: Record<User['role'], string> = {
   admin: 'Quản trị hệ thống',
   dmd: 'DMD — Thẩm định',
   tvtk: 'TVTK — Tư vấn thiết kế',
   guest: 'Khách',
};

export const users: User[] = [
   {
      id: 'thao',
      name: 'thao.tran',
      fullName: 'Trần Thị Phương Thảo',
      avatarUrl: avatarUrl('thaotran'),
      email: 'gms.pgdp.2@novagroup.vn',
      status: 'online',
      role: 'admin',
      department: 'GMS_NVLG',
      joinedDate: '2024-03-01',
      zoneIds: ['PN2-DN', 'SH2', 'SH3', 'TV'],
   },
   {
      id: 'tho',
      name: 'tho.le',
      fullName: 'Lê Trường Thọ',
      avatarUrl: avatarUrl('tholetruong'),
      email: 'gms.cg.3.4@novaland.com.vn',
      status: 'online',
      role: 'dmd',
      department: 'GMS_NVLG — Chuyên gia',
      joinedDate: '2024-01-15',
      zoneIds: ['PN2-DN', 'SH2', 'TV'],
   },
   {
      id: 'an',
      name: 'an.nguyen',
      fullName: 'Nguyễn Phùng Hoàng An',
      avatarUrl: avatarUrl('annguyenphung'),
      email: 'gms.gdbp.2.1@novaland.com.vn',
      status: 'away',
      role: 'dmd',
      department: 'GMS_NVLG — Giám đốc BP',
      joinedDate: '2023-11-02',
      zoneIds: ['PN2-DN', 'SH3'],
   },
   {
      id: 'thuong',
      name: 'thuong.nguyen',
      fullName: 'Nguyễn Minh Thương',
      avatarUrl: avatarUrl('thuongnguyenminh'),
      email: 'gms.cg.2.3@novaland.com.vn',
      status: 'online',
      role: 'dmd',
      department: 'GMS_NVLG — Chuyên gia',
      joinedDate: '2024-02-19',
      zoneIds: ['SH2', 'SH3', 'VL'],
   },
   {
      id: 'hung',
      name: 'hung.pham',
      fullName: 'Phạm Quốc Hùng',
      avatarUrl: avatarUrl('hungphamquoc'),
      email: 'hung.pham@tvtk-partner.vn',
      status: 'online',
      role: 'tvtk',
      department: 'TVTK — Kiến trúc',
      joinedDate: '2024-05-06',
      zoneIds: ['PN2-DN'],
   },
   {
      id: 'linh',
      name: 'linh.vo',
      fullName: 'Võ Thuỳ Linh',
      avatarUrl: avatarUrl('linhvothuy'),
      email: 'linh.vo@tvtk-partner.vn',
      status: 'offline',
      role: 'tvtk',
      department: 'TVTK — Kết cấu',
      joinedDate: '2024-05-06',
      zoneIds: ['PN2-DN', 'SH2'],
   },
   {
      id: 'khue',
      name: 'khue.nguyen',
      fullName: 'Nguyễn Minh Khuê',
      avatarUrl: avatarUrl('khuenguyenminh'),
      email: 'khue.nguyen@novaland.com.vn',
      status: 'online',
      role: 'admin',
      department: 'Trung tâm Công nghệ',
      joinedDate: '2023-08-10',
      zoneIds: ['PN2-DN', 'SH2', 'SH3', 'TV', 'VL'],
   },
   {
      id: 'duy',
      name: 'duy.tran',
      fullName: 'Trần Anh Duy',
      avatarUrl: avatarUrl('duytrananh'),
      email: 'duy.tran@novaland.com.vn',
      status: 'away',
      role: 'dmd',
      department: 'DMD — Ban điều hành Dự án',
      joinedDate: '2023-09-25',
      zoneIds: ['TV', 'VL'],
   },
   {
      id: 'ngan',
      name: 'ngan.bui',
      fullName: 'Bùi Kim Ngân',
      avatarUrl: avatarUrl('nganbuikim'),
      email: 'ngan.bui@novaland.com.vn',
      status: 'online',
      role: 'dmd',
      department: 'DMD — Ban điều hành Dự án',
      joinedDate: '2024-04-11',
      zoneIds: ['SH2', 'SH3'],
   },
   {
      id: 'tuan',
      name: 'tuan.do',
      fullName: 'Đỗ Minh Tuấn',
      avatarUrl: avatarUrl('tuandominh'),
      email: 'tuan.do@tvtk-partner.vn',
      status: 'offline',
      role: 'tvtk',
      department: 'TVTK — Kiến trúc',
      joinedDate: '2024-06-20',
      zoneIds: ['SH3', 'VL'],
   },
   {
      id: 'ha',
      name: 'ha.nguyen',
      fullName: 'Nguyễn Thu Hà',
      avatarUrl: avatarUrl('hanguyenthu'),
      email: 'ha.nguyen@novaland.com.vn',
      status: 'online',
      role: 'guest',
      department: 'Kiểm soát chất lượng',
      joinedDate: '2025-01-08',
      zoneIds: ['TV'],
   },
   {
      id: 'son',
      name: 'son.le',
      fullName: 'Lê Thanh Sơn',
      avatarUrl: avatarUrl('sonlethanh'),
      email: 'son.le@novaland.com.vn',
      status: 'away',
      role: 'dmd',
      department: 'DMD — Ban điều hành Dự án',
      joinedDate: '2023-12-01',
      zoneIds: ['VL', 'PN2-DN'],
   },
];

export const getUser = (id: string): User | undefined => users.find((u) => u.id === id);

/** Người đang đăng nhập trong bản demo. */
export const currentUser = users[6];
