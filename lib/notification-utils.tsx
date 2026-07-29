import React from 'react';
import {
   AtSign,
   CheckCircle2,
   MessageCircle,
   RotateCcw,
   Sparkles,
   TriangleAlert,
   Upload,
   UserPlus,
} from 'lucide-react';
import { NotificationType } from '@/mock-data/notifications';
import { cn } from '@/lib/utils';

export function getNotificationIcon(type: NotificationType, className?: string) {
   switch (type) {
      case 'ai-hoan-thanh':
         return <Sparkles className={cn('text-primary', className)} />;
      case 'ai-loi':
         return <TriangleAlert className={cn('text-destructive', className)} />;
      case 'giao-viec':
         return <UserPlus className={cn('text-info', className)} />;
      case 'binh-luan':
         return <MessageCircle className={cn('text-muted-foreground', className)} />;
      case 'nhac-den':
         return <AtSign className={cn('text-warning', className)} />;
      case 'da-duyet':
         return <CheckCircle2 className={cn('text-success', className)} />;
      case 'mo-lai':
         return <RotateCcw className={cn('text-warning', className)} />;
      case 'nop-ho-so':
         return <Upload className={cn('text-info', className)} />;
      default:
         return <MessageCircle className={cn('text-muted-foreground', className)} />;
   }
}

export const notificationTypeLabels: Record<NotificationType, string> = {
   'ai-hoan-thanh': 'AI hoàn thành',
   'ai-loi': 'Lỗi xử lý',
   'giao-viec': 'Giao việc',
   'binh-luan': 'Bình luận',
   'nhac-den': 'Nhắc tên',
   'da-duyet': 'Đã duyệt',
   'mo-lai': 'Mở lại',
   'nop-ho-so': 'Nộp hồ sơ',
};
