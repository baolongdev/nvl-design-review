'use client';

import { useMemo } from 'react';
import { ListFilter, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuCheckboxItem,
   DropdownMenuContent,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuSub,
   DropdownMenuSubContent,
   DropdownMenuSubTrigger,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { checkTypes, criteriaGroups } from '@/mock-data/criteria-groups';
import { severities } from '@/mock-data/severities';
import { users } from '@/mock-data/users';
import { verdicts } from '@/mock-data/verdicts';
import { useFilterStore, type FilterType } from '@/store/filter-store';

interface Facet {
   type: FilterType;
   label: string;
   options: { id: string; name: string; color?: string; hint?: string }[];
}

export function FindingsFilter({ showReviewFacet = true }: { showReviewFacet?: boolean }) {
   const { filters, toggleFilter, clearFilters, clearFilterType, getActiveFiltersCount } =
      useFilterStore();

   const facets = useMemo<Facet[]>(() => {
      const base: Facet[] = [
         {
            type: 'verdict',
            label: 'Kết luận',
            options: verdicts.map((v) => ({ id: v.id, name: v.name, color: v.color })),
         },
         {
            type: 'severity',
            label: 'Mức độ',
            options: severities.map((s) => ({ id: s.id, name: s.name })),
         },
         {
            type: 'group',
            label: 'Nhóm CHTK',
            options: criteriaGroups.map((g) => ({
               id: g.id,
               name: `${g.code}. ${g.shortName}`,
               color: g.color,
            })),
         },
         {
            type: 'checkType',
            label: 'Loại kiểm tra',
            options: checkTypes.map((c) => ({
               id: c.id,
               name: `${c.tier}. ${c.name}`,
               color: c.color,
               hint: c.expectedConfidence,
            })),
         },
         {
            type: 'assignee',
            label: 'Người xử lý',
            options: [
               { id: 'unassigned', name: 'Chưa giao' },
               ...users.map((u) => ({ id: u.id, name: u.fullName })),
            ],
         },
      ];
      return showReviewFacet ? base : base;
   }, [showReviewFacet]);

   const activeCount = getActiveFiltersCount();

   return (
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
            <DropdownMenuContent align="start" className="w-56">
               <DropdownMenuLabel>Lọc kết quả tiêu chí</DropdownMenuLabel>
               <DropdownMenuSeparator />
               {facets.map((facet) => (
                  <DropdownMenuSub key={facet.type}>
                     <DropdownMenuSubTrigger>
                        <span className="flex-1">{facet.label}</span>
                        {filters[facet.type].length > 0 && (
                           <span className="ml-2 text-xs text-muted-foreground tabular">
                              {filters[facet.type].length}
                           </span>
                        )}
                     </DropdownMenuSubTrigger>
                     <DropdownMenuSubContent className="w-64">
                        {facet.options.map((option) => (
                           <DropdownMenuCheckboxItem
                              key={option.id}
                              checked={filters[facet.type].includes(option.id)}
                              onCheckedChange={() => toggleFilter(facet.type, option.id)}
                              onSelect={(e) => e.preventDefault()}
                           >
                              <span className="flex items-center gap-2 flex-1 min-w-0">
                                 {option.color && (
                                    <span
                                       className="size-2 rounded-full shrink-0"
                                       style={{ backgroundColor: option.color }}
                                    />
                                 )}
                                 <span className="truncate">{option.name}</span>
                              </span>
                              {option.hint && (
                                 <span className="ml-2 text-[11px] text-muted-foreground shrink-0">
                                    {option.hint}
                                 </span>
                              )}
                           </DropdownMenuCheckboxItem>
                        ))}
                     </DropdownMenuSubContent>
                  </DropdownMenuSub>
               ))}
            </DropdownMenuContent>
         </DropdownMenu>

         {/* Chip cho từng nhóm lọc đang bật — bỏ lọc nhanh không cần mở lại menu. */}
         <div className="flex items-center gap-1.5 overflow-x-auto">
            {facets
               .filter((facet) => filters[facet.type].length > 0)
               .map((facet) => (
                  <Button
                     key={facet.type}
                     size="xxs"
                     variant="outline"
                     className="shrink-0 text-xs"
                     onClick={() => clearFilterType(facet.type)}
                  >
                     {facet.label}: {filters[facet.type].length}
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
   );
}
