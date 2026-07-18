import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandMMKVStorage } from '@/store/mmkv';
import type {
  CameraAspect,
  CameraGrid,
  ColorMode,
  CountdownSeconds,
  ExportFormat,
  ExportResolution,
  PhotoCount,
} from '@/types/settings';

interface SettingsState {
  /** Chế độ màu giao diện. */
  colorMode: ColorMode;
  /** Số giây đếm ngược trước mỗi lần chụp. */
  countdown: CountdownSeconds;
  /** Số ảnh mặc định cho phiên chụp. */
  photoCount: PhotoCount;
  /** Độ trễ giữa các lần chụp (ms). */
  captureDelayMs: number;
  /** Độ phân giải export. */
  exportResolution: ExportResolution;
  /** Định dạng export. */
  exportFormat: ExportFormat;
  /** Bật/tắt âm thanh màn trập. */
  shutterSound: boolean;
  /** Bật/tắt rung phản hồi. */
  haptics: boolean;
  /** Tỉ lệ khung ngắm camera. */
  cameraAspect: CameraAspect;
  /** Kiểu lưới hỗ trợ bố cục khi chụp. */
  cameraGrid: CameraGrid;
  /** Hiển thị thanh cân bằng khi chụp. */
  cameraLevel: boolean;

  setColorMode: (mode: ColorMode) => void;
  setCountdown: (seconds: CountdownSeconds) => void;
  setPhotoCount: (count: PhotoCount) => void;
  setCaptureDelayMs: (ms: number) => void;
  setExportResolution: (resolution: ExportResolution) => void;
  setExportFormat: (format: ExportFormat) => void;
  toggleShutterSound: () => void;
  toggleHaptics: () => void;
  setCameraAspect: (aspect: CameraAspect) => void;
  setCameraGrid: (grid: CameraGrid) => void;
  toggleCameraLevel: () => void;
}

/**
 * Store cấu hình app, persist qua MMKV. Consumer nên select nguyên tử
 * (vd `useSettingsStore((s) => s.colorMode)`) để tránh re-render thừa.
 */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      colorMode: 'dark',
      countdown: 3,
      photoCount: 4,
      captureDelayMs: 2000,
      exportResolution: 'original',
      exportFormat: 'jpeg',
      shutterSound: true,
      haptics: true,
      cameraAspect: '3:4',
      cameraGrid: 'off',
      cameraLevel: false,

      setColorMode: (colorMode) => set({ colorMode }),
      setCountdown: (countdown) => set({ countdown }),
      setPhotoCount: (photoCount) => set({ photoCount }),
      setCaptureDelayMs: (captureDelayMs) => set({ captureDelayMs }),
      setExportResolution: (exportResolution) => set({ exportResolution }),
      setExportFormat: (exportFormat) => set({ exportFormat }),
      toggleShutterSound: () =>
        set((s) => ({ shutterSound: !s.shutterSound })),
      toggleHaptics: () => set((s) => ({ haptics: !s.haptics })),
      setCameraAspect: (cameraAspect) => set({ cameraAspect }),
      setCameraGrid: (cameraGrid) => set({ cameraGrid }),
      toggleCameraLevel: () => set((s) => ({ cameraLevel: !s.cameraLevel })),
    }),
    {
      name: 'settings',
      storage: createJSONStorage(() => zustandMMKVStorage),
    }
  )
);
