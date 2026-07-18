import '@/global.css';
import { useEffect, useState } from 'react';
import { InteractionManager } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
} from '@expo-google-fonts/be-vietnam-pro';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { AnimatedSplash } from '@/components/AnimatedSplash';
import { useResolvedColorScheme } from '@/hooks/useResolvedColorScheme';
import { cleanupTempFiles } from '@/lib/tempFiles';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    BeVietnamPro_400Regular,
    BeVietnamPro_500Medium,
    BeVietnamPro_600SemiBold,
    BeVietnamPro_700Bold,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  // Dọn file tạm còn sót từ phiên trước — hoãn tới sau khi tương tác đầu xong
  // để không cạnh tranh JS thread lúc mở app.
  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      cleanupTempFiles();
    });
    return () => task.cancel();
  }, []);

  if (!loaded) {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const scheme = useResolvedColorScheme();
  const [splashDone, setSplashDone] = useState(false);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GluestackUIProvider mode={scheme}>
          <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              animationDuration: 260,
            }}
          >
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="layout-select" />
            <Stack.Screen name="camera" options={{ animation: 'fade' }} />
            <Stack.Screen name="review" />
            <Stack.Screen name="editor" />
            <Stack.Screen
              name="gallery"
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="settings" />
          </Stack>
          {!splashDone ? (
            <AnimatedSplash onDone={() => setSplashDone(true)} />
          ) : null}
        </GluestackUIProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
