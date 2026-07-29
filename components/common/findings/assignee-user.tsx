'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { roleLabels, statusUserColors, users, type User } from '@/mock-data/users';
import { useFindingsStore } from '@/store/findings-store';
import { CheckIcon, CircleUserRound, UserIcon } from 'lucide-react';
import { useState } from 'react';

interface AssigneeUserProps {
   user: User | null;
   findingId: string;
}

export function AssigneeUser({ user, findingId }: AssigneeUserProps) {
   const [open, setOpen] = useState(false);
   const { updateAssignee } = useFindingsStore();

   // Chỉ DMD và TVTK mới nhận được việc — khách và quản trị không nằm trong luồng xử lý.
   const assignable = users.filter((u) => u.role === 'dmd' || u.role === 'tvtk');

   const pick = (next: User | null) => (e: React.MouseEvent) => {
      e.stopPropagation();
      updateAssignee(findingId, next);
      setOpen(false);
   };

   return (
      <DropdownMenu open={open} onOpenChange={setOpen}>
         <DropdownMenuTrigger asChild>
            <button
               className="relative w-fit focus:outline-none"
               onClick={(e) => e.stopPropagation()}
               aria-label={user ? `Người xử lý: ${user.fullName}` : 'Chưa giao'}
            >
               {user ? (
                  <Avatar className="size-6 shrink-0">
                     <AvatarImage src={user.avatarUrl} alt={user.fullName} />
                     <AvatarFallback>{user.fullName[0]}</AvatarFallback>
                  </Avatar>
               ) : (
                  <div className="size-6 flex items-center justify-center">
                     <CircleUserRound className="size-5 text-muted-foreground" />
                  </div>
               )}
               {user && (
                  <span
                     className="border-background absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full border-2"
                     style={{ backgroundColor: statusUserColors[user.status] }}
                  />
               )}
            </button>
         </DropdownMenuTrigger>
         <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>Giao cho…</DropdownMenuLabel>
            <DropdownMenuItem onClick={pick(null)}>
               <UserIcon className="size-4" />
               <span className="flex-1">Chưa giao</span>
               {!user && <CheckIcon className="size-4" />}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {assignable.map((candidate) => (
               <DropdownMenuItem key={candidate.id} onClick={pick(candidate)}>
                  <Avatar className="size-5">
                     <AvatarImage src={candidate.avatarUrl} alt={candidate.fullName} />
                     <AvatarFallback>{candidate.fullName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 leading-tight">
                     <div className="truncate text-xs">{candidate.fullName}</div>
                     <div className="truncate text-[11px] text-muted-foreground">
                        {roleLabels[candidate.role]}
                     </div>
                  </div>
                  {user?.id === candidate.id && <CheckIcon className="size-4 shrink-0" />}
               </DropdownMenuItem>
            ))}
         </DropdownMenuContent>
      </DropdownMenu>
   );
}
