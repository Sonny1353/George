import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { george } from './src/strings/george';
import { colors, fonts } from './src/theme';

// Phase 0 placeholder: proves the dev build runs on device.
// The real welcome screen arrives in milestone 1f.
export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.wordmark}>George</Text>
      <Text style={styles.tagline}>{george.welcome.tagline}</Text>
      <Text style={styles.greeting}>{george.welcome.greeting}</Text>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.offWhite,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  wordmark: {
    fontFamily: fonts.serif,
    fontSize: 56,
    fontWeight: '700',
    color: colors.black,
  },
  tagline: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.navy,
    marginTop: 4,
    letterSpacing: 1,
  },
  greeting: {
    fontFamily: fonts.sans,
    fontSize: 18,
    color: colors.textMuted,
    marginTop: 48,
    textAlign: 'center',
  },
});
