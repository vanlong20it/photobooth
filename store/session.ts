import { create } from 'zustand';
import type { PhotoLayout } from '@/types/layout';
import type { CapturedPhoto } from '@/types/photo';

/**
 * State cho một phiên photobooth đang diễn ra (transient — không persist).
 * Reset khi bắt đầu phiên mới hoặc sau khi export xong.
 */
interface SessionState {
  /** Layout đã chọn cho phiên. */
  layout: PhotoLayout | null;
  /** Các ảnh đã chụp trong phiên. */
  photos: CapturedPhoto[];
  /** URI ảnh đã ghép (kết quả Merge Engine), nếu có. */
  mergedUri: string | null;
  /** Bật/tắt khung viền (tắt = ảnh sát mép, không viền). */
  frameEnabled: boolean;
  /** Màu nền khung ghép do người dùng chọn (null = dùng nền mặc định của layout). */
  frameColor: string | null;
  /** Hệ số độ dày viền (nhân với padding/spacing mặc định; 1 = mặc định, 0 = sát mép). */
  frameThickness: number;
  /** Độ bo góc các ô (tỉ lệ theo cạnh ngắn; 0 = vuông). */
  frameRadius: number;

  setLayout: (layout: PhotoLayout | null) => void;
  addPhoto: (photo: CapturedPhoto) => void;
  /** Đặt toàn bộ danh sách ảnh (dùng khi import từ máy). */
  setPhotos: (photos: CapturedPhoto[]) => void;
  replacePhoto: (index: number, photo: CapturedPhoto) => void;
  resetPhotos: () => void;
  setMergedUri: (uri: string | null) => void;
  setFrameEnabled: (enabled: boolean) => void;
  setFrameColor: (color: string | null) => void;
  setFrameThickness: (value: number) => void;
  setFrameRadius: (value: number) => void;
  resetSession: () => void;
}

/** Giá trị mặc định của khung. */
export const DEFAULT_FRAME_THICKNESS = 1;
export const DEFAULT_FRAME_RADIUS = 0.04;

export const useSessionStore = create<SessionState>((set) => ({
  layout: null,
  photos: [],
  mergedUri: null,
  frameEnabled: true,
  frameColor: null,
  frameThickness: DEFAULT_FRAME_THICKNESS,
  frameRadius: DEFAULT_FRAME_RADIUS,

  setLayout: (layout) => set({ layout }),
  addPhoto: (photo) => set((s) => ({ photos: [...s.photos, photo] })),
  setPhotos: (photos) => set({ photos, mergedUri: null }),
  replacePhoto: (index, photo) =>
    set((s) => ({
      photos: s.photos.map((p, i) => (i === index ? photo : p)),
    })),
  resetPhotos: () => set({ photos: [], mergedUri: null }),
  setMergedUri: (mergedUri) => set({ mergedUri }),
  setFrameEnabled: (frameEnabled) => set({ frameEnabled }),
  setFrameColor: (frameColor) => set({ frameColor }),
  setFrameThickness: (frameThickness) => set({ frameThickness }),
  setFrameRadius: (frameRadius) => set({ frameRadius }),
  resetSession: () =>
    set({
      layout: null,
      photos: [],
      mergedUri: null,
      frameEnabled: true,
      frameColor: null,
      frameThickness: DEFAULT_FRAME_THICKNESS,
      frameRadius: DEFAULT_FRAME_RADIUS,
    }),
}));
