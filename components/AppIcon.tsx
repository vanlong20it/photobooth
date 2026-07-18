import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import { useResolvedColorScheme } from '@/hooks/useResolvedColorScheme';

export type AppIconSize = 'sm' | 'md' | 'lg' | 'xl';
export type AppIconTone =
  | 'default'
  | 'muted'
  | 'brand'
  | 'onDark'
  | 'destructive';

/** Kích thước icon chuẩn (px) — dùng thống nhất toàn app. */
const SIZES: Record<AppIconSize, number> = {
  sm: 18,
  md: 22,
  lg: 26,
  xl: 40,
};

function iconColor(tone: AppIconTone, scheme: 'light' | 'dark'): string {
  switch (tone) {
    case 'muted':
      return scheme === 'dark' ? '#A1A1A1' : '#737373';
    case 'brand':
      return '#BA6A4C';
    case 'onDark':
      return '#FFFFFF';
    case 'destructive':
      return scheme === 'dark' ? '#FF6B6B' : '#DC2626';
    default:
      return scheme === 'dark' ? '#FAFAFA' : '#0A0A0A';
  }
}

interface AppIconProps {
  icon: LucideIcon;
  size?: AppIconSize;
  tone?: AppIconTone;
  strokeWidth?: number;
}

/**
 * Bọc icon lucide với size & màu chuẩn hoá (theo theme). Đảm bảo mọi icon đồng
 * nhất về kích thước và màu sắc.
 */
export function AppIcon({
  icon: Icon,
  size = 'md',
  tone = 'default',
  strokeWidth = 2,
}: AppIconProps) {
  const scheme = useResolvedColorScheme();
  return (
    <Icon
      size={SIZES[size]}
      color={iconColor(tone, scheme)}
      strokeWidth={strokeWidth}
    />
  );
}
