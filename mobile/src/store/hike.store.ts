import { create } from 'zustand';
import { hikeApi } from '../api/hike.api';
import type { IHike, IHikeFilters } from '@shike/shared';

interface HikeState {
  hikes: IHike[];
  selectedHike: IHike | null;
  isLoading: boolean;
  error: string | null;
  pagination: { page: number; total: number; hasMore: boolean };
  filters: IHikeFilters;
  // Actions
  discoverHikes: (filters: IHikeFilters, reset?: boolean) => Promise<void>;
  loadMore: () => Promise<void>;
  selectHike: (hike: IHike | null) => void;
  fetchHike: (hikeId: string) => Promise<void>;
  setFilters: (filters: Partial<IHikeFilters>) => void;
  clearError: () => void;
}

export const useHikeStore = create<HikeState>((set, get) => ({
  hikes: [],
  selectedHike: null,
  isLoading: false,
  error: null,
  pagination: { page: 1, total: 0, hasMore: false },
  filters: {},

  discoverHikes: async (filters, reset = true) => {
    set({ isLoading: true, error: null, filters });
    try {
      const page = reset ? 1 : get().pagination.page + 1;
      const response = await hikeApi.discoverHikes({ ...filters, page, limit: 20 });
      const paginationData = response.pagination as { total: number; totalPages: number; page: number };
      set((state) => ({
        hikes: reset ? response.data : [...state.hikes, ...response.data],
        pagination: {
          page,
          total: paginationData.total,
          hasMore: page < paginationData.totalPages,
        },
        isLoading: false,
      }));
    } catch (err) {
      set({ error: 'Failed to load hikes', isLoading: false });
    }
  },

  loadMore: async () => {
    const { isLoading, pagination, filters } = get();
    if (isLoading || !pagination.hasMore) return;
    await get().discoverHikes(filters, false);
  },

  selectHike: (hike) => set({ selectedHike: hike }),

  fetchHike: async (hikeId) => {
    set({ isLoading: true, error: null });
    try {
      const hike = await hikeApi.getHike(hikeId);
      set({ selectedHike: hike, isLoading: false });
    } catch {
      set({ error: 'Failed to load hike', isLoading: false });
    }
  },

  setFilters: (newFilters) => set((state) => ({ filters: { ...state.filters, ...newFilters } })),
  clearError: () => set({ error: null }),
}));
