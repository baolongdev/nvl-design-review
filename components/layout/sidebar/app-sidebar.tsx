'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';

import { HelpButton } from '@/components/layout/sidebar/help-button';
import { NavInbox } from '@/components/layout/sidebar/nav-inbox';
import { NavZones } from '@/components/layout/sidebar/nav-zones';
import { NavWorkspace } from '@/components/layout/sidebar/nav-workspace';
import { NavAccount } from '@/components/layout/sidebar/nav-account';
import { NavFeatures } from '@/components/layout/sidebar/nav-features';
import { NavZonesSettings } from '@/components/layout/sidebar/nav-zones-settings';
import { OrgSwitcher } from '@/components/layout/sidebar/org-switcher';
import { BackToApp } from '@/components/layout/sidebar/back-to-app';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { chtkVersions } from '@/mock-data/criteria-groups';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
   const pathname = usePathname();
   const isSettings = pathname.includes('/settings');
   const activeChtk = chtkVersions.find((v) => v.available);

   return (
      <Sidebar data-tour="sidebar" collapsible="offcanvas" {...props}>
         <SidebarHeader>{isSettings ? <BackToApp /> : <OrgSwitcher />}</SidebarHeader>
         <SidebarContent>
            {isSettings ? (
               <>
                  <NavAccount />
                  <NavFeatures />
                  <NavZonesSettings />
               </>
            ) : (
               <>
                  <NavInbox />
                  <NavWorkspace />
                  <NavZones />
               </>
            )}
         </SidebarContent>
         <SidebarFooter>
            <div className="w-full flex flex-col gap-2">
               {/*
                  Bộ tiêu chuẩn đang áp dụng luôn hiển thị: mọi kết luận trên màn hình
                  chỉ có nghĩa khi biết nó được đối chiếu với phiên bản CHTK nào.
               */}
               {activeChtk && (
                  <Link
                     href={`/${ORG_SLUG}/rules`}
                     className="group flex items-center gap-2 rounded-lg border p-2.5 transition-colors hover:bg-sidebar-accent"
                  >
                     <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-success/10 text-success">
                        <ShieldCheck className="size-4" />
                     </div>
                     <div className="min-w-0 flex-1 leading-tight">
                        <div className="truncate text-xs font-semibold">{activeChtk.name}</div>
                        <div className="truncate text-[11px] text-muted-foreground">
                           {activeChtk.ruleCount} tiêu chí đang áp dụng
                        </div>
                     </div>
                  </Link>
               )}
               <div data-tour="sidebar-help" className="w-full flex items-center justify-between">
                  <HelpButton />
                  <Button size="xs" variant="secondary" asChild>
                     <Link href={`/${ORG_SLUG}/reviews/new`}>Thẩm định mới</Link>
                  </Button>
               </div>
            </div>
         </SidebarFooter>
      </Sidebar>
   );
}
