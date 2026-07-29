'use client';

import Link from 'next/link';
import { PlusIcon } from 'lucide-react';

import {
   SidebarGroup,
   SidebarGroupLabel,
   SidebarMenu,
   SidebarMenuButton,
   SidebarMenuItem,
} from '@/components/ui/sidebar';
import { joinedZones } from '@/mock-data/zones';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { Button } from '@/components/ui/button';

export function NavZonesSettings() {
   const zones = joinedZones();

   return (
      <SidebarGroup>
         <SidebarGroupLabel>Phân khu của bạn</SidebarGroupLabel>
         <SidebarMenu>
            {zones.map((zone) => (
               <SidebarMenuItem key={zone.id}>
                  <SidebarMenuButton asChild>
                     <Link href={`/${ORG_SLUG}/settings/zones/${zone.id}`}>
                        <div
                           className="inline-flex size-6 items-center justify-center rounded shrink-0"
                           style={{ backgroundColor: `${zone.color}1a`, color: zone.color }}
                        >
                           <zone.icon className="size-3.5" />
                        </div>
                        <span>{zone.name}</span>
                     </Link>
                  </SidebarMenuButton>
               </SidebarMenuItem>
            ))}
            <SidebarMenuItem>
               <SidebarMenuButton asChild>
                  <Button variant="ghost" className="w-full justify-start gap-2 px-2" asChild>
                     <Link href={`/${ORG_SLUG}/settings/zones/new`}>
                        <PlusIcon className="size-4" />
                        <span>Tạo hoặc tham gia phân khu</span>
                     </Link>
                  </Button>
               </SidebarMenuButton>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarGroup>
   );
}
