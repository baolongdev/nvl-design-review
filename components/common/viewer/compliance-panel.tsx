'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCheck, MessageSquarePlus, Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { formatConfidence } from '@/lib/review-utils';
import { criteriaGroups, getCheckType } from '@/mock-data/criteria-groups';
import type { Finding } from '@/mock-data/findings';
import { passRate, totalChecked, type Review } from '@/mock-data/reviews';
import { verdictOrder, verdicts, VerdictIcon } from '@/mock-data/verdicts';
import { useFindingsStore } from '@/store/findings-store';
import { CheckTypeBadge, ConfidenceMeter, GroupBadge, ValueCompare } from '../findings/badges';
import { VerdictSelector } from '../findings/verdict-selector';
import { AssigneeUser } from '../findings/assignee-user';
import { VerdictBar } from '../reviews/verdict-bar';

type TabId = 'tat-ca' | 'can-xu-ly' | 'dat';

const passing = (verdictId: string) => verdictId === 'dat' || verdictId === 'da-duyet';
const actionable = (verdictId: string) =>
   verdictId === 'khong-dat' || verdictId === 'canh-bao' || verdictId === 'cho-duyet';

export function CompliancePanel({
   review,
   findings,
   selectedId,
   onSelect,
}: {
   review: Review;
   findings: Finding[];
   selectedId: string | null;
   onSelect: (id: string) => void;
}) {
   const [tab, setTab] = useState<TabId>('can-xu-ly');

   const counts = useMemo(
      () => ({
         'tat-ca': findings.length,
         'can-xu-ly': findings.filter((f) => actionable(f.verdictId)).length,
         'dat': findings.filter((f) => passing(f.verdictId)).length,
      }),
      [findings]
   );

   const visible = useMemo(() => {
      if (tab === 'can-xu-ly') return findings.filter((f) => actionable(f.verdictId));
      if (tab === 'dat') return findings.filter((f) => passing(f.verdictId));
      return findings;
   }, [findings, tab]);

   const byGroup = useMemo(() => {
      const buckets: Record<string, Finding[]> = {};
      for (const f of visible) (buckets[f.groupId] ||= []).push(f);
      // Trong mỗi nhóm, xếp theo mức độ nghiêm trọng của kết luận.
      for (const key of Object.keys(buckets)) {
         buckets[key].sort(
            (a, b) => verdictOrder.indexOf(a.verdictId) - verdictOrder.indexOf(b.verdictId)
         );
      }
      return buckets;
   }, [visible]);

   const rate = passRate(review.stats);
   const total = totalChecked(review.stats);

   return (
      <div className="flex h-full flex-col">
         <div data-tour="compliance-header" className="shrink-0 border-b px-4 py-3">
            <div className="flex items-baseline justify-between">
               <span className="text-sm font-semibold">Kết quả thẩm định</span>
               <span className="text-xs text-muted-foreground tabular">
                  {total} tiêu chí đã kiểm tra
               </span>
            </div>

            <div className="mt-2 flex items-baseline gap-2">
               <span className="text-2xl font-bold tabular">{rate}%</span>
               <span className="text-xs text-muted-foreground">
                  đạt trên số tiêu chí kết luận được
               </span>
            </div>

            <VerdictBar stats={review.stats} className="mt-2" height="h-2" showLegend />

            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
               {review.stats['khong-xac-dinh']} tiêu chí không tìm thấy dữ liệu trên bản vẽ — không
               tính vào tỷ lệ đạt và cần người kiểm tra thủ công.
            </p>
         </div>

         <div data-tour="compliance-tabs" className="flex shrink-0 gap-1 border-b px-2 py-1.5">
            {(
               [
                  ['can-xu-ly', 'Cần xử lý'],
                  ['tat-ca', 'Tất cả'],
                  ['dat', 'Đạt'],
               ] as [TabId, string][]
            ).map(([id, label]) => (
               <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={cn(
                     'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                     tab === id
                        ? 'bg-accent text-foreground'
                        : 'text-muted-foreground hover:bg-accent/50'
                  )}
               >
                  {label}
                  <span className="ml-1.5 tabular opacity-70">{counts[id]}</span>
               </button>
            ))}
         </div>

         <div data-tour="criteria-groups" className="flex-1 overflow-y-auto">
            {criteriaGroups
               .filter((group) => byGroup[group.id]?.length)
               .map((group) => (
                  <section key={group.id}>
                     <div
                        className="sticky top-0 z-10 flex items-center gap-2 px-4 py-1.5 backdrop-blur"
                        style={{ backgroundColor: `${group.color}14` }}
                     >
                        <span
                           className="size-2 rounded-full"
                           style={{ backgroundColor: group.color }}
                        />
                        <span className="text-xs font-semibold">
                           {group.code}. {group.name}
                        </span>
                        <span className="ml-auto text-xs text-muted-foreground tabular">
                           {byGroup[group.id].length}
                        </span>
                     </div>
                     {byGroup[group.id].map((finding) => (
                        <FindingRow
                           key={finding.id}
                           finding={finding}
                           selected={finding.id === selectedId}
                           onSelect={onSelect}
                           reviewId={review.id}
                        />
                     ))}
                  </section>
               ))}

            {visible.length === 0 && (
               <p className="p-6 text-center text-sm text-muted-foreground">
                  Không còn tiêu chí nào trong mục này.
               </p>
            )}
         </div>
      </div>
   );
}

