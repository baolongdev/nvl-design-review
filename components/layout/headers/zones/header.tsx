'use client';

import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { TopBar } from '../top-bar';

export default function ZonesHeader() {
   return (
      <div className="w-full flex flex-col items-center">
         <TopBar
            title="Phân khu"
            searchPlaceholder="Tìm phân khu…"
            actions={
               <Button size="xs" variant="secondary">
                  <Plus className="size-3.5" />
                  Thêm phân khu
               </Button>
            }
         />
      </div>
   );
}
