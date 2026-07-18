import React, { useEffect, useState } from "react";
import {
  Canvas,
  FilterMode,
  Fill,
  Image,
  ImageShader,
  MipmapMode,
  Shader,
  type SkImage,
} from "@shopify/react-native-skia";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import type { LutEntry } from "@/types/lut";
import { getLutPreviewEffect } from "@/features/lut/constants/lutPreviewShader";
import { loadLutData } from "@/features/lut/services/lutLibrary";
import { buildLutImage } from "@/features/lut/utils/lutTexture";

/** Kích thước thumbnail LUT/Filter (px). */
export const THUMB_SIZE = 76;
const SAMPLING = { filter: FilterMode.Linear, mipmap: MipmapMode.None };

interface LutTexture {
  image: SkImage | null;
  size: number;
}

/** Cache SkImage LUT đã build theo id (dùng lại giữa các lần render). */
const lutTexCache = new Map<string, LutTexture>();

interface LutThumbnailProps {
  /** Ảnh nguồn để preview. */
  image: SkImage;
  entry: LutEntry;
  selected: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

/**
 * Ô preview một LUT: ảnh nguồn áp LUT qua shader (cường độ tối đa). Build LUT
 * lazily + cache để không dựng lại.
 */
function LutThumbnailBase({
  image,
  entry,
  selected,
  onPress,
  onLongPress,
}: LutThumbnailProps) {
  const [tex, setTex] = useState<LutTexture | null>(
    () => lutTexCache.get(entry.id) ?? null,
  );

  useEffect(() => {
    if (tex) return;
    let alive = true;
    void loadLutData(entry).then((data) => {
      if (!data) return;
      const texture: LutTexture = {
        image: buildLutImage(data),
        size: data.size,
      };
      lutTexCache.set(entry.id, texture);
      if (alive) setTex(texture);
    });
    return () => {
      alive = false;
    };
  }, [entry, tex]);

  const effect = getLutPreviewEffect();
  const ready = effect && tex?.image;

  return (
    <Pressable onPress={onPress} onLongPress={onLongPress}>
      <VStack className="items-center gap-1">
        <Box
          className={`overflow-hidden rounded-xl border-2 ${
            selected ? "border-brand" : "border-transparent"
          }`}
        >
          <Canvas style={{ width: THUMB_SIZE, height: THUMB_SIZE }}>
            {ready ? (
              <Fill>
                <Shader source={effect} uniforms={{ lutSize: tex.size }}>
                  <ImageShader
                    image={image}
                    fit="cover"
                    rect={{ x: 0, y: 0, width: THUMB_SIZE, height: THUMB_SIZE }}
                    tx="clamp"
                    ty="clamp"
                    sampling={SAMPLING}
                  />
                  <ImageShader
                    image={tex.image}
                    tx="clamp"
                    ty="clamp"
                    sampling={SAMPLING}
                  />
                </Shader>
              </Fill>
            ) : (
              <Image
                image={image}
                x={0}
                y={0}
                width={THUMB_SIZE}
                height={THUMB_SIZE}
                fit="cover"
              />
            )}
          </Canvas>
        </Box>
        <Text
          numberOfLines={1}
          className={`text-xs w-19 ${
            selected ? "text-brand" : "text-muted-foreground"
          }`}
        >
          {entry.name}
        </Text>
      </VStack>
    </Pressable>
  );
}

export const LutThumbnail = React.memo(LutThumbnailBase);
