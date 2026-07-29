'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useSearchStore } from '@/store/search-store';
import { SearchIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { NotificationsBell } from './notifications-bell';

interface TopBarProps {
   title: string;
   /** Dòng phụ bên phải tiêu đề: mã hồ sơ, số trang, bộ tiêu chuẩn… */
   subtitle?: React.ReactNode;
   searchPlaceholder?: string;
   /** Cho phép ẩn ô tìm kiếm ở những trang không có danh sách để lọc. */
   showSearch?: boolean;
   actions?: React.ReactNode;
}

/**
 * Hàng trên của header — giữ nguyên chiều cao 40px và mật độ của Circle để
 * vùng nội dung không bị mất chiều dọc, vốn rất quý khi xem bản vẽ khổ A0.
 */
export function TopBar({
   title,
   subtitle,
   searchPlaceholder = 'Tìm kiếm…',
   showSearch = true,
   actions,
}: TopBarProps) {
   const { isSearchOpen, toggleSearch, closeSearch, setSearchQuery, searchQuery } =
      useSearchStore();
   const inputRef = useRef<HTMLInputElement>(null);
   const containerRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      if (isSearchOpen) inputRef.current?.focus();
   }, [isSearchOpen]);

   useEffect(() => {
      const onClickOutside = (event: MouseEvent) => {
         if (
            containerRef.current &&
            !containerRef.current.contains(event.target as Node) &&
            isSearchOpen &&
            searchQuery.trim() === ''
         ) {
            closeSearch();
         }
      };
      document.addEventListener('mousedown', onClickOutside);
      return () => document.removeEventListener('mousedown', onClickOutside);
   }, [isSearchOpen, closeSearch, searchQuery]);

   return (
      <div
         data-tour="topbar"
         className="w-full flex justify-between items-center border-b py-1.5 px-6 h-10 gap-3"
      >
         <div className="flex items-center gap-2 min-w-0">
            <SidebarTrigger />
            <span className="text-sm font-semibold truncate">{title}</span>
            {subtitle && (
               <span className="text-xs text-muted-foreground truncate hidden sm:inline">
                  {subtitle}
               </span>
            )}
         </div>

         <div data-tour="actions" className="flex items-center gap-2 shrink-0">
            {actions}
            {showSearch &&
               (isSearchOpen ? (
                  <div
                     ref={containerRef}
                     className="relative flex items-center justify-center w-64 transition-all duration-200 ease-in-out"
                  >
                     <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
                     <Input
                        type="search"
                        ref={inputRef}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={searchPlaceholder}
                        className="pl-8 h-7 text-sm"
                        onKeyDown={(e) => {
                           if (e.key === 'Escape') {
                              if (searchQuery.trim() === '') closeSearch();
                              else setSearchQuery('');
                           }
                        }}
                     />
                  </div>
               ) : (
                  <Button
                     variant="ghost"
                     size="icon"
                     onClick={toggleSearch}
                     className="h-8 w-8"
                     aria-label="Tìm kiếm"
                  >
                     <SearchIcon className="h-4 w-4" />
                  </Button>
               ))}
            <NotificationsBell />
         </div>
      </div>
   );
}
