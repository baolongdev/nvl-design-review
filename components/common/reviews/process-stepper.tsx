'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, CircleDashed, Loader2, TriangleAlert, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatDuration } from '@/lib/review-utils';
import type { ProcessStep, Review } from '@/mock-data/reviews';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';

/**
 * Màn hình tiến trình.
 *
 * Bản demo tự chạy tiến độ bằng timer để thay cho luồng SSE mô tả ở
 * docs §10. Khi nối backend thật, chỉ cần đổi `useSimulatedProgress` thành
 * `useSSE('/api/v1/reviews/:id/stream')` — phần hiển thị giữ nguyên.
 */
function useSimulatedProgress(review: Review) {
   const [progress, setProgress] = useState(review.progress);
   const [steps, setSteps] = useState<ProcessStep[]>(review.steps);
   const [page, setPage] = useState(31);

   useEffect(() => {
      if (review.status !== 'dang-xu-ly') return;

      const timer = setInterval(() => {
         setProgress((prev) => {
            const next = Math.min(100, prev + 2);

            setPage((p) => Math.min(review.totalPages, p + 1));
            setSteps((current) =>
               current.map((step, index) => {
                  // 5 bước trải đều trên thang 100%.
                  const start = index * 20;
                  const end = start + 20;
                  if (next >= end) return { ...step, status: 'done' };
                  if (next >= start) return { ...step, status: 'running' };
                  return { ...step, status: 'pending' };
               })
            );

            return next;
         });
      }, 700);

      return () => clearInterval(timer);
   }, [review.status, review.totalPages]);

   return { progress, steps, page };
}

export function ProcessStepper({ review }: { review: Review }) {
   const router = useRouter();
   const { progress, steps, page } = useSimulatedProgress(review);
   const failed = review.status === 'loi';

   useEffect(() => {
      if (progress >= 100 && review.status === 'dang-xu-ly') {
         const t = setTimeout(() => router.push(`/${ORG_SLUG}/reviews/${review.id}`), 900);
         return () => clearTimeout(t);
      }
   }, [progress, review.status, review.id, router]);

   const shown = failed ? review.steps : steps;
   const shownProgress = failed ? review.progress : progress;

   return (
      <div className="mx-auto max-w-2xl space-y-6 p-6">
         <div>
            <h1 className="text-xl font-semibold">
               {failed ? 'Thẩm định dừng do lỗi' : 'Đang thẩm định'}: {review.code}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
               {review.fileName} · {review.totalPages} trang · {review.fileSizeMb} MB
            </p>
         </div>

         <div className="space-y-2">
            <div className="h-2 overflow-hidden rounded-full bg-muted">
               <div
                  className={cn(
                     'h-full rounded-full transition-all duration-500',
                     failed ? 'bg-destructive' : 'bg-primary'
                  )}
                  style={{ width: `${shownProgress}%` }}
               />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
               <span>
                  {failed
                     ? 'Không đọc được nội dung bản vẽ'
                     : shownProgress >= 100
                       ? 'Hoàn tất — đang mở kết quả…'
                       : `Đang phân tích trang ${Math.min(page, review.totalPages)}/${review.totalPages}`}
               </span>
               <span className="tabular">{shownProgress}%</span>
            </div>
         </div>

         <ol className="space-y-1">
            {shown.map((step) => (
               <StepRow key={step.id} step={step} />
            ))}
         </ol>

         {failed && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
               <p className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <TriangleAlert className="size-4" />
                  PDF không có text layer
               </p>
               <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  File này là bản scan nên không trích xuất được dimension và ghi chú bằng máy. Hai
                  hướng xử lý: bật OCR (độ tin cậy giảm đáng kể, đặc biệt với chữ số kích thước),
                  hoặc yêu cầu TVTK nộp lại bản PDF xuất trực tiếp từ phần mềm thiết kế.
               </p>
               <div className="mt-3 flex gap-2">
                  <Button size="xs">Chạy lại kèm OCR</Button>
                  <Button size="xs" variant="outline">
                     Yêu cầu TVTK nộp lại
                  </Button>
               </div>
            </div>
         )}

         {!failed && (
            <div className="flex items-center justify-between rounded-lg border p-3">
               <p className="text-xs text-muted-foreground">
                  Thời gian ước tính còn lại:{' '}
                  <span className="tabular">
                     {formatDuration(Math.max(0, Math.round(((100 - shownProgress) / 100) * 50)))}
                  </span>
               </p>
               <Button size="xs" variant="ghost">
                  <X className="size-3.5" />
                  Huỷ
               </Button>
            </div>
         )}
      </div>
   );
}

function StepRow({ step }: { step: ProcessStep }) {
   const icon = {
      done: <Check className="size-4 text-success" />,
      running: <Loader2 className="size-4 animate-spin text-primary" />,
      pending: <CircleDashed className="size-4 text-muted-foreground" />,
      error: <TriangleAlert className="size-4 text-destructive" />,
   }[step.status];

   return (
      <li
         className={cn(
            'flex items-start gap-3 rounded-md px-3 py-2',
            step.status === 'running' && 'bg-primary/5',
            step.status === 'error' && 'bg-destructive/5'
         )}
      >
         <span className="mt-0.5 shrink-0">{icon}</span>
         <div className="min-w-0 flex-1">
            <p
               className={cn(
                  'text-sm',
                  step.status === 'pending' ? 'text-muted-foreground' : 'font-medium'
               )}
            >
               {step.name}
            </p>
            {step.detail && <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>}
         </div>
         {step.durationSec !== undefined && step.status === 'done' && (
            <span className="shrink-0 text-xs text-muted-foreground tabular">
               {step.durationSec}s
            </span>
         )}
      </li>
   );
}