function FindingRow({
   finding,
   selected,
   onSelect,
   reviewId,
}: {
   finding: Finding;
   selected: boolean;
   onSelect: (id: string) => void;
   reviewId: string;
}) {
   const ref = useRef<HTMLDivElement>(null);
   const [noteOpen, setNoteOpen] = useState(false);
   const [draft, setDraft] = useState(finding.humanNote ?? '');
   const { setHumanNote, updateVerdict } = useFindingsStore();
   const checkType = getCheckType(finding.checkTypeId);

   useEffect(() => {
      if (selected) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
   }, [selected]);

   const verdict = verdicts.find((v) => v.id === finding.verdictId);

   return (
      <div
         ref={ref}
         data-tour="finding-row"
         onClick={() => onSelect(finding.id)}
         className={cn(
            'cursor-pointer border-b px-4 py-2.5 transition-colors',
            selected ? 'bg-primary/[0.06]' : 'hover:bg-accent/40'
         )}
         style={selected ? { boxShadow: `inset 3px 0 0 ${verdict?.color}` } : undefined}
      >
         <div className="flex items-start gap-2">
            <div className="mt-0.5 shrink-0">
               <VerdictIcon verdictId={finding.verdictId} />
            </div>

            <div className="min-w-0 flex-1">
               <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-muted-foreground tabular">
                     {finding.ruleCode}
                  </span>
                  <span className="truncate text-xs font-medium">{finding.title}</span>
               </div>

               <ValueCompare
                  found={finding.found}
                  expected={finding.expected}
                  ok={passing(finding.verdictId)}
                  className="mt-1.5"
               />

               <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                  {finding.aiNote}
               </p>

               {finding.humanNote && (
                  <div className="mt-1.5 rounded-md border-l-2 border-primary bg-primary/5 px-2 py-1.5">
                     <p className="text-[11px] leading-relaxed">
                        <span className="font-semibold">Ghi chú thẩm định: </span>
                        {finding.humanNote}
                     </p>
                  </div>
               )}

               <div className="mt-2 flex flex-wrap items-center gap-2">
                  <CheckTypeBadge checkTypeId={finding.checkTypeId} />
                  <GroupBadge groupId={finding.groupId} />
                  <ConfidenceMeter confidence={finding.confidence} />
                  {finding.page && (
                     <Badge variant="secondary" className="h-5 px-1.5 text-[10px] tabular">
                        tr. {finding.page}
                     </Badge>
                  )}
               </div>

               {/* Cảnh báo tin cậy thấp: nói thẳng thay vì để người dùng tự suy từ con số. */}
               {finding.confidence < 0.6 && (
                  <p className="mt-1.5 flex items-start gap-1 text-[11px] text-warning">
                     <Sparkles className="mt-0.5 size-3 shrink-0" />
                     Độ tin cậy {formatConfidence(finding.confidence)} — nhóm {checkType?.tier}{' '}
                     {checkType?.shortName.toLowerCase()}. Cần đối chiếu lại trên bản vẽ trước khi
                     kết luận.
                  </p>
               )}

               {selected && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                     <div data-tour="verdict-selector">
                        <VerdictSelector
                           verdictId={finding.verdictId}
                           findingId={finding.id}
                           scopeReviewId={reviewId}
                        />
                     </div>
                     {finding.verdictId !== 'da-duyet' && (
                        <Button
                           size="xxs"
                           variant="outline"
                           onClick={(e) => {
                              e.stopPropagation();
                              updateVerdict(finding.id, 'da-duyet');
                           }}
                        >
                           <CheckCheck className="size-3" />
                           Xác nhận
                        </Button>
                     )}
                     <Button
                        size="xxs"
                        variant="ghost"
                        onClick={(e) => {
                           e.stopPropagation();
                           setNoteOpen((open) => !open);
                        }}
                     >
                        <MessageSquarePlus className="size-3" />
                        Ghi chú
                     </Button>
                     <div className="ml-auto">
                        <AssigneeUser user={finding.assignee} findingId={finding.id} />
                     </div>
                  </div>
               )}

               {selected && noteOpen && (
                  <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                     <Textarea
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Ghi chú của người thẩm định — sẽ đi kèm vào báo cáo xuất cho TVTK…"
                        className="min-h-16 text-xs"
                     />
                     <div className="mt-1.5 flex justify-end gap-1.5">
                        <Button size="xxs" variant="ghost" onClick={() => setNoteOpen(false)}>
                           Huỷ
                        </Button>
                        <Button
                           size="xxs"
                           onClick={() => {
                              setHumanNote(finding.id, draft);
                              setNoteOpen(false);
                           }}
                        >
                           Lưu ghi chú
                        </Button>
                     </div>
                  </div>
               )}
            </div>
         </div>
      </div>
   );
}

export { Separator };
