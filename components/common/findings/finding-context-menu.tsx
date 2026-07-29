'use client';

import React from 'react';
import { toast } from 'sonner';
import {
   ArrowRightLeft,
   BarChart3,
   Bell,
   CircleCheck,
   Clipboard,
   FileSearch,
   Link as LinkIcon,
   MessageSquarePlus,
   RotateCcw,
   Ruler,
   User as UserIcon,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
   ContextMenuContent,
   ContextMenuGroup,
   ContextMenuItem,
   ContextMenuSeparator,
   ContextMenuShortcut,
   ContextMenuSub,
   ContextMenuSubContent,
   ContextMenuSubTrigger,
} from '@/components/ui/context-menu';
import type { Finding } from '@/mock-data/findings';
import { severities } from '@/mock-data/severities';
import { users } from '@/mock-data/users';
import { verdicts } from '@/mock-data/verdicts';
import { useFindingsStore } from '@/store/findings-store';

export function FindingContextMenu({ finding }: { finding: Finding }) {
   const { updateVerdict, updateSeverity, updateAssignee } = useFindingsStore();

   const assignable = users.filter((u) => u.role === 'dmd' || u.role === 'tvtk');

   const setVerdict = (id: string, name: string) => () => {
      updateVerdict(finding.id, id);
      toast.success(`Đã đổi kết luận sang "${name}"`);
   };

   const setSeverity = (id: string, name: string) => () => {
      updateSeverity(finding.id, id);
      toast.success(`Đã đặt mức độ "${name}"`);
   };

   const setAssignee = (userId: string | null) => () => {
      const next = userId ? (users.find((u) => u.id === userId) ?? null) : null;
      updateAssignee(finding.id, next);
      toast.success(next ? `Đã giao cho ${next.fullName}` : 'Đã bỏ giao việc');
   };

   const copyCitation = () => {
      const citation = `[CHTK ${finding.ruleCode}] ${finding.title} — yêu cầu ${finding.expected}, bản vẽ ${finding.found ?? 'không tìm thấy dữ liệu'}${finding.page ? ` (trang ${finding.page})` : ''}`;
      navigator.clipboard.writeText(citation);
      toast.success('Đã sao chép trích dẫn CHTK');
   };

   return (
      <ContextMenuContent className="w-64">
         <ContextMenuGroup>
            <ContextMenuSub>
               <ContextMenuSubTrigger>
                  <CircleCheck className="mr-2 size-4" /> Kết luận
               </ContextMenuSubTrigger>
               <ContextMenuSubContent className="w-56">
                  {verdicts.map((v) => (
                     <ContextMenuItem key={v.id} onClick={setVerdict(v.id, v.name)}>
                        <v.icon /> {v.name}
                     </ContextMenuItem>
                  ))}
               </ContextMenuSubContent>
            </ContextMenuSub>

            <ContextMenuSub>
               <ContextMenuSubTrigger>
                  <BarChart3 className="mr-2 size-4" /> Mức độ
               </ContextMenuSubTrigger>
               <ContextMenuSubContent className="w-48">
                  {severities.map((s) => (
                     <ContextMenuItem key={s.id} onClick={setSeverity(s.id, s.name)}>
                        <s.icon className="size-4" /> {s.name}
                     </ContextMenuItem>
                  ))}
               </ContextMenuSubContent>
            </ContextMenuSub>

            <ContextMenuSub>
               <ContextMenuSubTrigger>
                  <UserIcon className="mr-2 size-4" /> Người xử lý
               </ContextMenuSubTrigger>
               <ContextMenuSubContent className="w-60">
                  <ContextMenuItem onClick={setAssignee(null)}>
                     <UserIcon className="size-4" /> Chưa giao
                  </ContextMenuItem>
                  {assignable.map((user) => (
                     <ContextMenuItem key={user.id} onClick={setAssignee(user.id)}>
                        <Avatar className="size-4">
                           <AvatarImage src={user.avatarUrl} alt={user.fullName} />
                           <AvatarFallback>{user.fullName[0]}</AvatarFallback>
                        </Avatar>
                        {user.fullName}
                     </ContextMenuItem>
                  ))}
               </ContextMenuSubContent>
            </ContextMenuSub>
         </ContextMenuGroup>

         <ContextMenuSeparator />

         <ContextMenuItem onClick={() => toast.info('Mở vị trí tương ứng trên bản vẽ')}>
            <FileSearch className="size-4" /> Xem trên bản vẽ
            {finding.page && <ContextMenuShortcut>tr. {finding.page}</ContextMenuShortcut>}
         </ContextMenuItem>

         <ContextMenuItem onClick={() => toast.info(`Mở tiêu chí CHTK ${finding.ruleCode}`)}>
            <Ruler className="size-4" /> Xem tiêu chí CHTK
         </ContextMenuItem>

         <ContextMenuItem onClick={() => toast.success('Đã thêm ghi chú thẩm định')}>
            <MessageSquarePlus className="size-4" /> Thêm ghi chú
            <ContextMenuShortcut>C</ContextMenuShortcut>
         </ContextMenuItem>

         <ContextMenuSeparator />

         <ContextMenuItem onClick={copyCitation}>
            <Clipboard className="size-4" /> Sao chép trích dẫn CHTK
         </ContextMenuItem>

         <ContextMenuItem onClick={() => toast.success('Đã sao chép liên kết')}>
            <LinkIcon className="size-4" /> Sao chép liên kết
            <ContextMenuShortcut>Ctrl L</ContextMenuShortcut>
         </ContextMenuItem>

         <ContextMenuItem onClick={() => toast.success('Đã chuyển sang hồ sơ khác')}>
            <ArrowRightLeft className="size-4" /> Chuyển hồ sơ
         </ContextMenuItem>

         <ContextMenuSeparator />

         <ContextMenuItem onClick={() => toast.success('Đang theo dõi tiêu chí này')}>
            <Bell className="size-4" /> Theo dõi
            <ContextMenuShortcut>S</ContextMenuShortcut>
         </ContextMenuItem>

         <ContextMenuItem
            onClick={() => {
               updateVerdict(finding.id, 'cho-duyet');
               toast.success('Đã mở lại để người thẩm định quyết định');
            }}
         >
            <RotateCcw className="size-4" /> Mở lại cho người duyệt
         </ContextMenuItem>
      </ContextMenuContent>
   );
}
