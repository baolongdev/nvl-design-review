'use client';

import * as React from 'react';
import { ChevronsUpDown, Plus } from 'lucide-react';

import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuGroup,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuShortcut,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ThemeToggle } from '../theme-toggle';
import Link from 'next/link';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { currentUser } from '@/mock-data/users';

export function OrgSwitcher() {
   return (
      <SidebarMenu>
         <SidebarMenuItem>
            <DropdownMenu>
               <div data-tour="org-switcher" className="w-full flex gap-1 items-center pt-2">
                  <DropdownMenuTrigger asChild>
                     <SidebarMenuButton
                        size="lg"
                        className="h-8 p-1 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                     >
                        <div className="flex aspect-square size-6 items-center justify-center rounded bg-primary text-primary-foreground text-[10px] font-bold tracking-tight">
                           NVL
                        </div>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                           <span className="truncate font-semibold">GMS_NVLG</span>
                        </div>
                        <ChevronsUpDown className="ml-auto" />
                     </SidebarMenuButton>
                  </DropdownMenuTrigger>

                  <ThemeToggle />

                  <TooltipProvider delayDuration={200}>
                     <Tooltip>
                        <TooltipTrigger asChild>
                           <Button
                              size="icon"
                              variant="secondary"
                              className="size-8"
                              data-tour="new-review"
                              asChild
                           >
                              <Link href={`/${ORG_SLUG}/reviews/new`}>
                                 <Plus className="size-4" />
                                 <span className="sr-only">Thẩm định hồ sơ mới</span>
                              </Link>
                           </Button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">Thẩm định hồ sơ mới</TooltipContent>
                     </Tooltip>
                  </TooltipProvider>
               </div>

               <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-64 rounded-lg"
                  side="bottom"
                  align="start"
                  sideOffset={4}
               >
                  <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                     {currentUser.fullName} · {currentUser.department}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                     <DropdownMenuItem asChild>
                        <Link href={`/${ORG_SLUG}/settings/general`}>
                           Cài đặt
                           <DropdownMenuShortcut>G rồi S</DropdownMenuShortcut>
                        </Link>
                     </DropdownMenuItem>
                     <DropdownMenuItem asChild>
                        <Link href={`/${ORG_SLUG}/members`}>Mời và quản lý thành viên</Link>
                     </DropdownMenuItem>
                     <DropdownMenuItem asChild>
                        <Link href={`/${ORG_SLUG}/rules`}>Quản lý bộ tiêu chuẩn CHTK</Link>
                     </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                     <DropdownMenuItem asChild>
                        <Link href={`/${ORG_SLUG}/settings/integrations`}>
                           Kết nối Autodesk ACC
                        </Link>
                     </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                     Đăng xuất
                     <DropdownMenuShortcut>⌥⇧Q</DropdownMenuShortcut>
                  </DropdownMenuItem>
               </DropdownMenuContent>
            </DropdownMenu>
         </SidebarMenuItem>
      </SidebarMenu>
   );
}
