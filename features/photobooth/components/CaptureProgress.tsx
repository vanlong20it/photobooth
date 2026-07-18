import React from 'react';
import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';

interface CaptureProgressProps {
  total: number;
  capturedCount: number;
  currentIndex: number;
  running: boolean;
}

/**
 * Dãy chấm thể hiện tiến độ chụp: đã chụp / đang chụp / chờ.
 */
function CaptureProgressBase({
  total,
  capturedCount,
  currentIndex,
  running,
}: CaptureProgressProps) {
  return (
    <HStack className="items-center justify-center gap-2">
      {Array.from({ length: total }).map((_, i) => {
        const done = i < capturedCount;
        const active = running && i === currentIndex && !done;
        return (
          <Box
            key={i}
            className={`h-2.5 rounded-full ${
              done
                ? 'w-6 bg-brand'
                : active
                  ? 'w-6 bg-white'
                  : 'w-2.5 bg-white/40'
            }`}
          />
        );
      })}
    </HStack>
  );
}

export const CaptureProgress = React.memo(CaptureProgressBase);
