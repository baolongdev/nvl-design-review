'use client';

import { ListFilter, UserPlus, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuCheckboxItem,
   DropdownMenuContent,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { roleLabels, type User } from '@/mock-data/users';
import { useMembersFilterStore } from '@/store/members-filter-store';
import { TopBar } from '../top-bar';

export default function MembersHeader() {
   const { filters, toggleFilter, clearFilterType, getActiveFiltersCount } =
      useMembersFilterStore();
   const activeCount = getActiveFiltersCount();

   return (
      <div className="w-full flex flex-col items-center">
         <TopBar
            title="Thành viên"
            searchPlaceholder="Tìm theo tên, email…"
            actions={
               <Button size="xs" variant="secondary">
                  <UserPlus className="size-3.5" />
                  Mời thành viên
               </Button>
            }
         />
         <div className="w-full flex justify-between items-center border-b py-1.5 px-6 h-10 gap-3">
            <div className="flex items-center gap-2">
               <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                     <Button size="xs" variant="secondary">
                        <ListFilter className="size-4 mr-1" />
                        Vai trò
                        {activeCount > 0 && (
                           <Badge variant="secondary" className="ml-1 h-4 px-1 text-[10px] tabular">
                              {activeCount}
                           </Badge>
                        )}
                     </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                     <DropdownMenuLabel>Lọc theo vai trò</DropdownMenuLabel>
                     <DropdownMenuSeparator />
                     {(Object.keys(roleLabels) as User['role'][]).map((role) => (
                        <DropdownMenuCheckboxItem
                           key={role}
                           checked={filters.role.includes(role)}
                           onCheckedChange={() => toggleFilter('role', role)}
                           onSelect={(e) => e.preventDefault()}
                        >
                           {roleLabels[role]}
                        </DropdownMenuCheckboxItem>
                     ))}
                  </DropdownMenuContent>
               </DropdownMenu>
               {activeCount > 0 && (
                  <Button
                     size="xxs"
                     variant="ghost"
                     className="text-xs text-muted-foreground"
                     onClick={() => clearFilterType('role')}
                  >
                     Xoá lọc
                     <X className="size-3" />
                  </Button>
               )}
            </div>
         </div>
      </div>
   );
}
