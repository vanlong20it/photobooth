import { useCallback, useState } from 'react';
import {
  renderEditedImage,
  saveToGallery,
  shareImage,
  type ExportResult,
  type RenderParams,
} from '@/features/export/services/exportService';

export type ExportMode = 'save' | 'share';
export type ExportStatus = 'idle' | 'saved' | 'shared' | 'error';

export interface UseExport {
  exporting: boolean;
  status: ExportStatus;
  runExport: (
    params: RenderParams,
    mode: ExportMode
  ) => Promise<ExportResult | null>;
  resetStatus: () => void;
}

/**
 * Chờ giao diện vẽ xong (2 frame) trước khi chạy tác vụ nặng — để overlay loading
 * kịp hiện, vì render Skia block JS thread.
 */
function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

/** Điều phối render + lưu/chia sẻ với trạng thái loading. */
export function useExport(): UseExport {
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState<ExportStatus>('idle');

  const runExport = useCallback(
    async (params: RenderParams, mode: ExportMode) => {
      setExporting(true);
      setStatus('idle');
      try {
        // Nhường frame để spinner hiện trước khi render Skia khoá JS thread.
        await waitForPaint();
        const result = await renderEditedImage(params);
        if (mode === 'save') {
          await saveToGallery(result.uri);
          setStatus('saved');
        } else {
          await shareImage(result.uri);
          setStatus('shared');
        }
        return result;
      } catch {
        setStatus('error');
        return null;
      } finally {
        setExporting(false);
      }
    },
    []
  );

  const resetStatus = useCallback(() => setStatus('idle'), []);

  return { exporting, status, runExport, resetStatus };
}
