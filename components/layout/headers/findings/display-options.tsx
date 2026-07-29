'use client';

import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useViewStore, type ViewType } from '@/store/view-store';
import { useGroupByStore, type GroupBy } from '@/store/group-by-store';
import { LayoutGrid, LayoutList, SlidersHorizontal } from 'lucide-react';

const groupByLabels: Record<GroupBy, string> = {
   verdict: 'Kết luận thẩm định',
   group: 'Nhóm tiêu chí CHTK',
   checkType: 'Loại kiểm tra',
};

export function FindingsDisplayOptions() {
   const { viewType, setViewType } = useViewStore();
   const { groupBy, setGroupBy } = useGroupByStore();

   return (
      <DropdownMenu>
         <DropdownMenuTrigger asChild>
            <Button className="relative" size="xs" variant="secondary">
               <SlidersHorizontal className="size-4 mr-1" />
               Hiển thị
               {(viewType === 'grid' || groupBy !== 'verdict') && (
                  <span className="absolute right-0 top-0 size-2 rounded-full bg-primary" />
               )}
            </Button>
         </DropdownMenuTrigger>
         <DropdownMenuContent className="w-72 p-3" align="end">
            <DropdownMenuLabel className="px-0 pt-0">Kiểu xem</DropdownMenuLabel>
            <div className="flex gap-2">
               <ViewOption
                  active={viewType === 'list'}
                  onClick={() => setViewType('list')}
                  icon={<LayoutList className="size-4" />}
                  label="Danh sách"
               />
               <ViewOption
                  active={viewType === 'grid'}
                  onClick={() => setViewType('grid')}
                  icon={<LayoutGrid className="size-4" />}
                  label="Bảng cột"
               />
            </div>

            <DropdownMenuSeparator className="my-3" />

            <DropdownMenuLabel className="px-0 pt-0">Nhóm theo</DropdownMenuLabel>
            {(Object.keys(groupByLabels) as GroupBy[]).map((key) => (
               <DropdownMenuItem
                  key={key}
                  onClick={() => setGroupBy(key)}
                  className={cn('text-xs', groupBy === key && 'bg-accent')}
               >
                  {groupByLabels[key]}
               </DropdownMenuItem>
            ))}
         </DropdownMenuContent>
      </DropdownMenu>
   );
}

function ViewOption({
   active,
   onClick,
   icon,
   label,
}: {
   active: boolean;
   onClick: () => void;
   icon: React.ReactNode;
   label: string;
}) {
   return (
      <button
         type="button"
         onClick={onClick}
         className={cn(
            'flex flex-1 flex-col items-center gap-1 rounded-md border p-2 text-xs transition-colors hover:bg-accent',
            active ? 'border-primary bg-primary/5 text-primary' : 'border-border'
         )}
      >
         {icon}
         {label}
      </button>
   );
}

export type { ViewType };
