import { AppIcon } from "@/components/AppIcon";
import { Box } from "@/components/ui/box";
import { Center } from "@/components/ui/center";
import { HStack } from "@/components/ui/hstack";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  LutThumbnail,
  THUMB_SIZE,
} from "@/features/lut/components/LutThumbnail";
import { useThumbnailImage } from "@/lib/thumbnailImage";
import type { LutEntry } from "@/types/lut";
import { Canvas, Image, type SkImage } from "@shopify/react-native-skia";
import { Plus } from "lucide-react-native";
import React, { useCallback } from "react";
import { ScrollView } from "react-native";

interface LutStripProps {
  image: SkImage;
  entries: LutEntry[];
  selectedId: string | null;
  onSelect: (entry: LutEntry | null) => void;
  onImport: () => void;
  onRemove: (id: string) => void;
}

/**
 * Dải chọn LUT dạng thumbnail có preview: "Gốc" + các LUT (built-in & user) +
 * nút import .cube. Nhấn giữ LUT của user để xoá.
 */
function LutStripBase({
  image,
  entries,
  selectedId,
  onSelect,
  onImport,
  onRemove,
}: LutStripProps) {
  const handleNone = useCallback(() => onSelect(null), [onSelect]);
  const thumbImage = useThumbnailImage(image);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
    >
      <HStack className="gap-3">
        {/* Gốc — không LUT */}
        <Pressable onPress={handleNone}>
          <VStack className="items-center gap-1">
            <Box
              className={`overflow-hidden rounded-xl border-2 ${
                selectedId === null ? "border-brand" : "border-transparent"
              }`}
            >
              <Canvas style={{ width: THUMB_SIZE, height: THUMB_SIZE }}>
                <Image
                  image={thumbImage}
                  x={0}
                  y={0}
                  width={THUMB_SIZE}
                  height={THUMB_SIZE}
                  fit="cover"
                />
              </Canvas>
            </Box>
            <Text
              className={`text-xs  ${
                selectedId === null ? "text-brand" : "text-muted-foreground"
              }`}
            >
              Gốc
            </Text>
          </VStack>
        </Pressable>

        {entries.map((entry) => (
          <LutThumbnail
            key={entry.id}
            image={thumbImage}
            entry={entry}
            selected={selectedId === entry.id}
            onPress={() => onSelect(entry)}
            onLongPress={
              entry.source === "user" ? () => onRemove(entry.id) : undefined
            }
          />
        ))}

        {/* Import .cube */}
        <Pressable onPress={onImport}>
          <VStack className="items-center gap-1">
            <Center
              className="rounded-xl border-2 border-dashed border-border"
              style={{ width: THUMB_SIZE, height: THUMB_SIZE }}
            >
              <AppIcon icon={Plus} size="md" tone="muted" />
            </Center>
            <Text className="text-xs text-muted-foreground">Import</Text>
          </VStack>
        </Pressable>
      </HStack>
    </ScrollView>
  );
}

export const LutStrip = React.memo(LutStripBase);
