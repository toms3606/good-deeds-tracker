import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DeedsProvider } from '../lib/DeedsContext';
import { useTheme } from '../lib/theme';

export default function RootLayout() {
  const t = useTheme();
  return (
    <DeedsProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.card },
          headerTintColor: t.text,
          contentStyle: { backgroundColor: t.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="deed/[id]" options={{ title: 'Deed', presentation: 'modal' }} />
      </Stack>
    </DeedsProvider>
  );
}
