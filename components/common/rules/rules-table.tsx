'use client';

import { useEffect, useMemo } from 'react';
import { Pencil, MoreHorizontal, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { formatThreshold, type ChtkRule } from '@/mock-data/chtk-rules';
import { criteriaGroups, getCheckType, getHouseType } from '@/mock-data/criteria-groups';
import { useRulesStore } from '@/store/rules-store';
import { useSearchStore } from '@/store/search-store';

const ruleTypeLabels: Record<string, string> = {
   min: 'Tối thiểu',
   max: 'Tối đa',
   exact: 'Bằng đúng',
   range: 'Khoảng',
   list: 'Danh sách',
   pattern: 'Mẫu',
   present: 'Phải có',
   absent: 'Không có',
};

export default function RulesTable() {
   const { visibleRules, setQuery, toggleActive, deleteRule } = useRulesStore();
   const { isSearchOpen, searchQuery } = useSearchStore();

   // Ô tìm kiếm nằm trên header dùng chung, nên đồng bộ ngược vào store của rules.
   useEffect(() => {
      setQuery(isSearchOpen ? searchQuery : '');
   }, [isSearchOpen, searchQuery, setQuery]);

   const rules = visibleRules();

   const grouped = useMemo(() => {
      const buckets: Record<string, ChtkRule[]> = {};
      for (const rule of rules) (buckets[rule.groupId] ||= []).push(rule);
      return buckets;
   }, [rules]);

   if (rules.length === 0) {
      return (
         <div className="flex h-full items-center justify-center p-8 text-center">
            <div>
               <p className="text-sm font-medium">Không có tiêu chí nào khớp</p>
               <p className="mt-1 text-xs text-muted-foreground">
                  Thử bỏ bớt bộ lọc hoặc xoá từ khoá tìm kiếm.
               </p>
            </div>
         </div>
      );
   }

   return (
      <div className="w-full">
         {criteriaGroups
            .filter((group) => grouped[group.id]?.length)
            .map((group) => (
               <section key={group.id}>
                  <div
                     className="sticky top-0 z-10 flex h-10 items-center gap-2 px-6"
                     style={{ backgroundColor: `${group.color}0f` }}
                  >
                     <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: group.color }}
                     />
                     <span className="text-sm font-medium">
                        {group.code}. {group.name}
                     </span>
                     <span className="text-sm text-muted-foreground tabular">
                        {grouped[group.id].length}
                     </span>
                  </div>

                  {grouped[group.id].map((rule) => (
                     <RuleRow
                        key={rule.id}
                        rule={rule}
                        onToggle={() => toggleActive(rule.id)}
                        onDelete={() => deleteRule(rule.id)}
                     />
                  ))}
               </section>
            ))}
      </div>
   );
}

function RuleRow({
   rule,
   onToggle,
   onDelete,
}: {
   rule: ChtkRule;
   onToggle: () => void;
   onDelete: () => void;
}) {
   const checkType = getCheckType(rule.checkTypeId);

   return (
      <div
         className={cn(
            'flex items-center gap-3 border-b px-6 py-2.5 last:border-b-0 hover:bg-sidebar/50',
            !rule.active && 'opacity-55'
         )}
      >
         <span className="w-14 shrink-0 text-xs font-semibold text-muted-foreground tabular">
            {rule.code}
         </span>

         <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{rule.name}</p>
            {rule.note && <p className="truncate text-[11px] text-muted-foreground">{rule.note}</p>}
         </div>

         <span className="hidden w-24 shrink-0 text-xs text-muted-foreground lg:block">
            {ruleTypeLabels[rule.ruleType]}
         </span>

         <span className="w-40 shrink-0 truncate rounded bg-muted px-2 py-0.5 text-right font-mono text-[11px] tabular">
            {formatThreshold(rule)}
         </span>

         {/* Loại nhà áp dụng: rỗng nghĩa là mọi loại — nói rõ thay vì để trống. */}
         <span className="hidden w-32 shrink-0 truncate text-[11px] text-muted-foreground xl:block">
            {rule.appliesTo.length === 0
               ? 'Mọi loại nhà'
               : rule.appliesTo.map((id) => getHouseType(id)?.shortName ?? id).join(', ')}
         </span>

         {checkType && (
            <TooltipProvider delayDuration={200}>
               <Tooltip>
                  <TooltipTrigger asChild>
                     <span
                        className="flex size-5 shrink-0 items-center justify-center rounded text-[10px] font-bold"
                        style={{
                           backgroundColor: `${checkType.color}1f`,
                           color: checkType.color,
                        }}
                     >
                        {checkType.tier}
                     </span>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-72">
                     <p className="font-medium">
                        Nhóm {checkType.tier} — {checkType.name}
                     </p>
                     <p className="mt-1 text-xs opacity-80">{checkType.method}</p>
                  </TooltipContent>
               </Tooltip>
            </TooltipProvider>
         )}

         <Switch checked={rule.active} onCheckedChange={onToggle} className="shrink-0" />

         <DropdownMenu>
            <DropdownMenuTrigger asChild>
               <Button size="icon" variant="ghost" className="size-7 shrink-0">
                  <MoreHorizontal className="size-4" />
               </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
               <DropdownMenuItem>
                  <Pencil className="size-4" />
                  Sửa tiêu chí
               </DropdownMenuItem>
               <DropdownMenuSeparator />
               <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  <Trash2 className="size-4" />
                  Xoá tiêu chí
               </DropdownMenuItem>
            </DropdownMenuContent>
         </DropdownMenu>
      </div>
   );
}
