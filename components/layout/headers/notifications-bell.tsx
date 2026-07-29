'use client';

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Bell, CheckCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { getNotificationIcon } from '@/lib/notification-utils';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { useNotificationsStore } from '@/store/notifications-store';

export function NotificationsBell() {
   const { notifications, markAllAsRead, markAsRead } = useNotificationsStore();
   const unread = notifications.filter((n) => !n.read).length;

   return (
      <Popover>
         <PopoverTrigger asChild>
            <Button
               variant="ghost"
               size="icon"
               className="h-8 w-8 relative"
               data-tour="notifications-bell"
               aria-label="Thông báo"
            >
               <Bell className="h-4 w-4" />
               {unread > 0 && (
                  <span className="absolute right-1 top-1 flex size-1.5 rounded-full bg-primary" />
               )}
            </Button>
         </PopoverTrigger>
         <PopoverContent align="end" className="w-96 p-0">
            <div className="flex items-center justify-between px-3 py-2">
               <span className="text-sm font-semibold">
                  Thông báo
                  {unread > 0 && <span className="text-muted-foreground"> · {unread}</span>}
               </span>
               <Button size="xs" variant="ghost" onClick={markAllAsRead} disabled={unread === 0}>
                  <CheckCheck className="size-3.5 mr-1" />
                  Đánh dấu đã đọc
               </Button>
            </div>
            <Separator />
            <div className="max-h-96 overflow-y-auto">
               {notifications.slice(0, 8).map((n) => (
                  <Link
                     key={n.id}
                     href={`/${ORG_SLUG}/reviews/${n.reviewId}`}
                     onClick={() => markAsRead(n.id)}
                     className={cn(
                        'flex gap-2.5 px-3 py-2.5 border-b last:border-b-0 hover:bg-accent/50 transition-colors',
                        !n.read && 'bg-primary/[0.04]'
                     )}
                  >
                     <div className="mt-0.5 shrink-0">{getNotificationIcon(n.type, 'size-4')}</div>
                     <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                           <span className="text-xs font-medium leading-snug flex-1">
                              {n.title}
                           </span>
                           {!n.read && (
                              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                           )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2 leading-snug">
                           {n.content}
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                           {n.actor.fullName} ·{' '}
                           {formatDistanceToNow(new Date(n.timestamp), {
                              addSuffix: true,
                              locale: vi,
                           })}
                        </p>
                     </div>
                  </Link>
               ))}
            </div>
            <Separator />
            <Link
               href={`/${ORG_SLUG}/inbox`}
               className="block px-3 py-2 text-center text-xs font-medium text-primary hover:underline"
            >
               Xem tất cả trong hộp thư
            </Link>
         </PopoverContent>
      </Popover>
   );
}
