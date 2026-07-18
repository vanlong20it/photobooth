import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { useSharedValue } from 'react-native-reanimated';
import type {
  Camera,
  CameraDevice,
  CameraDeviceFormat,
  Point,
} from 'react-native-vision-camera';
import { useCameraDevice, useCameraFormat } from 'react-native-vision-camera';
import type { CapturedPhoto } from '@/types/photo';
import type { CameraFacing, FlashMode } from '@/features/camera/types';

const FLASH_CYCLE: readonly FlashMode[] = ['off', 'auto', 'on'];

/** Một mức zoom tương ứng một ống kính quang học thật. */
export interface ZoomStop {
  /** Nhãn hiển thị, vd ".6×", "1×", "3.2×". */
  label: string;
  /** Giá trị zoom (theo thang device) để chuyển sang ống kính này. */
  zoom: number;
}

function formatMultiplier(m: number): string {
  const r = Math.round(m * 10) / 10;
  const s = Number.isInteger(r) ? String(r) : r.toFixed(1);
  // Bỏ số 0 đứng đầu cho mức < 1 (0.6× → .6×) giống camera hệ thống.
  return `${s.startsWith('0.') ? s.slice(1) : s}×`;
}

/**
 * Bội số zoom quang học giữa hai ống kính = tỉ lệ tiêu cự = tan(wideFOV/2) /
 * tan(FOV/2). KHÔNG phải tỉ lệ FOV tuyến tính (sai về quang học).
 */
function opticalMult(wideFovDeg: number, fovDeg: number): number {
  const half = (deg: number) => Math.tan((deg * Math.PI) / 360);
  const tf = half(fovDeg);
  return tf > 0 ? half(wideFovDeg) / tf : 1;
}

/**
 * Gom `fieldOfView` các format thành từng ống kính vật lý: FOV chênh >10% coi là
 * ống kính khác. Trả danh sách FOV đại diện, sắp rộng → hẹp.
 */
function lensFovs(device: CameraDevice): number[] {
  const sorted = device.formats
    .map((f) => f.fieldOfView)
    .filter((v) => v > 1)
    .sort((a, b) => b - a);
  const clusters: number[] = [];
  for (const v of sorted) {
    const last = clusters[clusters.length - 1];
    if (last === undefined || v < last * 0.9) clusters.push(v);
  }
  return clusters;
}

/**
 * Tính các mức zoom quang học THẬT từ FOV của các ống kính vật lý (trong
 * `device.formats`). Chỉ hiển thị mức có ống kính riêng — chuyển mức = đổi ống
 * kính, ảnh không vỡ. Trả [] nếu chỉ đọc được một ống kính.
 * (VisionCamera 4.7.3 chưa có `zoomLensSwitchFactors` — đây là suy luận từ FOV.)
 */
function computeZoomStops(
  device: CameraDevice | undefined,
  neutralZoom: number,
  minZoom: number,
  maxZoom: number
): ZoomStop[] {
  if (!device) return [];
  const fovs = lensFovs(device);
  if (fovs.length < 2) return [];

  const hasUltra =
    minZoom < neutralZoom * 0.95 ||
    device.physicalDevices.includes('ultra-wide-angle-camera');
  const wideFov = hasUltra && fovs.length >= 2 ? fovs[1] : fovs[0];
  if (!wideFov) return [];

  const seen = new Set<string>();
  const stops: ZoomStop[] = [];
  for (const fov of fovs) {
    const mult = opticalMult(wideFov, fov);
    const zoom = Math.min(Math.max(neutralZoom * mult, minZoom), maxZoom);
    const label = formatMultiplier(mult);
    if (seen.has(label)) continue;
    seen.add(label);
    stops.push({ label, zoom });
  }
  return stops.sort((a, b) => a.zoom - b.zoom);
}

export interface CameraController {
  cameraRef: React.RefObject<Camera | null>;
  device: CameraDevice | undefined;
  format: CameraDeviceFormat | undefined;
  facing: CameraFacing;
  flash: FlashMode;
  hasFlash: boolean;
  isInitialized: boolean;
  /** Mức zoom hiện tại (shared value, cập nhật trên UI thread). */
  zoom: SharedValue<number>;
  minZoom: number;
  maxZoom: number;
  neutralZoom: number;
  /** Các mức zoom quang học thật (ống kính) — rỗng nếu máy 1 ống kính. */
  zoomStops: ZoomStop[];
  onInitialized: () => void;
  flipCamera: () => void;
  cycleFlash: () => void;
  focus: (point: Point) => void;
  /** Chụp một ảnh high-res, trả về CapturedPhoto (hoặc null nếu lỗi). */
  capture: (options?: CaptureOptions) => Promise<CapturedPhoto | null>;
}

