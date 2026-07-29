'use client';

import Link from 'next/link';
import { ArrowUpDown, ListFilter, Plus, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
   DropdownMenu,
   DropdownMenuCheckboxItem,
   DropdownMenuContent,
   DropdownMenuLabel,
   DropdownMenuRadioGroup,
   DropdownMenuRadioItem,
   DropdownMenuSeparator,
   DropdownMenuSub,
   DropdownMenuSubContent,
   DropdownMenuSubTrigger,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { houseTypes } from '@/mock-data/criteria-groups';
import { reviewStatusMeta } from '@/lib/review-utils';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { zones } from '@/mock-data/zones';
import { useReviewsFilterStore, type ReviewsSort } from '@/store/reviews-filter-store';
import { TopBar } from '../top-bar';

const sortLabels: Record<ReviewsSort, string> = {
   'date-desc': 'Mới nhất trước',
   'date-asc': 'Cũ nhất trước',
   'code-asc': 'Mã hồ sơ A → Z',
   'code-desc': 'Mã hồ sơ Z → A',
   'passrate-desc': 'Tỷ lệ đạt cao → thấp',
   'passrate-asc': 'Tỷ lệ đạt thấp → cao',
   'actionable-desc': 'Nhiều việc cần xử lý nhất',
};

export default function ReviewsHeader() {
   const {
      filters,
      toggleFilter,
      clearFilters,
      clearFilterType,
      getActiveFiltersCount,
      sort,
      setSort,
   } = useReviewsFilterStore();
   const activeCount = getActiveFiltersCount();

   return (
      <div className="w-full flex flex-col items-center">
         <TopBar
            title="Hồ sơ thẩm định"
            searchPlaceholder="Tìm theo mã hồ sơ, tên file…"
            actions={
               <Button size="xs" asChild>
                  <Link href={`/${ORG_SLUG}/reviews/new`}>
                     <Plus className="size-3.5" />
                     Thẩm định mới
                  </Link>
               </Button>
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
                     <DropdownMenuSub>
                        <DropdownMenuSubTrigger>Trạng thái</DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="w-56">
                           {Object.entries(reviewStatusMeta).map(([id, meta]) => (
                              <DropdownMenuCheckboxItem
                                 key={id}
                                 checked={filters.status.includes(id)}
                                 onCheckedChange={() => toggleFilter('status', id)}
                                 onSelect={(e) => e.preventDefault()}
                              >
                                 {meta.label}
                              </DropdownMenuCheckboxItem>
                           ))}
                        </DropdownMenuSubContent>
                     </DropdownMenuSub>
                     <DropdownMenuSub>
                        <DropdownMenuSubTrigger>Phân khu</DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="w-56">
                           {zones.map((zone) => (
                              <DropdownMenuCheckboxItem
                                 key={zone.id}
                                 checked={filters.zone.includes(zone.id)}
                                 onCheckedChange={() => toggleFilter('zone', zone.id)}
                                 onSelect={(e) => e.preventDefault()}
                              >
                                 {zone.name}
                              </DropdownMenuCheckboxItem>
                           ))}
                        </DropdownMenuSubContent>
                     </DropdownMenuSub>
                     <DropdownMenuSub>
                        <DropdownMenuSubTrigger>Loại nhà</DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="w-60">
                           {houseTypes.map((ht) => (
                              <DropdownMenuCheckboxItem
                                 key={ht.id}
                                 checked={filters.houseType.includes(ht.id)}
                                 onCheckedChange={() => toggleFilter('houseType', ht.id)}
                                 onSelect={(e) => e.preventDefault()}
                              >
                                 {ht.name}
                              </DropdownMenuCheckboxItem>
                           ))}
                        </DropdownMenuSubContent>
                     </DropdownMenuSub>
                  </DropdownMenuContent>
               </DropdownMenu>

               <div className="flex items-center gap-1.5 overflow-x-auto">
                  {(['status', 'zone', 'houseType'] as const)
                     .filter((type) => filters[type].length > 0)
                     .map((type) => (
                        <Button
                           key={type}
                           size="xxs"
                           variant="outline"
                           className="shrink-0 text-xs"
                           onClick={() => clearFilterType(type)}
                        >
                           {type === 'status'
                              ? 'Trạng thái'
                              : type === 'zone'
                                ? 'Phân khu'
                                : 'Loại nhà'}
                           : {filters[type].length}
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

            <DropdownMenu>
               <DropdownMenuTrigger asChild>
                  <Button size="xs" variant="secondary">
                     <ArrowUpDown className="size-4 mr-1" />
                     Sắp xếp
                  </Button>
               </DropdownMenuTrigger>
               <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Sắp xếp theo</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioGroup
                     value={sort}
                     onValueChange={(value) => setSort(value as ReviewsSort)}
                  >
                     {(Object.keys(sortLabels) as ReviewsSort[]).map((key) => (
                        <DropdownMenuRadioItem key={key} value={key} className="text-xs">
                           {sortLabels[key]}
                        </DropdownMenuRadioItem>
                     ))}
                  </DropdownMenuRadioGroup>
               </DropdownMenuContent>
            </DropdownMenu>
         </div>
      </div>
   );
}
