import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import type { GalleryItem } from '@/types/gallery';
import {
  deleteGalleryItem,
  getGalleryItems,
} from '@/features/gallery/services/galleryStore';

export interface UseGallery {
  items: GalleryItem[];
  refresh: () => void;
  remove: (id: string) => void;
}

/** Danh sách ảnh đã export; tự làm mới khi màn hình được focus. */
export function useGallery(): UseGallery {
  const [items, setItems] = useState<GalleryItem[]>(() => getGalleryItems());

  const refresh = useCallback(() => setItems(getGalleryItems()), []);

  const remove = useCallback((id: string) => {
    deleteGalleryItem(id);
    setItems(getGalleryItems());
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  return { items, refresh, remove };
}
