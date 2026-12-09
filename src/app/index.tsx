// Welcome. A simple version for now so there's a way into the camera; the
// finished onboarding arrives in milestone 1f.
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { george } from '../strings/george';
import { colors, fonts } from '../theme';

export default function Welcome() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.center}>
        <Text style={styles.wordmark}>George</Text>
        <Text style={styles.tagline}>{george.welcome.tagline}</Text>
        <Text style={styles.greeting}>{george.welcome.greeting}</Text>
      </View>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        onPress={() => router.push('/camera')}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{george.welcome.start}</Text>
      </Pressable>
      <Text style={styles.privacy}>{george.welcome.privacy}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.offWhite, paddingHorizontal: 28 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wordmark: { fontFamily: fonts.serif, fontSize: 56, fontWeight: '700', color: colors.black },
  tagline: { fontFamily: fonts.serif, fontSize: 16, color: colors.navy, marginTop: 4, letterSpacing: 1 },
  greeting: {
    fontFamily: fonts.sans,
    fontSize: 18,
    color: colors.textMuted,
    marginTop: 48,
    textAlign: 'center',
  },
  button: { backgroundColor: colors.navy, borderRadius: 14, paddingVertical: 17, alignItems: 'center' },
  buttonText: { color: colors.white, fontSize: 17, fontWeight: '600' },
  privacy: { textAlign: 'center', color: colors.textMuted, fontSize: 13, marginTop: 14 },
});
