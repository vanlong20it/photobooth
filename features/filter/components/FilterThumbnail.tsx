import React, { useCallback } from 'react';
import {
  Canvas,
  ColorMatrix,
  Image,
  type SkImage,
} from '@shopify/react-native-skia';
import { Box } from '@/components/ui/box';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import type { FilterPreset } from '@/types/filter';

const THUMB_SIZE = 76;

interface FilterThumbnailProps {
  image: SkImage;
  preset: FilterPreset;
  selected: boolean;
  onPress: (preset: FilterPreset) => void;
}

/**
 * Ô preview một filter: ảnh thu nhỏ áp sẵn matrix của preset ở cường độ tối đa.
 * Thumbnail tĩnh (không animate) nên chỉ render một lần.
 */
function FilterThumbnailBase({
  image,
  preset,
  selected,
  onPress,
}: FilterThumbnailProps) {
  const handlePress = useCallback(() => onPress(preset), [onPress, preset]);

  return (
    <Pressable onPress={handlePress}>
      <VStack className="items-center gap-1">
        <Box
          className={`overflow-hidden rounded-xl border-2 ${
            selected ? 'border-brand' : 'border-transparent'
          }`}
        >
          <Canvas style={{ width: THUMB_SIZE, height: THUMB_SIZE }}>
            <Image
              image={image}
              x={0}
              y={0}
              width={THUMB_SIZE}
              height={THUMB_SIZE}
              fit="cover"
            >
              <ColorMatrix matrix={preset.matrix as number[]} />
            </Image>
          </Canvas>
        </Box>
        <Text
          className={`text-xs ${
            selected ? 'text-brand' : 'text-muted-foreground'
          }`}
        >
          {preset.name}
        </Text>
      </VStack>
    </Pressable>
  );
}

export const FilterThumbnail = React.memo(FilterThumbnailBase);
