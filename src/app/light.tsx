// Placeholder for milestone 1b (lighting). Shows the chosen photo so the
// capture flow has somewhere to land.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSession } from '../camera/session';
import { george } from '../strings/george';
import { colors } from '../theme';

export default function Light() {
  const insets = useSafeAreaInsets();
  const { shots, selected } = useSession();
  const shot = shots[selected];
  return (
    <View style={[styles.root, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
      {shot && <Image source={{ uri: shot.uri }} style={styles.photo} contentFit="cover" />}
      <Text style={styles.note}>{george.light.comingSoon}</Text>
      <Pressable style={styles.button} onPress={() => router.back()} accessibilityRole="button">
        <Text style={styles.buttonText}>{george.light.back}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.offWhite, paddingHorizontal: 24 },
  photo: { flex: 1, borderRadius: 18 },
  note: { textAlign: 'center', color: colors.textMuted, fontSize: 16, marginVertical: 18 },
  button: { backgroundColor: colors.navy, borderRadius: 14, paddingVertical: 17, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
