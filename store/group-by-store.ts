import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * Trục gom nhóm danh sách kết quả.
 *
 * Mặc định là `verdict` vì câu hỏi đầu tiên của người thẩm định luôn là
 * "cái gì không đạt". Gom theo `checkType` hữu ích khi cần rà lại độ tin cậy:
 * nó dồn toàn bộ nhóm C/D — phần máy đọc kém nhất — về cùng một chỗ.
 */
export type GroupBy = 'verdict' | 'group' | 'checkType';

interface GroupByState {
   groupBy: GroupBy;
   setGroupBy: (groupBy: GroupBy) => void;
}

export const useGroupByStore = create<GroupByState>()(
   persist(
      (set) => ({
         groupBy: 'verdict',
         setGroupBy: (groupBy) => set({ groupBy }),
      }),
      {
         name: 'findings-group-by',
         storage: createJSONStorage(() => localStorage),
      }
   )
);
