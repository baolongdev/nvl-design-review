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
import { useFindingsStore } from '@/store/findings-store';
import { verdicts, VerdictIcon } from '@/mock-data/verdicts';
import { CheckIcon } from 'lucide-react';
import { useEffect, useId, useState } from 'react';

interface VerdictSelectorProps {
   verdictId: string;
   findingId: string;
   /** Giới hạn thống kê số lượng trong phạm vi một hồ sơ. */
   scopeReviewId?: string;
}

/**
 * Đổi kết luận thẩm định. Đây chính là thao tác của bước 4 — DMD xác nhận
 * hoặc bác bỏ kết quả AI — nên nó phải nằm ngay trên dòng, không giấu trong menu.
 */
export function VerdictSelector({ verdictId, findingId, scopeReviewId }: VerdictSelectorProps) {
   const id = useId();
   const [open, setOpen] = useState(false);
   const [value, setValue] = useState(verdictId);

   const { updateVerdict, findings } = useFindingsStore();

   useEffect(() => {
      setValue(verdictId);
   }, [verdictId]);

   const countOf = (vId: string) =>
      findings.filter(
         (f) => f.verdictId === vId && (!scopeReviewId || f.reviewId === scopeReviewId)
      ).length;

   const handleChange = (nextId: string) => {
      setValue(nextId);
      setOpen(false);
      updateVerdict(findingId, nextId);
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
               aria-label="Đổi kết luận thẩm định"
               onClick={(e) => e.stopPropagation()}
            >
               <VerdictIcon verdictId={value} />
            </Button>
         </PopoverTrigger>
         <PopoverContent className="border-input w-72 p-0" align="start">
            <Command>
               <CommandInput placeholder="Đặt kết luận…" />
               <CommandList>
                  <CommandEmpty>Không tìm thấy kết luận.</CommandEmpty>
                  <CommandGroup>
                     {verdicts.map((item) => (
                        <CommandItem
                           key={item.id}
                           value={`${item.id} ${item.name}`}
                           onSelect={() => handleChange(item.id)}
                           className="flex items-center gap-2"
                        >
                           <item.icon />
                           <span className="flex-1 truncate">{item.name}</span>
                           {value === item.id && <CheckIcon size={16} />}
                           <span className="text-muted-foreground text-xs tabular">
                              {countOf(item.id)}
                           </span>
                        </CommandItem>
                     ))}
                  </CommandGroup>
               </CommandList>
            </Command>
         </PopoverContent>
      </Popover>
   );
}
