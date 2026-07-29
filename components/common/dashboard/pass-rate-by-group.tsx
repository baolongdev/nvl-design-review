'use client';

import { useMemo } from 'react';

import { criteriaGroups } from '@/mock-data/criteria-groups';
import type { Finding } from '@/mock-data/findings';

const passing = (verdictId: string) => verdictId === 'dat' || verdictId === 'da-duyet';
const conclusive = (verdictId: string) => verdictId !== 'khong-xac-dinh';

/**
 * Tỷ lệ đạt theo nhóm tiêu chí — một chuỗi dữ liệu duy nhất, nên dùng một màu
 * và không cần chú giải; tiêu đề đã nói rõ đang đo gì.
 *
 * Mẫu số là số tiêu chí **kết luận được**; số tiêu chí không tìm thấy dữ liệu
 * hiển thị riêng bên phải thay vì bị trộn vào tỷ lệ.
 */
export function PassRateByGroup({ findings }: { findings: Finding[] }) {
   const rows = useMemo(
      () =>
         criteriaGroups.map((group) => {
            const all = findings.filter((f) => f.groupId === group.id);
            const decided = all.filter((f) => conclusive(f.verdictId));
            const passed = all.filter((f) => passing(f.verdictId));
            return {
               group,
               rate: decided.length ? Math.round((passed.length / decided.length) * 100) : null,
               passed: passed.length,
               decided: decided.length,
               unknown: all.length - decided.length,
            };
         }),
      [findings]
   );

   return (
      <section className="rounded-xl border bg-card p-4">
         <header>
            <h2 className="text-sm font-semibold">Tỷ lệ đạt theo nhóm tiêu chí</h2>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
               Tính trên số tiêu chí kết luận được. Cột phải là số tiêu chí không tìm thấy dữ liệu
               trên bản vẽ.
            </p>
         </header>

         <div className="mt-4 space-y-3">
            {rows.map(({ group, rate, passed, decided, unknown }) => (
               <div key={group.id} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate text-xs text-muted-foreground">
                     {group.code}. {group.shortName}
                  </span>

                  <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
                     {rate !== null && (
                        <div
                           className="h-full rounded-full bg-primary"
                           style={{ width: `${Math.max(rate, 2)}%` }}
                           title={`${passed}/${decided} tiêu chí đạt`}
                        />
                     )}
                  </div>

                  {/* Nhãn trực tiếp trên từng dòng: không cần trục và không cần dò chú giải. */}
                  <span className="w-10 shrink-0 text-right text-xs font-semibold tabular">
                     {rate === null ? '—' : `${rate}%`}
                  </span>
                  <span className="w-14 shrink-0 text-right text-[11px] text-muted-foreground tabular">
                     {passed}/{decided}
                  </span>
                  <span
                     className="w-8 shrink-0 text-right text-[11px] tabular"
                     title="Không tìm thấy dữ liệu trên bản vẽ"
                  >
                     {unknown > 0 ? (
                        <span className="text-muted-foreground">?{unknown}</span>
                     ) : (
                        <span className="text-muted-foreground/40">—</span>
                     )}
                  </span>
               </div>
            ))}
         </div>
      </section>
   );
}
