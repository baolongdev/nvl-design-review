'use client';

import {
   SidebarGroup,
   SidebarMenu,
   SidebarMenuBadge,
   SidebarMenuButton,
   SidebarMenuItem,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { inboxItems } from '@/mock-data/sidebar-nav';
import { useNotificationsStore } from '@/store/notifications-store';
import { useFindingsStore } from '@/store/findings-store';
import { currentUser } from '@/mock-data/users';
import { actionableVerdicts } from '@/mock-data/verdicts';

export function NavInbox() {
   const pathname = usePathname();
   const unread = useNotificationsStore((s) => s.notifications.filter((n) => !n.read).length);
   const myOpen = useFindingsStore(
      (s) =>
         s.findings.filter(
            (f) => f.assignee?.id === currentUser.id && actionableVerdicts.includes(f.verdictId)
         ).length
   );

   const counts: Record<string, number> = {
      'Hộp thư': unread,
      'Việc của tôi': myOpen,
   };

   return (
      <SidebarGroup data-tour="nav-inbox" className="group-data-[collapsible=icon]:hidden">
         <SidebarMenu>
            {inboxItems.map((item) => {
               const href = item.url.split('?')[0];
               const count = counts[item.name] ?? 0;
               return (
                  <SidebarMenuItem key={item.name}>
                     <SidebarMenuButton asChild isActive={pathname === href}>
                        <Link href={item.url}>
                           <item.icon />
                           <span>{item.name}</span>
                        </Link>
                     </SidebarMenuButton>
                     {count > 0 && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
                  </SidebarMenuItem>
               );
            })}
         </SidebarMenu>
      </SidebarGroup>
   );
}
