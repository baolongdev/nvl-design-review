'use client';

import { Button } from '@/components/ui/button';
import {
   Command,
   CommandEmpty,
   CommandGroup,
   CommandInput,
   CommandItem,
   CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { severities } from '@/mock-data/severities';
import { useFindingsStore } from '@/store/findings-store';
import { CheckIcon } from 'lucide-react';
import { useEffect, useId, useState } from 'react';

interface SeveritySelectorProps {
   severityId: string;
   findingId: string;
}

export function SeveritySelector({ severityId, findingId }: SeveritySelectorProps) {
   const id = useId();
   const [open, setOpen] = useState(false);
   const [value, setValue] = useState(severityId);

   const { updateSeverity } = useFindingsStore();

   useEffect(() => {
      setValue(severityId);
   }, [severityId]);

   const current = severities.find((s) => s.id === value) ?? severities[0];
   const CurrentIcon = current.icon;

   const handleChange = (nextId: string) => {
      setValue(nextId);
      setOpen(false);
      updateSeverity(findingId, nextId);
   };

   return (
      <Popover open={open} onOpenChange={setOpen}>
         <PopoverTrigger asChild>
            <Button
               id={id}
               className="size-7 flex items-center justify-center"
               size="icon"
               variant="ghost"
               role="combobox"
               aria-expanded={open}
               aria-label={`Mức độ: ${current.name}`}
               onClick={(e) => e.stopPropagation()}
            >
               <CurrentIcon className="text-muted-foreground size-4" />
            </Button>
         </PopoverTrigger>
         <PopoverContent className="border-input w-56 p-0" align="start">
            <Command>
               <CommandInput placeholder="Đặt mức độ…" />
               <CommandList>
                  <CommandEmpty>Không tìm thấy.</CommandEmpty>
                  <CommandGroup>
                     {severities.map((item) => (
                        <CommandItem
                           key={item.id}
                           value={`${item.id} ${item.name}`}
                           onSelect={() => handleChange(item.id)}
                           className="flex items-center gap-2"
                        >
                           <item.icon className="text-muted-foreground size-4" />
                           <span className="flex-1">{item.name}</span>
                           {value === item.id && <CheckIcon size={16} />}
                        </CommandItem>
                     ))}
                  </CommandGroup>
               </CommandList>
            </Command>
         </PopoverContent>
      </Popover>
   );
}
