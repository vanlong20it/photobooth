import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

/**
 * Camera chỉ nên stream khi màn hình đang focus VÀ app ở foreground.
 * Trả về `isActive` để truyền vào prop `isActive` của VisionCamera,
 * giúp tiết kiệm tài nguyên và tránh giữ camera khi ở background.
 */
export function useIsScreenActive(): boolean {
  const [isFocused, setIsFocused] = useState(true);
  const [isForeground, setIsForeground] = useState(
    AppState.currentState === 'active'
  );

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, [])
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      setIsForeground(state === 'active');
    });
    return () => sub.remove();
  }, []);

  return isFocused && isForeground;
}
