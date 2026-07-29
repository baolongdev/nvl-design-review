'use client';

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { getZone } from '@/mock-data/zones';

export function ZonesTooltip({ zoneIds }: { zoneIds: string[] }) {
   const zones = zoneIds.map(getZone).filter(Boolean);
   if (zones.length === 0) return <span className="text-muted-foreground">—</span>;

   const shown = zones.slice(0, 2);
   const rest = zones.length - shown.length;

   return (
      <TooltipProvider delayDuration={200}>
         <Tooltip>
            <TooltipTrigger asChild>
               <span className="truncate cursor-default">
                  {shown.map((z) => z!.name).join(', ')}
                  {rest > 0 && ` +${rest}`}
               </span>
            </TooltipTrigger>
            <TooltipContent>
               <ul className="space-y-0.5 text-xs">
                  {zones.map((zone) => (
                     <li key={zone!.id} className="flex items-center gap-1.5">
                        <span
                           className="size-2 rounded-full"
                           style={{ backgroundColor: zone!.color }}
                        />
                        {zone!.fullName}
                     </li>
                  ))}
               </ul>
            </TooltipContent>
         </Tooltip>
      </TooltipProvider>
   );
}
