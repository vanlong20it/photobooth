import React from 'react';

import type { VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import { Text as RNText } from 'react-native';
import { textStyle } from './styles';

type ITextProps = React.ComponentProps<typeof RNText> &
  VariantProps<typeof textStyle>;

/**
 * Chọn family Be Vietnam Pro theo token font-weight trong className để hiển thị
 * đúng độ đậm trên cả iOS & Android (font tĩnh cần family riêng cho từng weight).
 */
function fontFamilyForClass(className?: string, bold?: boolean): string {
  const cls = className ?? '';
  if (bold || cls.includes('font-bold') || cls.includes('font-extrabold')) {
    return 'BeVietnamPro_700Bold';
  }
  if (cls.includes('font-semibold')) return 'BeVietnamPro_600SemiBold';
  if (cls.includes('font-medium')) return 'BeVietnamPro_500Medium';
  return 'BeVietnamPro_400Regular';
}

const Text = React.forwardRef<React.ComponentRef<typeof RNText>, ITextProps>(
  function Text(
    {
      className,
      isTruncated,
      bold,
      underline,
      strikeThrough,
      size = 'md',
      sub,
      italic,
      highlight,
      style,
      ...props
    },
    ref
  ) {
    return (
      <RNText
        className={textStyle({
          isTruncated: isTruncated as boolean,
          bold: bold as boolean,
          underline: underline as boolean,
          strikeThrough: strikeThrough as boolean,
          size,
          sub: sub as boolean,
          italic: italic as boolean,
          highlight: highlight as boolean,
          class: className,
        })}
        style={[
          { fontFamily: fontFamilyForClass(className, bold as boolean) },
          style,
        ]}
        {...props}
        ref={ref}
      />
    );
  }
);

Text.displayName = 'Text';

export { Text };
