import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';

export function BackToApp() {
   return (
      <div className="w-full flex items-center justify-between gap-2">
         <Button className="w-fit" size="xs" variant="outline" asChild>
            <Link href={`/${ORG_SLUG}/dashboard`}>
               <ChevronLeft className="size-4" />
               Quay lại ứng dụng
            </Link>
         </Button>
         <ThemeToggle />
      </div>
   );
}
