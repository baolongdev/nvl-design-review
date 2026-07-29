'use client';

import * as React from 'react';
import {
   BookOpen,
   FileSpreadsheet,
   HelpCircle,
   Keyboard,
   LifeBuoy,
   Play,
   Search,
} from 'lucide-react';

import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuLabel,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';
import { useIntroTour } from '@/components/common/layout/intro-tour';

export function HelpButton() {
   const { startTour, resetTour } = useIntroTour();

   const handleReplayTour = () => {
      resetTour();
      startTour();
   };

   return (
      <DropdownMenu>
         <DropdownMenuTrigger asChild>
            <Button size="icon" variant="outline" aria-label="Trợ giúp">
               <HelpCircle className="size-4" />
            </Button>
         </DropdownMenuTrigger>
         <DropdownMenuContent align="end" className="w-64">
            <div className="p-2">
               <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input type="search" placeholder="Tìm trong trợ giúp…" className="pl-8" />
               </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleReplayTour}>
               <Play className="mr-2 h-4 w-4" />
               <span>Chạy lại hướng dẫn</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Tài liệu</DropdownMenuLabel>
            <DropdownMenuItem asChild>
               <Link href={`/${ORG_SLUG}/rules`}>
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  <span>Bộ tiêu chuẩn CHTK 4 SAO</span>
               </Link>
            </DropdownMenuItem>
            <DropdownMenuItem>
               <BookOpen className="mr-2 h-4 w-4" />
               <span>Hướng dẫn thẩm định lại kết quả AI</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
               <LifeBuoy className="mr-2 h-4 w-4" />
               <span>Báo lỗi nhận diện sai</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
               <Keyboard className="mr-2 h-4 w-4" />
               <span>Phím tắt</span>
               <span className="ml-auto text-xs text-muted-foreground">⌘/</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Giới hạn hiện tại</DropdownMenuLabel>
            <div className="px-2 pb-2 text-xs leading-relaxed text-muted-foreground">
               Bản demo chạy trên dữ liệu mẫu. Nhóm tiêu chí cần phân tích hình học và phán đoán chủ
               quan vẫn phải do người thẩm định quyết định.
            </div>
         </DropdownMenuContent>
      </DropdownMenu>
   );
}
