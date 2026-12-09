// Pick the best of up to three shots. George pre-selects the one that was best
// lined up with the guide.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bestShotIndex, MAX_SHOTS, session, useSession } from '../camera/session';
import { george } from '../strings/george';
import { colors, fonts } from '../theme';

export default function Review() {
  const insets = useSafeAreaInsets();
  const { shots, selected } = useSession();
  const current = shots[selected];
  const pick = shots.length > 1 ? bestShotIndex(shots) : -1;

  if (!current) {
    return (
      <View style={[styles.root, styles.empty, { paddingTop: insets.top }]}>
        <Text style={styles.body}>{george.review.empty}</Text>
        <Pressable style={styles.primary} onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.primaryText}>{george.review.backToCamera}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }]}>
      <Text style={styles.title}>{george.review.title}</Text>
      <Image source={{ uri: current.uri }} style={styles.hero} contentFit="cover" />
      <View style={styles.thumbs}>
        {shots.map((s, i) => (
          <Pressable
            key={s.uri}
            onPress={() => session.select(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: i === selected }}
            accessibilityLabel={george.camera.shotOf(i + 1, shots.length)}
          >
            <Image source={{ uri: s.uri }} style={[styles.thumb, i === selected && styles.thumbOn]} />
            {i === pick && <Text style={styles.badge}>{george.review.georgesPick}</Text>}
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.primary} onPress={() => router.push('/light')} accessibilityRole="button">
        <Text style={styles.primaryText}>{george.review.usePhoto}</Text>
      </Pressable>
      <View style={styles.row}>
        {shots.length < MAX_SHOTS && (
          <Pressable style={styles.secondary} onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.secondaryText}>{george.review.takeAnother}</Text>
          </Pressable>
        )}
        <Pressable
          style={styles.secondary}
          onPress={() => {
            session.clearShots();
            router.back();
          }}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryText}>{george.review.retake}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.offWhite, paddingHorizontal: 24 },
  empty: { justifyContent: 'center', gap: 24 },
  title: { fontFamily: fonts.serif, fontSize: 28, fontWeight: '700', color: colors.navy },
  body: { fontSize: 17, color: colors.textMuted, textAlign: 'center' },
  hero: { flex: 1, borderRadius: 18, marginTop: 16, backgroundColor: '#ddd' },
  thumbs: { flexDirection: 'row', gap: 14, justifyContent: 'center', marginVertical: 18 },
  thumb: { width: 76, height: 96, borderRadius: 10, opacity: 0.75 },
  thumbOn: { opacity: 1, borderWidth: 3, borderColor: colors.navy },
  badge: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
    backgroundColor: colors.success,
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  primary: { backgroundColor: colors.navy, borderRadius: 14, paddingVertical: 17, alignItems: 'center' },
  primaryText: { color: colors.white, fontSize: 17, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 24 },
  secondary: { paddingVertical: 14, paddingHorizontal: 8 },
  secondaryText: { color: colors.navy, fontSize: 16 },
});
