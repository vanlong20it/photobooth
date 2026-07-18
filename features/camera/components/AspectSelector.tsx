import React from 'react';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import type { CameraAspect } from '@/types/settings';
import { CAMERA_ASPECTS } from '@/features/camera/constants/aspects';

interface AspectSelectorProps {
  value: CameraAspect;
  onChange: (aspect: CameraAspect) => void;
}

/**
 * Chọn tỉ lệ khung ngắm camera. Pill tối để đè lên preview.
 */
function AspectSelectorBase({ value, onChange }: AspectSelectorProps) {
  return (
    <HStack className="items-center gap-1 rounded-full bg-black/40 p-1">
      {CAMERA_ASPECTS.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            className={`rounded-full px-3 py-1 ${active ? 'bg-white' : ''}`}
          >
            <Text
              className={`text-xs font-semibold ${
                active ? 'text-black' : 'text-white'
              }`}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </HStack>
  );
}

export const AspectSelector = React.memo(AspectSelectorBase);
