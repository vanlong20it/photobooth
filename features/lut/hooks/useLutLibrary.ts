import { useCallback, useMemo, useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import type { LutEntry } from '@/types/lut';
import { BUILTIN_LUTS } from '@/features/lut/constants/builtinLuts';
import {
  deleteUserLut,
  getUserLuts,
  importLutFile,
} from '@/features/lut/services/lutLibrary';

export interface LutLibrary {
  /** Toàn bộ LUT khả dụng: built-in trước, user sau. */
  entries: LutEntry[];
  importError: string | null;
  importLut: () => Promise<LutEntry[]>;
  removeLut: (id: string) => void;
}

/**
 * Quản lý thư viện LUT: built-in + user (import .cube qua document picker,
 * persist qua MMKV). Kiến trúc "LUT pack" không giới hạn.
 */
export function useLutLibrary(): LutLibrary {
  const [userLuts, setUserLuts] = useState<LutEntry[]>(() => getUserLuts());
  const [importError, setImportError] = useState<string | null>(null);

  const builtinEntries = useMemo<LutEntry[]>(
    () =>
      BUILTIN_LUTS.map((b) => ({
        id: b.id,
        name: b.name,
        source: 'builtin' as const,
        ref: b.id,
      })),
    []
  );

  const entries = useMemo(
    () => [...builtinEntries, ...userLuts],
    [builtinEntries, userLuts]
  );

  const importLut = useCallback(async (): Promise<LutEntry[]> => {
    setImportError(null);
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: true,
      type: '*/*',
    });
    if (result.canceled || !result.assets || result.assets.length === 0) {
      return [];
    }

    const imported: LutEntry[] = [];
    let invalidCount = 0;
    const idSeed = Date.now();

    for (const [index, asset] of result.assets.entries()) {
      if (!asset.name.toLowerCase().endsWith('.cube')) {
        invalidCount += 1;
        continue;
      }

      try {
        const entry = await importLutFile(asset.uri, asset.name, idSeed + index);
        imported.push(entry);
      } catch {
        invalidCount += 1;
      }
    }

    if (imported.length > 0) {
      setUserLuts(getUserLuts());
    }

    if (invalidCount > 0) {
      setImportError(
        imported.length > 0
          ? `Đã import ${imported.length} LUT. ${invalidCount} file bị bỏ qua vì không phải .cube hợp lệ.`
          : 'Vui lòng chọn file .cube hợp lệ'
      );
    }

    return imported;
  }, []);

  const removeLut = useCallback((id: string) => {
    deleteUserLut(id);
    setUserLuts(getUserLuts());
  }, []);

  return { entries, importError, importLut, removeLut };
}
