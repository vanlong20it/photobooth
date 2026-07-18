import { useCallback, useState } from 'react';
import type { PhotoLayout } from '@/types/layout';
import type { CapturedPhoto } from '@/types/photo';
import {
  mergePhotos,
  type MergeOptions,
  type MergeResult,
} from '@/features/merge/services/mergeService';

export interface UseMerge {
  merging: boolean;
  error: string | null;
  merge: (
    layout: PhotoLayout,
    photos: readonly CapturedPhoto[],
    options?: MergeOptions
  ) => Promise<MergeResult | null>;
}

/**
 * Bọc `mergePhotos` với trạng thái loading/error để dùng trong UI.
 */
export function useMerge(): UseMerge {
  const [merging, setMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const merge = useCallback(
    async (
      layout: PhotoLayout,
      photos: readonly CapturedPhoto[],
      options?: MergeOptions
    ) => {
      setMerging(true);
      setError(null);
      try {
        return await mergePhotos(layout, photos, options);
      } catch {
        setError('Ghép ảnh thất bại. Vui lòng thử lại.');
        return null;
      } finally {
        setMerging(false);
      }
    },
    []
  );

  return { merging, error, merge };
}
