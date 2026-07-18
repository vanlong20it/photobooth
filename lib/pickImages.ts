import * as ImagePicker from 'expo-image-picker';
import type { CapturedPhoto } from '@/types/photo';

/**
 * Mở thư viện máy để chọn tối đa `limit` ảnh, trả về dạng CapturedPhoto để
 * dùng chung với luồng chụp (ghép/edit/export).
 */
export async function pickImages(limit: number): Promise<CapturedPhoto[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: 'images',
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
    quality: 1,
  });

  if (result.canceled || !result.assets) return [];

  return result.assets.slice(0, limit).map((asset, index) => ({
    id: `import-${Date.now()}-${index}`,
    uri: asset.uri,
    width: asset.width,
    height: asset.height,
  }));
}