export interface CaptureOptions {
  /** Bật âm thanh màn trập của hệ điều hành. */
  enableShutterSound?: boolean;
}

/**
 * Điều phối trạng thái & thao tác camera (VisionCamera 4.7.3): device, format,
 * flash, zoom, focus, capture. Tách khỏi UI để photobooth flow tái sử dụng.
 */
export function useCameraController(): CameraController {
  const cameraRef = useRef<Camera>(null);
  const captureCounter = useRef(0);

  const [facing, setFacing] = useState<CameraFacing>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [isInitialized, setIsInitialized] = useState(false);

  const device = useCameraDevice(facing);
  // Ưu tiên độ phân giải ảnh cao nhất để export chất lượng.
  const format = useCameraFormat(device, [{ photoResolution: 'max' }]);

  const hasFlash = device?.hasFlash ?? false;
  const minZoom = device?.minZoom ?? 1;
  const maxZoom = device?.maxZoom ?? 1;
  const neutralZoom = device?.neutralZoom ?? 1;

  const zoomStops = useMemo<ZoomStop[]>(() => {
    const optical = computeZoomStops(device, neutralZoom, minZoom, maxZoom);
    if (optical.length >= 2) return optical;

    // Fallback: không đọc được FOV từng ống → dựng mức từ thông số zoom.
    const fallback: ZoomStop[] = [];
    if (minZoom < neutralZoom * 0.9) {
      fallback.push({
        label: formatMultiplier(minZoom / neutralZoom),
        zoom: minZoom,
      });
    }
    fallback.push({ label: '1×', zoom: neutralZoom });
    if (device?.isMultiCam && maxZoom >= neutralZoom * 2) {
      fallback.push({ label: '2×', zoom: neutralZoom * 2 });
    }
    return fallback.length >= 2 ? fallback : [];
  }, [device, neutralZoom, minZoom, maxZoom]);

  const zoom = useSharedValue(neutralZoom);

  // Đổi device (flip) → reset zoom về mức trung tính của device mới.
  useEffect(() => {
    zoom.value = neutralZoom;
  }, [neutralZoom, zoom]);

  const onInitialized = useCallback(() => setIsInitialized(true), []);

  const flipCamera = useCallback(() => {
    setIsInitialized(false);
    setFacing((f) => (f === 'back' ? 'front' : 'back'));
  }, []);

  const cycleFlash = useCallback(() => {
    setFlash((f) => {
      const idx = FLASH_CYCLE.indexOf(f);
      return FLASH_CYCLE[(idx + 1) % FLASH_CYCLE.length];
    });
  }, []);

  const focus = useCallback((point: Point) => {
    const cam = cameraRef.current;
    if (!cam) return;
    // Không chặn theo supportsFocus (một số máy báo cờ sai); nuốt lỗi nếu không hỗ trợ.
    cam.focus(point).catch(() => {});
  }, []);

  const capture = useCallback(
    async (options?: CaptureOptions): Promise<CapturedPhoto | null> => {
      const cam = cameraRef.current;
      if (!cam) return null;
      try {
        const photo = await cam.takePhoto({
          flash: hasFlash ? flash : 'off',
          enableShutterSound: options?.enableShutterSound ?? false,
        });
        captureCounter.current += 1;
        return {
          id: `${facing}-${Date.now()}-${captureCounter.current}`,
          uri: photo.path.startsWith('file://')
            ? photo.path
            : `file://${photo.path}`,
          width: photo.width,
          height: photo.height,
        };
      } catch {
        return null;
      }
    },
    [facing, flash, hasFlash]
  );

  return useMemo(
    () => ({
      cameraRef,
      device,
      format,
      facing,
      flash,
      hasFlash,
      isInitialized,
      zoom,
      minZoom,
      maxZoom,
      neutralZoom,
      zoomStops,
      onInitialized,
      flipCamera,
      cycleFlash,
      focus,
      capture,
    }),
    [
      device,
      format,
      facing,
      flash,
      hasFlash,
      isInitialized,
      zoom,
      minZoom,
      maxZoom,
      neutralZoom,
      zoomStops,
      onInitialized,
      flipCamera,
      cycleFlash,
      focus,
      capture,
    ]
  );
}
