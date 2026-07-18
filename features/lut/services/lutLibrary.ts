import { Directory, File, Paths } from 'expo-file-system';
import type { LutData, LutEntry } from '@/types/lut';
import { getBuiltinLut } from '@/features/lut/constants/builtinLuts';
import { parseCube } from '@/features/lut/utils/cubeParser';
import { storage } from '@/store/mmkv';

const USER_LUTS_KEY = 'user-luts';
const LUT_DIR = 'luts';

/** Danh sách LUT do user import (metadata lưu MMKV). */
export function getUserLuts(): LutEntry[] {
  const raw = storage.getString(USER_LUTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as LutEntry[];
  } catch {
    return [];
  }
}

function saveUserLuts(list: LutEntry[]): void {
  storage.set(USER_LUTS_KEY, JSON.stringify(list));
}

function stripExtension(name: string): string {
  return name.replace(/\.[^.]+$/, '');
}

/**
 * Import một file .cube: đọc, validate (parse), lưu vào document dir và ghi
 * metadata. Ném lỗi nếu file không hợp lệ.
 */
export async function importLutFile(
  uri: string,
  name: string,
  idSeed: number
): Promise<LutEntry> {
  const source = new File(uri);
  const text = await source.text();
  parseCube(text); // validate — ném nếu sai định dạng

  const dir = new Directory(Paths.document, LUT_DIR);
  if (!dir.exists) dir.create();

  const id = `user-${idSeed}`;
  const safeName = name.replace(/[^\w.-]/g, '_');
  const dest = new File(dir, `${id}-${safeName}`);
  if (dest.exists) dest.delete();
  dest.create();
  dest.write(text);

  const entry: LutEntry = {
    id,
    name: stripExtension(name),
    source: 'user',
    ref: dest.uri,
  };
  saveUserLuts([...getUserLuts(), entry]);
  return entry;
}

/** Xoá một LUT của user (file + metadata). */
export function deleteUserLut(id: string): void {
  const list = getUserLuts();
  const entry = list.find((e) => e.id === id);
  if (entry) {
    try {
      const file = new File(entry.ref);
      if (file.exists) file.delete();
    } catch {
      // Bỏ qua lỗi xoá file.
    }
  }
  saveUserLuts(list.filter((e) => e.id !== id));
}

/** Nạp dữ liệu LUT (builtin: sinh runtime; user: parse file). */
export async function loadLutData(entry: LutEntry): Promise<LutData | null> {
  if (entry.source === 'builtin') {
    const builtin = getBuiltinLut(entry.ref);
    return builtin ? builtin.build() : null;
  }
  try {
    const file = new File(entry.ref);
    const text = await file.text();
    return parseCube(text);
  } catch {
    return null;
  }
}
