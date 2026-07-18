import { useCallback } from 'react';
import * as MediaLibrary from 'expo-media-library';
import { useCameraPermission } from 'react-native-vision-camera';

export interface AppPermissions {
  /** Đã có quyền Camera chưa. */
  hasCamera: boolean;
  /** Đã có quyền lưu ảnh vào thư viện chưa. */
  hasMediaLibrary: boolean;
  /** Đã có đủ quyền tối thiểu để chạy luồng photobooth. */
  allGranted: boolean;
  /** Yêu cầu quyền Camera; trả về true nếu được cấp. */
  requestCamera: () => Promise<boolean>;
  /** Yêu cầu quyền thư viện ảnh; trả về true nếu được cấp. */
  requestMediaLibrary: () => Promise<boolean>;
}

/**
 * Gộp quyền Camera (VisionCamera) và Media Library (expo-media-library)
 * thành một cổng quyền duy nhất cho luồng photobooth.
 */
export function usePermissions(): AppPermissions {
  const { hasPermission: hasCamera, requestPermission: requestCameraRaw } =
    useCameraPermission();
  const [mediaStatus, requestMediaRaw] = MediaLibrary.usePermissions();

  const hasMediaLibrary = mediaStatus?.granted ?? false;

  const requestCamera = useCallback(async () => {
    return requestCameraRaw();
  }, [requestCameraRaw]);

  const requestMediaLibrary = useCallback(async () => {
    const result = await requestMediaRaw();
    return result.granted;
  }, [requestMediaRaw]);

  return {
    hasCamera,
    hasMediaLibrary,
    allGranted: hasCamera && hasMediaLibrary,
    requestCamera,
    requestMediaLibrary,
  };
}
