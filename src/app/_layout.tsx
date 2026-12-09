import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '../theme';

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.offWhite } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="camera" options={{ animation: 'fade' }} />
        <Stack.Screen name="review" />
        <Stack.Screen name="light" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
