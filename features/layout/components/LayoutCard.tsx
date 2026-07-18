import React from 'react';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { Check } from 'lucide-react-native';
import { Box } from '@/components/ui/box';
import { Center } from '@/components/ui/center';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { AppIcon } from '@/components/AppIcon';
import { Card } from '@/components/Card';
import { PressableScale } from '@/components/PressableScale';
import type { PhotoLayout } from '@/types/layout';
import { LayoutPreview } from '@/features/layout/components/LayoutPreview';

const PREVIEW_MAX_WIDTH = 130;
const PREVIEW_MAX_HEIGHT = 170;

interface LayoutCardProps {
  layout: PhotoLayout;
  selected: boolean;
  onPress: (layout: PhotoLayout) => void;
}

function LayoutCardBase({ layout, selected, onPress }: LayoutCardProps) {
  return (
    <PressableScale onPress={() => onPress(layout)}>
      <Card
        className={`border-2 p-3 ${
          selected ? 'border-brand' : 'border-transparent'
        }`}
      >
        <Center style={{ height: PREVIEW_MAX_HEIGHT }}>
          <LayoutPreview
            layout={layout}
            maxWidth={PREVIEW_MAX_WIDTH}
            maxHeight={PREVIEW_MAX_HEIGHT}
          />
        </Center>
        <VStack className="mt-3 items-center gap-0.5">
          <Text
            className={`font-semibold ${
              selected ? 'text-brand' : 'text-foreground'
            }`}
          >
            {layout.name}
          </Text>
          <Text className="text-xs text-muted-foreground">
            {layout.photoCount} ảnh
          </Text>
        </VStack>

        {selected ? (
          <Animated.View
            entering={ZoomIn.duration(200)}
            style={{ position: 'absolute', top: 10, right: 10 }}
          >
            <Box className="h-7 w-7 items-center justify-center rounded-full bg-brand">
              <AppIcon icon={Check} size="sm" tone="onDark" />
            </Box>
          </Animated.View>
        ) : null}
      </Card>
    </PressableScale>
  );
}

export const LayoutCard = React.memo(LayoutCardBase);
