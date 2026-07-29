'use client';

import { useMemo } from 'react';

import { users as allUsers } from '@/mock-data/users';
import { actionableVerdicts } from '@/mock-data/verdicts';
import { useFindingsStore } from '@/store/findings-store';
import { useMembersFilterStore } from '@/store/members-filter-store';
import { useSearchStore } from '@/store/search-store';
import MemberLine from './member-line';

export default function Members({ zoneId }: { zoneId?: string }) {
   const { filters, sort } = useMembersFilterStore();
   const { isSearchOpen, searchQuery } = useSearchStore();
   const findings = useFindingsStore((s) => s.findings);

   const openCounts = useMemo(() => {
      const counts: Record<string, number> = {};
      for (const f of findings) {
         if (f.assignee && actionableVerdicts.includes(f.verdictId)) {
            counts[f.assignee.id] = (counts[f.assignee.id] ?? 0) + 1;
         }
      }
      return counts;
   }, [findings]);

   const displayed = useMemo(() => {
      let list = allUsers.slice();

      if (zoneId) list = list.filter((u) => u.zoneIds.includes(zoneId));

      if (filters.role.length > 0) {
         const roles = new Set(filters.role);
         list = list.filter((u) => roles.has(u.role));
      }

      if (isSearchOpen && searchQuery.trim()) {
         const q = searchQuery.toLowerCase();
         list = list.filter(
            (u) =>
               u.fullName.toLowerCase().includes(q) ||
               u.email.toLowerCase().includes(q) ||
               u.department.toLowerCase().includes(q)
         );
      }

      return list.sort((a, b) => {
         switch (sort) {
            case 'name-desc':
               return b.fullName.localeCompare(a.fullName, 'vi');
            case 'joined-asc':
               return new Date(a.joinedDate).getTime() - new Date(b.joinedDate).getTime();
            case 'joined-desc':
               return new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime();
            case 'zones-asc':
               return a.zoneIds.length - b.zoneIds.length;
            case 'zones-desc':
               return b.zoneIds.length - a.zoneIds.length;
            default:
               return a.fullName.localeCompare(b.fullName, 'vi');
         }
      });
   }, [filters, sort, zoneId, isSearchOpen, searchQuery]);

   return (
      <div className="w-full">
         <div className="bg-container px-6 py-1.5 text-xs flex items-center text-muted-foreground border-b sticky top-0 z-10">
            <div className="w-[60%] md:w-[45%] lg:w-[38%]">Họ tên</div>
            <div className="w-[40%] md:w-[25%] lg:w-[20%]">Vai trò</div>
            <div className="hidden md:block w-[15%]">Việc đang mở</div>
            <div className="hidden lg:block w-[12%]">Tham gia</div>
            <div className="hidden md:block w-[15%]">Phân khu</div>
         </div>

         <div className="w-full">
            {displayed.map((user) => (
               <MemberLine key={user.id} user={user} openCount={openCounts[user.id] ?? 0} />
            ))}
            {displayed.length === 0 && (
               <p className="px-6 py-8 text-center text-sm text-muted-foreground">
                  Không có thành viên nào khớp.
               </p>
            )}
         </div>
      </div>
   );
}
