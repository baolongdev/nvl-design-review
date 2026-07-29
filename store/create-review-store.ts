import { create } from 'zustand';

interface CreateReviewState {
   isOpen: boolean;
   /** Phân khu được chọn sẵn khi mở modal từ trong một phân khu cụ thể. */
   defaultZoneId: string | null;

   openModal: (zoneId?: string) => void;
   closeModal: () => void;
}

export const useCreateReviewStore = create<CreateReviewState>((set) => ({
   isOpen: false,
   defaultZoneId: null,

   openModal: (zoneId) => set({ isOpen: true, defaultZoneId: zoneId ?? null }),
   closeModal: () => set({ isOpen: false, defaultZoneId: null }),
}));
