import { Directory, File, Paths } from 'expo-file-system';
import type { GalleryItem } from '@/types/gallery';
import type { ExportFormat } from '@/types/settings';
import { storage } from '@/store/mmkv';

const KEY = 'gallery-items';
const GALLERY_DIR = 'gallery';
const PROJECT_DIR = 'projects';

function ensureDir(name: string): Directory {
  const dir = new Directory(Paths.document, name);
  if (!dir.exists) dir.create();
  return dir;
}

function safeDelete(uri: string): void {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Bỏ qua lỗi xoá.
  }
}

export function getGalleryItems(): GalleryItem[] {
  const raw = storage.getString(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as GalleryItem[];
  } catch {
    return [];
  }
}

function save(list: GalleryItem[]): void {
  storage.set(KEY, JSON.stringify(list));
}

export interface AddGalleryParams {
  exportUri: string;
  width: number;
  height: number;
  format: ExportFormat;
  /** Ảnh ghép nguồn (cache) để copy sang document cho re-edit. */
  mergedUri?: string;
  idSeed: number;
}

/**
 * Lưu bền một ảnh export vào gallery: copy file export & ảnh ghép nguồn sang
 * document dir, ghi metadata (mới nhất lên đầu).
 */
export function addGalleryItem(params: AddGalleryParams): GalleryItem {
  const id = `g-${params.idSeed}`;
  const ext = params.format === 'png' ? 'png' : 'jpg';

  const dest = new File(ensureDir(GALLERY_DIR), `${id}.${ext}`);
  if (dest.exists) dest.delete();
  new File(params.exportUri).copy(dest);

  let projectUri: string | undefined;
  if (params.mergedUri) {
    try {
      const psrc = new File(params.mergedUri);
      if (psrc.exists) {
        const pdest = new File(ensureDir(PROJECT_DIR), `${id}.jpg`);
        if (pdest.exists) pdest.delete();
        psrc.copy(pdest);
        projectUri = pdest.uri;
      }
    } catch {
      // Không có project source — re-edit sẽ bị ẩn.
    }
  }

  const item: GalleryItem = {
    id,
    uri: dest.uri,
    width: params.width,
    height: params.height,
    format: params.format,
    createdAt: params.idSeed,
    projectUri,
  };
  save([item, ...getGalleryItems()]);
  return item;
}

export function deleteGalleryItem(id: string): void {
  const list = getGalleryItems();
  const item = list.find((i) => i.id === id);
  if (item) {
    safeDelete(item.uri);
    if (item.projectUri) safeDelete(item.projectUri);
  }
  save(list.filter((i) => i.id !== id));
}
