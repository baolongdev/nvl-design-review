'use client';

import { FileDown, LayoutList, MoreHorizontal, Sparkles } from 'lucide-react';

import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
   SidebarGroup,
   SidebarGroupLabel,
   SidebarMenu,
   SidebarMenuButton,
   SidebarMenuItem,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { workspaceItems } from '@/mock-data/sidebar-nav';

export function NavWorkspace() {
   const pathname = usePathname();

   return (
      <SidebarGroup data-tour="nav-workspace" className="group-data-[collapsible=icon]:hidden">
         <SidebarGroupLabel>Không gian làm việc</SidebarGroupLabel>
         <SidebarMenu>
            {workspaceItems.map((item) => {
               const href = item.url.split('?')[0];
               const isActive = pathname === href || pathname.startsWith(`${href}/`);
               return (
                  <SidebarMenuItem key={item.name}>
                     <SidebarMenuButton asChild isActive={isActive}>
                        <Link href={item.url}>
                           <item.icon />
                           <span>{item.name}</span>
                        </Link>
                     </SidebarMenuButton>
                  </SidebarMenuItem>
               );
            })}
            <SidebarMenuItem>
               <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                     <SidebarMenuButton asChild>
                        <span>
                           <MoreHorizontal />
                           <span>Thêm</span>
                        </span>
                     </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 rounded-lg" side="bottom" align="start">
                     <DropdownMenuItem>
                        <Sparkles className="text-muted-foreground" />
                        <span>Nhật ký chạy AI</span>
                     </DropdownMenuItem>
                     <DropdownMenuItem>
                        <FileDown className="text-muted-foreground" />
                        <span>Báo cáo đã xuất</span>
                     </DropdownMenuItem>
                     <DropdownMenuSeparator />
                     <DropdownMenuItem>
                        <LayoutList className="text-muted-foreground" />
                        <span>Tuỳ chỉnh thanh bên</span>
                     </DropdownMenuItem>
                  </DropdownMenuContent>
               </DropdownMenu>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarGroup>
   );
}
