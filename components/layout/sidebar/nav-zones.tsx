'use client';

import {
   Archive,
   Bell,
   ChevronRight,
   FileSearch,
   FileStack,
   Link as LinkIcon,
   MoreHorizontal,
   Ruler,
   Settings,
   Users,
} from 'lucide-react';
import Link from 'next/link';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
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
   SidebarMenuAction,
   SidebarMenuButton,
   SidebarMenuItem,
   SidebarMenuSub,
   SidebarMenuSubButton,
   SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { joinedZones } from '@/mock-data/zones';

export function NavZones() {
   const zones = joinedZones();

   return (
      <SidebarGroup data-tour="nav-zones">
         <SidebarGroupLabel>Phân khu của bạn</SidebarGroupLabel>
         <SidebarMenu>
            {zones.map((zone, index) => (
               <Collapsible
                  key={zone.id}
                  asChild
                  defaultOpen={index === 0}
                  className="group/collapsible"
               >
                  <SidebarMenuItem>
                     <CollapsibleTrigger asChild>
                        <SidebarMenuButton tooltip={zone.fullName}>
                           <div
                              className="inline-flex size-6 items-center justify-center rounded shrink-0"
                              style={{ backgroundColor: `${zone.color}1a`, color: zone.color }}
                           >
                              <zone.icon className="size-3.5" />
                           </div>
                           <span className="text-sm truncate">{zone.name}</span>
                           <span className="w-3 shrink-0">
                              <ChevronRight className="w-full transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                           </span>
                           <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                 <SidebarMenuAction asChild showOnHover>
                                    <div>
                                       <MoreHorizontal />
                                       <span className="sr-only">Tuỳ chọn</span>
                                    </div>
                                 </SidebarMenuAction>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                 className="w-52 rounded-lg"
                                 side="right"
                                 align="start"
                              >
                                 <DropdownMenuItem>
                                    <Settings className="size-4" />
                                    <span>Cài đặt phân khu</span>
                                 </DropdownMenuItem>
                                 <DropdownMenuItem>
                                    <LinkIcon className="size-4" />
                                    <span>Sao chép liên kết</span>
                                 </DropdownMenuItem>
                                 <DropdownMenuItem>
                                    <Archive className="size-4" />
                                    <span>Hồ sơ đã lưu trữ</span>
                                 </DropdownMenuItem>
                                 <DropdownMenuSeparator />
                                 <DropdownMenuItem>
                                    <Bell className="size-4" />
                                    <span>Theo dõi phân khu</span>
                                 </DropdownMenuItem>
                                 <DropdownMenuSeparator />
                                 <DropdownMenuItem>
                                    <span>Rời phân khu…</span>
                                 </DropdownMenuItem>
                              </DropdownMenuContent>
                           </DropdownMenu>
                        </SidebarMenuButton>
                     </CollapsibleTrigger>
                     <CollapsibleContent>
                        <SidebarMenuSub>
                           <SidebarMenuSubItem>
                              <SidebarMenuSubButton asChild>
                                 <Link href={`/${ORG_SLUG}/zone/${zone.id}/reviews`}>
                                    <FileStack size={14} />
                                    <span>Hồ sơ thẩm định</span>
                                 </Link>
                              </SidebarMenuSubButton>
                           </SidebarMenuSubItem>
                           <SidebarMenuSubItem>
                              <SidebarMenuSubButton asChild>
                                 <Link href={`/${ORG_SLUG}/zone/${zone.id}/findings`}>
                                    <FileSearch size={14} />
                                    <span>Kết quả tiêu chí</span>
                                 </Link>
                              </SidebarMenuSubButton>
                           </SidebarMenuSubItem>
                           <SidebarMenuSubItem>
                              <SidebarMenuSubButton asChild>
                                 <Link
                                    href={`/${ORG_SLUG}/rules?houseType=${zone.primaryHouseType}`}
                                 >
                                    <Ruler size={14} />
                                    <span>Ngưỡng áp dụng</span>
                                 </Link>
                              </SidebarMenuSubButton>
                           </SidebarMenuSubItem>
                           <SidebarMenuSubItem>
                              <SidebarMenuSubButton asChild>
                                 <Link href={`/${ORG_SLUG}/members?zone=${zone.id}`}>
                                    <Users size={14} />
                                    <span>Thành viên</span>
                                 </Link>
                              </SidebarMenuSubButton>
                           </SidebarMenuSubItem>
                        </SidebarMenuSub>
                     </CollapsibleContent>
                  </SidebarMenuItem>
               </Collapsible>
            ))}
         </SidebarMenu>
      </SidebarGroup>
   );
}
