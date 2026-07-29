'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { HelpCircle } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Review } from '@/mock-data/reviews';
import { useFindingsStore } from '@/store/findings-store';
import { CompliancePanel } from './compliance-panel';
import { useReviewTour } from './review-tour';

const DrawingViewer = dynamic(() => import('./drawing-viewer').then((m) => m.DrawingViewer), {
   ssr: false,
   loading: () => (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
         Đang tải bản vẽ…
      </div>
   ),
});

/**
 * Bố cục hai cột của màn hình kết quả: bản vẽ bên trái, kết luận bên phải.
 *
 * Hai bên chia sẻ đúng một `selectedId` — bấm marker trên bản vẽ thì panel cuộn
 * tới tiêu chí tương ứng, và ngược lại. Chính vòng liên kết hai chiều này là thứ
 * làm khác biệt giữa "một danh sách kết quả" và một công cụ thẩm định dùng được.
 */
export function ReviewWorkspace({ review }: { review: Review }) {
   const params = useSearchParams();
   const findings = useFindingsStore(
      useShallow((s) => s.findings.filter((f) => f.reviewId === review.id))
   );
   const [selectedId, setSelectedId] = useState<string | null>(params.get('finding'));
   const { startTour } = useReviewTour();

   useEffect(() => {
      const fromUrl = params.get('finding');
      if (fromUrl) setSelectedId(fromUrl);
   }, [params]);

   const handleSelect = (id: string) => setSelectedId(id === '' ? null : id);

   return (
      <div className="relative h-full">
         <ResizablePanelGroup data-tour="workspace" direction="horizontal" className="h-full">
            <ResizablePanel defaultSize={62} minSize={35}>
               <DrawingViewer
                  review={review}
                  findings={findings}
                  selectedId={selectedId}
                  onSelect={handleSelect}
               />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={38} minSize={26}>
               <CompliancePanel
                  review={review}
                  findings={findings}
                  selectedId={selectedId}
                  onSelect={handleSelect}
               />
            </ResizablePanel>
         </ResizablePanelGroup>

         {/* Tour trigger — nổi góc phải dưới */}
         <TooltipProvider delayDuration={200}>
            <Tooltip>
               <TooltipTrigger asChild>
                  <Button
                     size="icon"
                     variant="secondary"
                     className="absolute bottom-4 right-4 z-50 size-9 rounded-full shadow-lg"
                     onClick={startTour}
                  >
                     <HelpCircle className="size-4" />
                  </Button>
               </TooltipTrigger>
               <TooltipContent side="left">Hướng dẫn sử dụng</TooltipContent>
            </Tooltip>
         </TooltipProvider>
      </div>
   );
}
