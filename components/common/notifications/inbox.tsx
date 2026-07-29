'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { CheckCheck, Inbox as InboxIcon } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { getNotificationIcon, notificationTypeLabels } from '@/lib/notification-utils';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { getReview } from '@/mock-data/reviews';
import { useNotificationsStore } from '@/store/notifications-store';

export default function Inbox() {
   const {
      notifications,
      selectedNotification,
      setSelectedNotification,
      markAsRead,
      markAllAsRead,
   } = useNotificationsStore();

   // Mở sẵn thông báo đầu tiên để khung phải không trống khi vào trang.
   useEffect(() => {
      if (!selectedNotification && notifications.length) {
         setSelectedNotification(notifications[0]);
      }
   }, [notifications, selectedNotification, setSelectedNotification]);

   const unread = notifications.filter((n) => !n.read).length;
   const review = selectedNotification ? getReview(selectedNotification.reviewId) : undefined;

   return (
      <div className="flex h-full">
         <aside className="w-full max-w-sm shrink-0 border-r">
            <div className="flex h-10 items-center justify-between border-b px-4">
               <span className="text-sm font-medium">
                  Hộp thư
                  {unread > 0 && <span className="ml-1.5 text-muted-foreground">{unread} mới</span>}
               </span>
               <Button size="xs" variant="ghost" onClick={markAllAsRead} disabled={unread === 0}>
                  <CheckCheck className="size-3.5" />
               </Button>
            </div>

            <div className="overflow-y-auto">
               {notifications.map((n) => (
                  <button
                     key={n.id}
                     onClick={() => {
                        setSelectedNotification(n);
                        markAsRead(n.id);
                     }}
                     className={cn(
                        'flex w-full gap-2.5 border-b px-4 py-3 text-left transition-colors',
                        selectedNotification?.id === n.id ? 'bg-accent' : 'hover:bg-accent/50',
                        !n.read && 'bg-primary/[0.04]'
                     )}
                  >
                     <div className="mt-0.5 shrink-0">{getNotificationIcon(n.type, 'size-4')}</div>
                     <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                           <span className="flex-1 text-xs font-medium leading-snug">
                              {n.title}
                           </span>
                           {!n.read && (
                              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                           )}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                           {n.content}
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                           {formatDistanceToNow(new Date(n.timestamp), {
                              addSuffix: true,
                              locale: vi,
                           })}
                        </p>
                     </div>
                  </button>
               ))}
            </div>
         </aside>

         <section className="min-w-0 flex-1">
            {selectedNotification ? (
               <div className="p-6">
                  <div className="flex items-center gap-2">
                     {getNotificationIcon(selectedNotification.type, 'size-4')}
                     <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
                        {notificationTypeLabels[selectedNotification.type]}
                     </span>
                     <span className="text-[11px] text-muted-foreground">
                        {formatDistanceToNow(new Date(selectedNotification.timestamp), {
                           addSuffix: true,
                           locale: vi,
                        })}
                     </span>
                  </div>

                  <h1 className="mt-3 text-lg font-semibold">{selectedNotification.title}</h1>

                  <div className="mt-3 flex items-center gap-2">
                     <Avatar className="size-6">
                        <AvatarImage
                           src={selectedNotification.actor.avatarUrl}
                           alt={selectedNotification.actor.fullName}
                        />
                        <AvatarFallback>{selectedNotification.actor.fullName[0]}</AvatarFallback>
                     </Avatar>
                     <span className="text-xs">
                        {selectedNotification.actor.fullName}
                        <span className="text-muted-foreground">
                           {' '}
                           · {selectedNotification.actor.department}
                        </span>
                     </span>
                  </div>

                  <Separator className="my-4" />

                  <p className="text-sm leading-relaxed">{selectedNotification.content}</p>

                  {review && (
                     <div className="mt-5 rounded-lg border p-4">
                        <p className="text-xs text-muted-foreground">Hồ sơ liên quan</p>
                        <p className="mt-1 text-sm font-semibold">
                           {review.code} — {review.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                           {review.fileName} · {review.totalPages} trang
                        </p>
                        <div className="mt-3 flex gap-2">
                           <Button size="xs" asChild>
                              <Link
                                 href={
                                    selectedNotification.findingId
                                       ? `/${ORG_SLUG}/reviews/${review.id}?finding=${selectedNotification.findingId}`
                                       : `/${ORG_SLUG}/reviews/${review.id}`
                                 }
                              >
                                 Mở hồ sơ
                              </Link>
                           </Button>
                           <Button size="xs" variant="outline">
                              Đánh dấu chưa đọc
                           </Button>
                        </div>
                     </div>
                  )}
               </div>
            ) : (
               <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                  <InboxIcon className="size-8" />
                  <p className="text-sm">Chọn một thông báo để xem chi tiết</p>
               </div>
            )}
         </section>
      </div>
   );
}
