'use client';

import { ReactNode } from 'react';
import {
   ArrowRight,
   Building2,
   Cloud,
   Database,
   FileSpreadsheet,
   Gauge,
   Lock,
   Ruler,
   ScanLine,
   ShieldCheck,
   Sparkles,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { checkTypes, chtkVersions, criteriaGroups, houseTypes } from '@/mock-data/criteria-groups';
import { chtkRules, countRulesByCheckType } from '@/mock-data/chtk-rules';

interface Capability {
   icon: ReactNode;
   title: string;
   description: string;
   status: 'dang-chay' | 'chua-bat' | 'ke-hoach';
   note?: string;
}

const statusMeta = {
   'dang-chay': { label: 'Đang chạy', className: 'bg-success' },
   'chua-bat': { label: 'Chưa bật', className: 'bg-muted-foreground' },
   'ke-hoach': { label: 'Theo kế hoạch', className: 'bg-warning' },
} as const;

const capabilities: Capability[] = [
   {
      icon: <FileSpreadsheet size={20} />,
      title: 'Đối chiếu số đo từ PDF vector',
      description:
         'Trích dimension text bằng PyMuPDF rồi so trực tiếp với ngưỡng CHTK. Không cần OCR.',
      status: 'dang-chay',
      note: 'Nhóm A — độ tin cậy 90%+',
   },
   {
      icon: <Ruler size={20} />,
      title: 'Đối chiếu vật liệu và thông số',
      description:
         'Regex trên ghi chú bản vẽ kèm ngữ cảnh, so với cột tiêu chuẩn áp dụng trong CHTK.',
      status: 'dang-chay',
      note: 'Nhóm B — độ tin cậy 70–85%',
   },
   {
      icon: <ScanLine size={20} />,
      title: 'OCR cho bản vẽ scan',
      description:
         'Dự phòng khi PDF không có text layer. Độ tin cậy giảm rõ rệt ở các con số kích thước.',
      status: 'chua-bat',
   },
   {
      icon: <Sparkles size={20} />,
      title: 'Phân tích hình học bằng vision AI',
      description:
         'Nhận diện wall line, leader và symbol để suy ra kích thước khi bản vẽ không ghi dimension.',
      status: 'ke-hoach',
      note: 'Nhóm C — cần cho khoảng 20% tiêu chí',
   },
   {
      icon: <ShieldCheck size={20} />,
      title: 'Vòng lặp người thẩm định',
      description:
         'Kết luận của AI được DMD xác nhận hoặc bác bỏ; phản hồi dùng để hiệu chỉnh lại ngưỡng và từ khoá.',
      status: 'dang-chay',
      note: 'Bước 4 của quy trình',
   },
   {
      icon: <Lock size={20} />,
      title: 'Chạy nội bộ, không gửi dữ liệu ra ngoài',
      description:
         'Toàn bộ xử lý đặt on-premise. Hồ sơ thiết kế và bộ tiêu chuẩn nội bộ không rời hạ tầng công ty.',
      status: 'ke-hoach',
   },
];

interface Integration {
   icon: ReactNode;
   title: string;
   description: string;
   enabled?: boolean;
   actionLabel: string;
}

const integrations: Integration[] = [
   {
      icon: <Cloud size={22} />,
      title: 'Autodesk ACC',
      description: 'Lấy hồ sơ TVTK nộp và đẩy ngược kết quả thẩm định về đúng bộ hồ sơ.',
      actionLabel: 'Kết nối',
   },
   {
      icon: <Database size={22} />,
      title: 'Kho lưu trữ nội bộ (MinIO)',
      description: 'Lưu bản vẽ gốc và báo cáo đã đánh dấu trong hạ tầng của công ty.',
      enabled: true,
      actionLabel: 'Đang bật',
   },
   {
      icon: <FileSpreadsheet size={22} />,
      title: 'Nhập bộ CHTK từ Excel',
      description: 'Đồng bộ ngưỡng tiêu chí từ file Excel do DMD ban hành.',
      enabled: true,
      actionLabel: 'Đang bật',
   },
   {
      icon: <Gauge size={22} />,
      title: 'Báo cáo định kỳ',
      description: 'Gửi tổng hợp tỷ lệ đạt theo phân khu cho ban điều hành hằng tuần.',
      actionLabel: 'Thiết lập',
   },
];

function CapabilityCard({ capability }: { capability: Capability }) {
   const meta = statusMeta[capability.status];
   return (
      <div className="flex h-full flex-col rounded-lg border bg-card p-5">
         <div className="mb-3 flex items-start gap-4">
            <div className="shrink-0 text-muted-foreground">{capability.icon}</div>
            <div className="flex-1">
               <h3 className="font-medium text-card-foreground">{capability.title}</h3>
               <p className="mt-1 text-sm text-muted-foreground">{capability.description}</p>
            </div>
         </div>
         <div className="mt-auto flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
               <span className={`size-2 rounded-full ${meta.className}`} />
               {meta.label}
            </span>
            {capability.note && (
               <span className="text-xs text-muted-foreground">· {capability.note}</span>
            )}
         </div>
      </div>
   );
}

export default function Settings() {
   const byTier = countRulesByCheckType();
   const activeChtk = chtkVersions.find((v) => v.available);

   return (
      <div className="mx-auto w-full max-w-7xl px-8 py-8">
         <div className="mb-10">
            <h1 className="mb-1 text-2xl font-semibold">Cấu hình hệ thống</h1>
            <p className="text-muted-foreground">
               Công cụ AI thẩm định thiết kế theo bộ tiêu chuẩn nội bộ CHTK của Novaland.
            </p>
         </div>

         <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-lg border bg-card p-4">
               <p className="text-xs text-muted-foreground">Bộ tiêu chuẩn đang áp dụng</p>
               <p className="mt-1 text-lg font-semibold">{activeChtk?.name}</p>
               <p className="mt-0.5 text-xs text-muted-foreground tabular">
                  {chtkRules.filter((r) => r.active).length}/{chtkRules.length} tiêu chí đang bật
               </p>
            </div>
            <div className="rounded-lg border bg-card p-4">
               <p className="text-xs text-muted-foreground">Nhóm tiêu chí</p>
               <p className="mt-1 text-lg font-semibold tabular">{criteriaGroups.length}</p>
               <p className="mt-0.5 text-xs text-muted-foreground">
                  Mặt ngoài → Hoàn thiện điển hình
               </p>
            </div>
            <div className="rounded-lg border bg-card p-4">
               <p className="text-xs text-muted-foreground">Loại sản phẩm nhà</p>
               <p className="mt-1 text-lg font-semibold tabular">{houseTypes.length}</p>
               <p className="mt-0.5 text-xs text-muted-foreground">Mỗi loại có ngưỡng riêng</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
               <p className="text-xs text-muted-foreground">Tự động hoá được</p>
               <p className="mt-1 text-lg font-semibold tabular">
                  {Math.round(
                     (((byTier['so-do'] ?? 0) + (byTier['vat-lieu'] ?? 0)) / chtkRules.length) * 100
                  )}
                  %
               </p>
               <p className="mt-0.5 text-xs text-muted-foreground">Nhóm A và B</p>
            </div>
         </div>

         {/*
            Bảng này nói thẳng phần nào máy làm được và phần nào không. Đặt ngay ở
            trang cấu hình để kỳ vọng được đặt đúng trước khi ai đó bật thêm tính năng.
         */}
         <div className="mb-10">
            <div className="mb-6 flex items-center justify-between">
               <div>
                  <h2 className="text-xl font-semibold">Phạm vi tự động hoá</h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                     Phân bố tiêu chí theo độ khả thi của máy.
                  </p>
               </div>
            </div>
            <div className="space-y-2.5 rounded-lg border bg-card p-5">
               {checkTypes.map((type) => {
                  const count = byTier[type.id] ?? 0;
                  const pct = Math.round((count / chtkRules.length) * 100);
                  return (
                     <div key={type.id} className="flex items-center gap-3 text-sm">
                        <span
                           className="flex size-5 shrink-0 items-center justify-center rounded text-[10px] font-bold"
                           style={{ backgroundColor: `${type.color}1f`, color: type.color }}
                        >
                           {type.tier}
                        </span>
                        <span className="w-44 shrink-0 truncate text-xs">{type.name}</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                           <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: type.color }}
                           />
                        </div>
                        <span className="w-10 shrink-0 text-right text-xs tabular">{count}</span>
                        <span className="w-24 shrink-0 text-right text-xs text-muted-foreground">
                           {type.expectedConfidence}
                        </span>
                     </div>
                  );
               })}
            </div>
         </div>

         <div className="mb-10">
            <h2 className="mb-6 text-xl font-semibold">Năng lực hệ thống</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
               {capabilities.map((capability) => (
                  <CapabilityCard key={capability.title} capability={capability} />
               ))}
            </div>
         </div>

         <div className="mb-10">
            <div className="mb-6 flex items-center justify-between">
               <h2 className="text-xl font-semibold">Kết nối</h2>
               <Button variant="outline" size="sm">
                  Xem tất cả
               </Button>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
               {integrations.map((integration) => (
                  <div key={integration.title} className="flex items-start gap-4">
                     <div className="shrink-0 text-card-foreground">{integration.icon}</div>
                     <div className="flex h-full flex-col space-y-2">
                        <div className="flex-1">
                           <h3 className="font-medium text-card-foreground">{integration.title}</h3>
                           <p className="mt-1 text-sm text-muted-foreground">
                              {integration.description}
                           </p>
                        </div>
                        <Button variant="outline" size="sm" className="w-fit text-sm">
                           {integration.actionLabel}
                        </Button>
                     </div>
                  </div>
               ))}
            </div>
         </div>

         <div>
            <h2 className="mb-6 text-xl font-semibold">Cần làm rõ với nghiệp vụ</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
               {[
                  {
                     icon: <FileSpreadsheet size={20} />,
                     title: 'Bộ CHTK các cấp sao còn lại',
                     description:
                        'File Excel hiện chỉ có sheet 4 SAO chứa dữ liệu; 14 sheet còn lại đang trống.',
                  },
                  {
                     icon: <Building2 size={20} />,
                     title: 'Phạm vi loại sản phẩm nhà',
                     description:
                        'Mỗi loại có ngưỡng khác nhau — cần chốt danh sách loại nhà bắt buộc chạy kiểm tra.',
                  },
                  {
                     icon: <ScanLine size={20} />,
                     title: 'Cách ghi comment thẩm định',
                     description:
                        'Comment hiện được vẽ chìm vào trang, không phải annotation PDF nên không trích xuất có cấu trúc được.',
                  },
                  {
                     icon: <Cloud size={20} />,
                     title: 'API truy xuất file trên ACC',
                     description:
                        'Quyết định kiến trúc tích hợp phụ thuộc việc ACC đã mở API lấy hồ sơ hay chưa.',
                  },
               ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3 rounded-lg border p-4">
                     <div className="mt-0.5 shrink-0 text-muted-foreground">{item.icon}</div>
                     <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-medium">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                           {item.description}
                        </p>
                     </div>
                     <Button variant="ghost" size="icon" className="shrink-0">
                        <ArrowRight size={16} />
                     </Button>
                  </div>
               ))}
            </div>
         </div>
      </div>
   );
}
