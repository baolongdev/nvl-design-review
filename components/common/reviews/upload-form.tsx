'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Info, TriangleAlert, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { chtkRules } from '@/mock-data/chtk-rules';
import { checkTypes, chtkVersions, criteriaGroups, houseTypes } from '@/mock-data/criteria-groups';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { zones } from '@/mock-data/zones';

const MAX_MB = 200;

export function UploadForm({ defaultZoneId }: { defaultZoneId?: string }) {
   const router = useRouter();
   const inputRef = useRef<HTMLInputElement>(null);

   const [file, setFile] = useState<File | null>(null);
   const [dragging, setDragging] = useState(false);
   const [zoneId, setZoneId] = useState(defaultZoneId ?? zones[0].id);
   const [chtkVersion, setChtkVersion] = useState('4-sao');
   const [name, setName] = useState('');
   const [groupIds, setGroupIds] = useState<string[]>(criteriaGroups.map((g) => g.id));

   // Loại nhà mặc định bám theo sản phẩm chủ đạo của phân khu — đỡ một lần chọn tay.
   const zone = zones.find((z) => z.id === zoneId)!;
   const [houseType, setHouseType] = useState(zone.primaryHouseType);

   const onZoneChange = (nextId: string) => {
      setZoneId(nextId);
      const next = zones.find((z) => z.id === nextId);
      if (next) setHouseType(next.primaryHouseType);
   };

   /** Số tiêu chí thực sự sẽ chạy với cấu hình hiện tại. */
   const applicable = useMemo(
      () =>
         chtkRules.filter(
            (rule) =>
               rule.active &&
               groupIds.includes(rule.groupId) &&
               (rule.appliesTo.length === 0 || rule.appliesTo.includes(houseType))
         ),
      [groupIds, houseType]
   );

   const byTier = useMemo(() => {
      const counts: Record<string, number> = {};
      for (const rule of applicable) counts[rule.checkTypeId] = (counts[rule.checkTypeId] ?? 0) + 1;
      return counts;
   }, [applicable]);

   const acceptFile = useCallback(
      (next: File | null) => {
         if (!next) return;
         if (!next.name.toLowerCase().endsWith('.pdf')) {
            toast.error('Chỉ nhận file PDF');
            return;
         }
         if (next.size > MAX_MB * 1024 * 1024) {
            toast.error(`File vượt quá ${MAX_MB} MB`);
            return;
         }
         setFile(next);
         if (!name) setName(next.name.replace(/\.pdf$/i, ''));
      },
      [name]
   );

   const toggleGroup = (id: string) => {
      setGroupIds((current) =>
         current.includes(id) ? current.filter((g) => g !== id) : [...current, id]
      );
   };

   const submit = () => {
      if (!file) {
         toast.error('Chưa chọn file bản vẽ');
         return;
      }
      if (groupIds.length === 0) {
         toast.error('Chọn ít nhất một nhóm tiêu chí');
         return;
      }
      toast.success('Đã đưa hồ sơ vào hàng đợi thẩm định');
      // Bản demo dùng lại hồ sơ đang chạy để minh hoạ màn hình tiến trình.
      router.push(`/${ORG_SLUG}/reviews/rv-03/processing`);
   };

   return (
      <div className="mx-auto max-w-3xl space-y-6 p-6">
         <div>
            <h1 className="text-xl font-semibold">Thẩm định hồ sơ mới</h1>
            <p className="mt-1 text-sm text-muted-foreground">
               Tải lên bộ bản vẽ PDF và chọn phạm vi tiêu chí cần đối chiếu với CHTK.
            </p>
         </div>

         <div
            onDragOver={(e) => {
               e.preventDefault();
               setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
               e.preventDefault();
               setDragging(false);
               acceptFile(e.dataTransfer.files?.[0] ?? null);
            }}
            onClick={() => inputRef.current?.click()}
            className={cn(
               'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-10 text-center transition-colors',
               dragging ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent/40'
            )}
         >
            <input
               ref={inputRef}
               type="file"
               accept="application/pdf"
               className="hidden"
               onChange={(e) => acceptFile(e.target.files?.[0] ?? null)}
            />
            <Upload className="size-7 text-muted-foreground" />
            <p className="text-sm font-medium">Kéo thả file PDF vào đây</p>
            <p className="text-xs text-muted-foreground">hoặc bấm để chọn · tối đa {MAX_MB} MB</p>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
               <Info className="size-3" />
               Ưu tiên PDF xuất trực tiếp từ phần mềm thiết kế. Bản scan phải qua OCR và độ tin cậy
               giảm rõ rệt ở các con số kích thước.
            </p>
         </div>

         {file && (
            <div className="flex items-center gap-3 rounded-lg border p-3">
               <FileText className="size-5 shrink-0 text-primary" />
               <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground tabular">
                     {(file.size / 1024 / 1024).toFixed(1)} MB
                  </p>
               </div>
               <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  onClick={() => setFile(null)}
                  aria-label="Bỏ file"
               >
                  <X className="size-4" />
               </Button>
            </div>
         )}

         <Separator />

         <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
               <Label htmlFor="review-name">Tên hồ sơ</Label>
               <Input
                  id="review-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Shophouse SH2 lô 12–24"
               />
            </div>

            <div className="space-y-1.5">
               <Label>Phân khu</Label>
               <Select value={zoneId} onValueChange={onZoneChange}>
                  <SelectTrigger>
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     {zones.map((z) => (
                        <SelectItem key={z.id} value={z.id}>
                           {z.fullName}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </div>

            <div className="space-y-1.5">
               <Label>Bộ tiêu chuẩn CHTK</Label>
               <Select value={chtkVersion} onValueChange={setChtkVersion}>
                  <SelectTrigger>
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     {chtkVersions.map((v) => (
                        <SelectItem key={v.id} value={v.id} disabled={!v.available}>
                           {v.name}
                           {!v.available && ' — chưa có dữ liệu'}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </div>

            <div className="space-y-1.5">
               <Label>Loại sản phẩm nhà</Label>
               <Select value={houseType} onValueChange={setHouseType}>
                  <SelectTrigger>
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     {houseTypes.map((h) => (
                        <SelectItem key={h.id} value={h.id}>
                           {h.name}
                        </SelectItem>
                     ))}
                  </SelectContent>
               </Select>
            </div>
         </div>

         <div className="space-y-2">
            <Label>Nhóm tiêu chí cần kiểm tra</Label>
            <div className="grid gap-2 sm:grid-cols-2">
               {criteriaGroups.map((group) => {
                  const count = chtkRules.filter(
                     (rule) =>
                        rule.groupId === group.id &&
                        (rule.appliesTo.length === 0 || rule.appliesTo.includes(houseType))
                  ).length;

                  return (
                     <label
                        key={group.id}
                        className={cn(
                           'flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors',
                           groupIds.includes(group.id)
                              ? 'border-primary/40 bg-primary/5'
                              : 'hover:bg-accent/40'
                        )}
                     >
                        <Checkbox
                           checked={groupIds.includes(group.id)}
                           onCheckedChange={() => toggleGroup(group.id)}
                           className="mt-0.5"
                        />
                        <div className="min-w-0">
                           <div className="flex items-center gap-1.5">
                              <span
                                 className="size-2 rounded-full"
                                 style={{ backgroundColor: group.color }}
                              />
                              <span className="text-xs font-medium">
                                 {group.code}. {group.name}
                              </span>
                              <span className="text-[11px] text-muted-foreground tabular">
                                 {count}
                              </span>
                           </div>
                           <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                              {group.description}
                           </p>
                        </div>
                     </label>
                  );
               })}
            </div>
         </div>

         {/*
            Dự báo trước khi chạy: người dùng biết được bao nhiêu tiêu chí sẽ có kết
            luận đáng tin và bao nhiêu chắc chắn phải xem tay. Tránh kỳ vọng sai.
         */}
         <div className="rounded-lg border bg-muted/40 p-4">
            <p className="text-xs font-semibold">
               Sẽ chạy {applicable.length} tiêu chí với cấu hình hiện tại
            </p>
            <div className="mt-2.5 space-y-1.5">
               {checkTypes.map((type) => {
                  const count = byTier[type.id] ?? 0;
                  if (!count) return null;
                  const pct = Math.round((count / applicable.length) * 100);
                  return (
                     <div key={type.id} className="flex items-center gap-2 text-[11px]">
                        <span
                           className="flex size-4 shrink-0 items-center justify-center rounded text-[9px] font-bold"
                           style={{ backgroundColor: `${type.color}1f`, color: type.color }}
                        >
                           {type.tier}
                        </span>
                        <span className="w-28 shrink-0 text-muted-foreground">
                           {type.shortName}
                        </span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                           <div
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: type.color }}
                           />
                        </div>
                        <span className="w-8 shrink-0 text-right tabular">{count}</span>
                        <span className="w-16 shrink-0 text-right text-muted-foreground">
                           {type.expectedConfidence}
                        </span>
                     </div>
                  );
               })}
            </div>
            {(byTier['hinh-hoc'] || byTier['chu-quan']) && (
               <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-warning">
                  <TriangleAlert className="mt-0.5 size-3 shrink-0" />
                  {(byTier['hinh-hoc'] ?? 0) + (byTier['chu-quan'] ?? 0)} tiêu chí thuộc nhóm cần
                  phân tích hình học hoặc phán đoán chủ quan — kết quả chỉ mang tính gợi ý, người
                  thẩm định vẫn phải quyết định.
               </p>
            )}
         </div>

         <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => router.back()}>
               Huỷ
            </Button>
            <Button onClick={submit} disabled={!file || groupIds.length === 0}>
               Bắt đầu thẩm định
            </Button>
         </div>
      </div>
   );
}
