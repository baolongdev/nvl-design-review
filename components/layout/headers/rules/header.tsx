'use client';

import { Download, ListFilter, Plus, Upload, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuCheckboxItem,
   DropdownMenuContent,
   DropdownMenuSub,
   DropdownMenuSubContent,
   DropdownMenuSubTrigger,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { checkTypes, chtkVersions, criteriaGroups, houseTypes } from '@/mock-data/criteria-groups';
import { useRulesStore, type RulesFilters } from '@/store/rules-store';
import { TopBar } from '../top-bar';

const ruleTypeLabels: Record<string, string> = {
   min: 'Tối thiểu (≥)',
   max: 'Tối đa (≤)',
   exact: 'Bằng đúng (=)',
   range: 'Trong khoảng',
   list: 'Thuộc danh sách',
   pattern: 'Khớp mẫu',
   present: 'Phải có',
   absent: 'Không được có',
};

const facetLabels: Record<keyof RulesFilters, string> = {
   group: 'Nhóm CHTK',
   checkType: 'Loại kiểm tra',
   houseType: 'Loại nhà',
   ruleType: 'Phép so sánh',
};

export default function RulesHeader() {
   const { filters, toggleFilter, clearFilters, clearFilterType, getActiveFiltersCount, rules } =
      useRulesStore();
   const activeCount = getActiveFiltersCount();
   const activeChtk = chtkVersions.find((v) => v.available);

   const options: Record<keyof RulesFilters, { id: string; name: string; color?: string }[]> = {
      group: criteriaGroups.map((g) => ({
         id: g.id,
         name: `${g.code}. ${g.shortName}`,
         color: g.color,
      })),
      checkType: checkTypes.map((c) => ({
         id: c.id,
         name: `${c.tier}. ${c.name}`,
         color: c.color,
      })),
      houseType: houseTypes.map((h) => ({ id: h.id, name: h.name })),
      ruleType: Object.entries(ruleTypeLabels).map(([id, name]) => ({ id, name })),
   };

   return (
      <div className="w-full flex flex-col items-center">
         <TopBar
            title="Tiêu chuẩn CHTK"
            subtitle={`${activeChtk?.name ?? ''} · ${rules.filter((r) => r.active).length}/${rules.length} tiêu chí đang bật`}
            searchPlaceholder="Tìm mã hoặc tên tiêu chí…"
            actions={
               <>
                  <Button size="xs" variant="ghost">
                     <Upload className="size-3.5" />
                     <span className="hidden sm:inline">Nhập Excel</span>
                  </Button>
                  <Button size="xs" variant="ghost">
                     <Download className="size-3.5" />
                     <span className="hidden sm:inline">Xuất Excel</span>
                  </Button>
                  <Button size="xs">
                     <Plus className="size-3.5" />
                     Thêm tiêu chí
                  </Button>
               </>
            }
         />
         <div className="w-full flex justify-between items-center border-b py-1.5 px-6 h-10 gap-3">
            <div className="flex items-center gap-2 min-w-0">
               <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                     <Button size="xs" variant="secondary">
                        <ListFilter className="size-4 mr-1" />
                        Bộ lọc
                        {activeCount > 0 && (
                           <Badge variant="secondary" className="ml-1 h-4 px-1 text-[10px] tabular">
                              {activeCount}
                           </Badge>
                        )}
                     </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-52">
                     {(Object.keys(facetLabels) as (keyof RulesFilters)[]).map((facet) => (
                        <DropdownMenuSub key={facet}>
                           <DropdownMenuSubTrigger>
                              <span className="flex-1">{facetLabels[facet]}</span>
                              {filters[facet].length > 0 && (
                                 <span className="ml-2 text-xs text-muted-foreground tabular">
                                    {filters[facet].length}
                                 </span>
                              )}
                           </DropdownMenuSubTrigger>
                           <DropdownMenuSubContent className="w-64">
                              {options[facet].map((option) => (
                                 <DropdownMenuCheckboxItem
                                    key={option.id}
                                    checked={filters[facet].includes(option.id)}
                                    onCheckedChange={() => toggleFilter(facet, option.id)}
                                    onSelect={(e) => e.preventDefault()}
                                 >
                                    <span className="flex items-center gap-2 min-w-0">
                                       {option.color && (
                                          <span
                                             className="size-2 rounded-full shrink-0"
                                             style={{ backgroundColor: option.color }}
                                          />
                                       )}
                                       <span className="truncate">{option.name}</span>
                                    </span>
                                 </DropdownMenuCheckboxItem>
                              ))}
                           </DropdownMenuSubContent>
                        </DropdownMenuSub>
                     ))}
                  </DropdownMenuContent>
               </DropdownMenu>

               <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(Object.keys(facetLabels) as (keyof RulesFilters)[])
                     .filter((facet) => filters[facet].length > 0)
                     .map((facet) => (
                        <Button
                           key={facet}
                           size="xxs"
                           variant="outline"
                           className="shrink-0 text-xs"
                           onClick={() => clearFilterType(facet)}
                        >
                           {facetLabels[facet]}: {filters[facet].length}
                           <X className="size-3" />
                        </Button>
                     ))}
                  {activeCount > 0 && (
                     <Button
                        size="xxs"
                        variant="ghost"
                        className="shrink-0 text-xs text-muted-foreground"
                        onClick={clearFilters}
                     >
                        Xoá tất cả
                     </Button>
                  )}
               </div>
            </div>
         </div>
      </div>
   );
}
