import { CheckCircle2, CircleDashed, Loader2, TriangleAlert } from 'lucide-react';
import type { ReviewStatus } from '@/mock-data/reviews';

export const reviewStatusMeta: Record<
   ReviewStatus,
   { label: string; color: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }
> = {
   'cho-xu-ly': { label: 'Chờ xử lý', color: '#94A3B8', icon: CircleDashed },
   'dang-xu-ly': { label: 'Đang thẩm định', color: '#2563EB', icon: Loader2 },
   'hoan-thanh': { label: 'Hoàn thành', color: '#16A34A', icon: CheckCircle2 },
   'loi': { label: 'Lỗi xử lý', color: '#DC2626', icon: TriangleAlert },
};

/** Ngưỡng màu cho tỷ lệ đạt — dùng chung ở thẻ hồ sơ, bảng và dashboard. */
export function passRateTone(rate: number): 'success' | 'warning' | 'destructive' {
   if (rate >= 85) return 'success';
   if (rate >= 70) return 'warning';
   return 'destructive';
}

export function formatDuration(seconds?: number): string {
   if (!seconds) return '—';
   if (seconds < 60) return `${seconds} giây`;
   const m = Math.floor(seconds / 60);
   const s = seconds % 60;
   return s ? `${m} phút ${s} giây` : `${m} phút`;
}

export function formatConfidence(confidence: number): string {
   return `${Math.round(confidence * 100)}%`;
}

/**
 * Độ tin cậy dưới 60% thì kết luận của máy không nên được coi là quyết định —
 * giao diện phải nói rõ điều đó thay vì hiển thị một con số trần trụi.
 */
export function confidenceTone(confidence: number): 'success' | 'warning' | 'destructive' {
   if (confidence >= 0.8) return 'success';
   if (confidence >= 0.6) return 'warning';
   return 'destructive';
}
