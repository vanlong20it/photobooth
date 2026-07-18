import React from 'react';
import { ScrollView } from 'react-native';
import type { SkImage } from '@shopify/react-native-skia';
import { HStack } from '@/components/ui/hstack';
import type { FilterPreset } from '@/types/filter';
import { FILTERS } from '@/features/filter/constants/filters';
import { FilterThumbnail } from '@/features/filter/components/FilterThumbnail';
import { useThumbnailImage } from '@/lib/thumbnailImage';

interface FilterStripProps {
  image: SkImage;
  selectedId: string;
  onSelect: (preset: FilterPreset) => void;
}

/**
 * Dải cuộn ngang các preset filter, mỗi ô là preview ảnh áp filter đó.
 */
function FilterStripBase({ image, selectedId, onSelect }: FilterStripProps) {
  const thumbImage = useThumbnailImage(image);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
    >
      <HStack className="gap-3">
        {FILTERS.map((preset) => (
          <FilterThumbnail
            key={preset.id}
            image={thumbImage}
            preset={preset}
            selected={preset.id === selectedId}
            onPress={onSelect}
          />
        ))}
      </HStack>
    </ScrollView>
  );
}

export const FilterStrip = React.memo(FilterStripBase);
