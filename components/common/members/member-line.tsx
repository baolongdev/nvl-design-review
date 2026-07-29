import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { roleLabels, statusUserColors, type User } from '@/mock-data/users';
import { format } from 'date-fns';
import { ZonesTooltip } from './zones-tooltip';

export default function MemberLine({ user, openCount }: { user: User; openCount: number }) {
   return (
      <div className="w-full flex items-center py-3 px-6 border-b hover:bg-sidebar/50 border-muted-foreground/5 text-sm last:border-b-0">
         <div className="w-[60%] md:w-[45%] lg:w-[38%] flex items-center gap-2">
            <div className="relative">
               <Avatar className="size-8 shrink-0">
                  <AvatarImage src={user.avatarUrl} alt={user.fullName} />
                  <AvatarFallback>{user.fullName[0]}</AvatarFallback>
               </Avatar>
               <span
                  className="border-background absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full border-2"
                  style={{ backgroundColor: statusUserColors[user.status] }}
               >
                  <span className="sr-only">{user.status}</span>
               </span>
            </div>
            <div className="flex flex-col items-start overflow-hidden">
               <span className="font-medium truncate w-full">{user.fullName}</span>
               <span className="text-xs text-muted-foreground truncate w-full">{user.email}</span>
            </div>
         </div>

         <div className="w-[40%] md:w-[25%] lg:w-[20%] text-xs">
            <div className="truncate">{roleLabels[user.role]}</div>
            <div className="truncate text-muted-foreground">{user.department}</div>
         </div>

         {/* Số tiêu chí đang chờ người này xử lý — cột hữu ích nhất khi cần phân bổ việc. */}
         <div className="hidden md:block w-[15%] text-xs">
            {openCount > 0 ? (
               <span className="font-medium text-destructive tabular">{openCount} việc mở</span>
            ) : (
               <span className="text-muted-foreground">—</span>
            )}
         </div>

         <div className="hidden lg:block w-[12%] text-xs text-muted-foreground tabular">
            {format(new Date(user.joinedDate), 'MM/yyyy')}
         </div>

         <div className="hidden md:flex md:w-[15%] text-xs text-muted-foreground">
            <ZonesTooltip zoneIds={user.zoneIds} />
         </div>
      </div>
   );
}
