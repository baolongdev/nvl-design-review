'use client';

import { cn } from '@/lib/utils';

/**
 * Ô số liệu tổng quan.
 *
 * Cố ý không có sparkline hay biểu đồ nền: khi câu trả lời là một con số duy
 * nhất thì con số đó nên là thứ to nhất trong ô, không phải trang trí quanh nó.
 */
export function StatTile({
   label,
   value,
   unit,
   hint,
   tone = 'default',
   className,
}: {
   label: string;
   value: string | number;
   unit?: string;
   hint?: string;
   tone?: 'default' | 'success' | 'warning' | 'destructive';
   className?: string;
}) {
   const valueTone = {
      default: 'text-foreground',
      success: 'text-success',
      warning: 'text-warning',
      destructive: 'text-destructive',
   }[tone];

   return (
      <div className={cn('rounded-xl border bg-card p-4', className)}>
         <p className="text-xs font-medium text-muted-foreground">{label}</p>
         <p className="mt-1.5 flex items-baseline gap-1">
            <span className={cn('text-2xl font-bold tabular leading-none', valueTone)}>
               {value}
            </span>
            {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
         </p>
         {hint && <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">{hint}</p>}
      </div>
   );
}
