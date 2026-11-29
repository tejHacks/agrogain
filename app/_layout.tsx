import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { C } from '@/constants/theme';
import { loadState, useStore } from '@/lib/store';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const loaded = useStore((s) => s.loaded);
  useEffect(() => {
    loadState();
  }, []);
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);
  if (!loaded) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.bg },
          headerShadowVisible: false,
          headerTintColor: C.green,
          headerTitleStyle: { color: C.text, fontWeight: '700' },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: C.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="business/new" options={{ title: 'New business', presentation: 'modal' }} />
        <Stack.Screen name="product/[id]" options={{ title: 'Product' }} />
        <Stack.Screen name="sale/new" options={{ title: 'New sale', presentation: 'modal' }} />
        <Stack.Screen name="doctor/index" options={{ title: 'Crop doctor' }} />
        <Stack.Screen name="doctor/[id]" options={{ title: 'Diagnosis' }} />
        <Stack.Screen name="advisory" options={{ title: 'Crop advisory' }} />
        <Stack.Screen name="staff/index" options={{ title: 'Staff' }} />
        <Stack.Screen name="staff/[id]" options={{ title: 'Staff member', presentation: 'modal' }} />
      </Stack>
    </>
  );
}
