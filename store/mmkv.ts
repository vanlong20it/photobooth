import { MMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/** Instance MMKV dùng chung cho toàn app (settings, project metadata...). */
export const storage = new MMKV({ id: 'ai-photobooth' });

/** Adapter để zustand `persist` ghi/đọc trên MMKV (đồng bộ, nhanh). */
export const zustandMMKVStorage: StateStorage = {
  setItem: (name, value) => {
    storage.set(name, value);
  },
  getItem: (name) => storage.getString(name) ?? null,
  removeItem: (name) => {
    storage.delete(name);
  },
};
