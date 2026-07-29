'use client';

import { useMemo } from 'react';

import { checkTypes } from '@/mock-data/criteria-groups';
import type { Finding } from '@/mock-data/findings';
import { verdictOrder, verdicts } from '@/mock-data/verdicts';

/**
 * Phân bố kết luận theo loại kiểm tra A → D.
 *
 * Đây là biểu đồ trung thực nhất của sản phẩm: nó cho thấy nhóm A (số đo) gần
 * như luôn kết luận được, còn nhóm C và D dồn về "không xác định" và "chờ người
 * duyệt". Người thẩm định nhìn một lần là biết phần nào của báo cáo tin được.
 *
 * Màu ở đây là màu trạng thái (đạt / không đạt / cảnh báo…), không phải màu định
 * danh chuỗi dữ liệu — nên luôn đi kèm chú giải có số đếm, và mỗi trạng thái còn
 * có biểu tượng riêng ở các màn hình danh sách.
 */
export function ReliabilityProfile({ findings }: { findings: Finding[] }) {
   const rows = useMemo(
      () =>
         checkTypes.map((type) => {
            const list = findings.filter((f) => f.checkTypeId === type.id);
            const segments = verdictOrder
               .map((id) => ({
                  verdict: verdicts.find((v) => v.id === id)!,
                  count: list.filter((f) => f.verdictId === id).length,
               }))
               .filter((s) => s.count > 0);
            return { type, total: list.length, segments };
         }),
      [findings]
   );

   const legend = useMemo(
      () =>
         verdictOrder
            .map((id) => ({
               verdict: verdicts.find((v) => v.id === id)!,
               count: findings.filter((f) => f.verdictId === id).length,
            }))
            .filter((entry) => entry.count > 0),
      [findings]
   );

   return (
      <section className="rounded-xl border bg-card p-4">
         <header>
            <h2 className="text-sm font-semibold">Kết luận theo loại kiểm tra</h2>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
               Nhóm A đọc trực tiếp từ dimension nên gần như luôn kết luận được. Nhóm C và D là phần
               máy đọc kém nhất — cũng là phần người thẩm định phải giữ.
            </p>
         </header>

         <div className="mt-4 space-y-3.5">
            {rows.map(({ type, total, segments }) => (
               <div key={type.id}>
                  <div className="mb-1.5 flex items-center gap-2">
                     <span
                        className="flex size-4 shrink-0 items-center justify-center rounded text-[9px] font-bold"
                        style={{ backgroundColor: `${type.color}1f`, color: type.color }}
                     >
                        {type.tier}
                     </span>
                     <span className="text-xs font-medium">{type.name}</span>
                     <span className="text-[11px] text-muted-foreground tabular">{total}</span>
                     <span className="ml-auto text-[11px] text-muted-foreground">
                        tin cậy kỳ vọng {type.expectedConfidence}
                     </span>
                  </div>

                  {/* gap-[2px] tạo khe nền giữa các đoạn — ranh giới đọc được không nhờ màu. */}
                  <div className="flex h-2.5 w-full gap-[2px] overflow-hidden rounded-full bg-muted">
                     {segments.map(({ verdict, count }, index) => (
                        <div
                           key={verdict.id}
                           className="h-full first:rounded-l-full last:rounded-r-full"
                           style={{
                              width: `${(count / Math.max(total, 1)) * 100}%`,
                              backgroundColor: verdict.color,
                              borderRadius:
                                 index === 0
                                    ? '9999px 4px 4px 9999px'
                                    : index === segments.length - 1
                                      ? '4px 9999px 9999px 4px'
                                      : 4,
                           }}
                           title={`${verdict.name}: ${count}`}
                        />
                     ))}
                     {total === 0 && <div className="h-full w-full" />}
                  </div>
               </div>
            ))}
         </div>

         {/* Chú giải luôn hiện kèm số đếm — đây cũng là phần bù cho các màu có
             tương phản thấp trên nền sáng (vàng, xám). */}
         <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t pt-3">
            {legend.map(({ verdict, count }) => (
               <span
                  key={verdict.id}
                  className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground"
               >
                  <span
                     className="size-2.5 rounded-[3px]"
                     style={{ backgroundColor: verdict.color }}
                  />
                  {verdict.shortName}
                  <span className="font-semibold text-foreground tabular">{count}</span>
               </span>
            ))}
         </div>
      </section>
   );
}
