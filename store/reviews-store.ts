import { reviews as seedReviews, type Review, type ReviewStatus } from '@/mock-data/reviews';
import { create } from 'zustand';

interface ReviewsState {
   reviews: Review[];

   getAllReviews: () => Review[];
   getReviewById: (id: string) => Review | undefined;
   getByZone: (zoneId: string) => Review[];

   addReview: (review: Review) => void;
   updateReview: (id: string, patch: Partial<Review>) => void;
   setStatus: (id: string, status: ReviewStatus) => void;
   /** Cập nhật tiến độ khi nhận sự kiện từ luồng xử lý. */
   setProgress: (id: string, progress: number, stepId?: string, detail?: string) => void;

   searchReviews: (query: string) => Review[];
}

export const useReviewsStore = create<ReviewsState>((set, get) => ({
   reviews: seedReviews,

   getAllReviews: () => get().reviews,

   getReviewById: (id) => get().reviews.find((rv) => rv.id === id),

   getByZone: (zoneId) => get().reviews.filter((rv) => rv.zoneId === zoneId),

   addReview: (review) => set((state) => ({ reviews: [review, ...state.reviews] })),

   updateReview: (id, patch) => {
      set((state) => ({
         reviews: state.reviews.map((rv) => (rv.id === id ? { ...rv, ...patch } : rv)),
      }));
   },

   setStatus: (id, status) => get().updateReview(id, { status }),

   setProgress: (id, progress, stepId, detail) => {
      set((state) => ({
         reviews: state.reviews.map((rv) => {
            if (rv.id !== id) return rv;
            if (!stepId) return { ...rv, progress };

            // Mọi bước trước bước hiện tại coi như đã xong — luồng xử lý là tuần tự.
            const idx = rv.steps.findIndex((s) => s.id === stepId);
            const steps = rv.steps.map((step, i) => {
               if (i < idx) return { ...step, status: 'done' as const };
               if (i === idx) return { ...step, status: 'running' as const, detail };
               return { ...step, status: 'pending' as const };
            });
            return { ...rv, progress, steps };
         }),
      }));
   },

   searchReviews: (query) => {
      const q = query.trim().toLowerCase();
      if (!q) return get().reviews;
      return get().reviews.filter(
         (rv) =>
            rv.code.toLowerCase().includes(q) ||
            rv.name.toLowerCase().includes(q) ||
            rv.fileName.toLowerCase().includes(q)
      );
   },
}));
