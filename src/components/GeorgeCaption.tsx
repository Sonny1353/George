// George's caption: navy pill with a small italic "George" label, his line,
// and the countdown number on the right (approved mockup 2). Captions are
// always on, even when his voice is muted.
import { StyleSheet, Text, View } from 'react-native';

import { george } from '../strings/george';
import { colors, fonts } from '../theme';

export function GeorgeCaption({ text, countdown }: { text: string; countdown?: number | null }) {
  return (
    <View style={styles.pill} accessibilityLiveRegion="polite" accessible accessibilityLabel={text}>
      <Text style={styles.name}>{george.camera.name}</Text>
      <Text style={styles.text} numberOfLines={2}>
        {text}
      </Text>
      {countdown != null && <Text style={styles.count}>{countdown}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20,33,61,0.94)',
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 18,
    minHeight: 58,
  },
  name: {
    fontFamily: fonts.serif,
    fontStyle: 'italic',
    color: 'rgba(255,255,255,0.65)',
    fontSize: 15,
    marginRight: 12,
  },
  text: { flex: 1, color: colors.white, fontSize: 17, fontFamily: fonts.sans },
  count: {
    fontFamily: fonts.serif,
    fontWeight: '700',
    color: colors.success,
    fontSize: 26,
    marginLeft: 10,
  },
});
