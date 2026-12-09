// Step 1 (milestone 1a): the front camera with George coaching the person into
// the oval, then a 3-2-1 auto-capture. Up to three shots, then pick the best.
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router, useIsFocused } from 'expo-router';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  usePhotoOutput,
  useCameraPermission,
  type CameraPhotoOutput,
  type CameraRef,
} from 'react-native-vision-camera';
import { Camera as FaceCamera, type Face } from 'react-native-vision-camera-face-detector';

import { isTooDark, ovalFor, type FaceReading } from '../camera/coaching';
import { MAX_SHOTS, session, useSession } from '../camera/session';
import { useCoach } from '../camera/useCoach';
import { GeorgeCaption } from '../components/GeorgeCaption';
import { CloseIcon, SpeakerIcon } from '../components/icons';
import { OvalGuide } from '../components/OvalGuide';
import { george } from '../strings/george';
import { colors, fonts } from '../theme';

export default function CameraScreen() {
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();

  useEffect(() => {
    if (!hasPermission && canRequestPermission) requestPermission();
  }, [hasPermission, canRequestPermission, requestPermission]);

  if (!hasPermission) {
    return (
      <PermissionAsk
        canAsk={canRequestPermission}
        onAllow={() => (canRequestPermission ? requestPermission() : Linking.openSettings())}
      />
    );
  }
  return <Capture />;
}

function Capture() {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const appActive = useAppActive();
  const { shots, muted } = useSession();

  const [size, setSize] = useState({ width: 0, height: 0 });
  const oval = ovalFor(size.width, size.height);
  const ovalRef = useRef(oval);
  ovalRef.current = oval;

  const [autoCapture, setAutoCapture] = useState(true);
  const [cameraError, setCameraError] = useState(false);
  const cameraRef = useRef<CameraRef | null>(null);
  const photoOutput = usePhotoOutput({ qualityPrioritization: 'quality' });
  const capturing = useRef(false);
  // The coach is created below (it needs `capture`), so capture reaches it via a ref.
  const coachRef = useRef<ReturnType<typeof useCoach> | null>(null);

  const capture = useCallback(
    async (alignmentError: number) => {
      if (capturing.current) return;
      capturing.current = true;
      try {
        const file = await photoOutput.capturePhotoToFile({}, {});
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        const uri = file.filePath.startsWith('file://') ? file.filePath : `file://${file.filePath}`;
        session.addShot({ uri, width: file.width, height: file.height, alignmentError });
        const taken = session.get().shots.length;
        if (taken >= MAX_SHOTS) {
          coachRef.current?.interlude('lastOne', 1200, () => router.push('/review'));
        } else {
          coachRef.current?.interlude('gotIt', 1800);
        }
      } catch {
        setCameraError(true);
        setTimeout(() => setCameraError(false), 3000);
        coachRef.current?.resume();
      } finally {
        capturing.current = false;
      }
    },
    [photoOutput],
  );

  const coach = useCoach({ muted, autoCapture, onCapture: capture });
  coachRef.current = coach;

  // Light check: poll the camera's auto-exposure a few times a second.
  const tooDark = useRef(false);
  const lastFacesAt = useRef(0);
  const darkStreak = useRef(0);
  useEffect(() => {
    const id = setInterval(() => {
      const c = cameraRef.current?.controller;
      if (c) {
        const dark = isTooDark({ iso: c.iso, exposureDuration: c.exposureDuration, maxISO: c.maxISO });
        // Need a couple of dark readings in a row (and a couple of bright ones to clear).
        darkStreak.current = dark ? Math.min(darkStreak.current + 1, 4) : Math.max(darkStreak.current - 1, 0);
        if (darkStreak.current >= 3) tooDark.current = true;
        if (darkStreak.current === 0) tooDark.current = false;
      }
      // If detection goes quiet (no callbacks), treat it as "no face".
      if (Date.now() - lastFacesAt.current > 700) {
        coach.feed([], ovalRef.current, tooDark.current);
      }
    }, 250);
    return () => clearInterval(id);
  }, [coach.feed]);

  const onFaces = useCallback(
    (faces: Face[]) => {
      lastFacesAt.current = Date.now();
      const readings: FaceReading[] = faces.map((f) => ({
        bounds: f.bounds,
        rollAngle: f.rollAngle,
        yawAngle: f.yawAngle,
      }));
      coach.feed(readings, ovalRef.current, tooDark.current);
    },
    [coach.feed],
  );

  const onCameraError = useCallback(() => setCameraError(true), []);

  const onShutter = () => {
    const err = coach.takeOver();
    capture(err);
  };

  const onLayout = (e: LayoutChangeEvent) => setSize(e.nativeEvent.layout);
  const lastShot = shots[shots.length - 1];
  const shotNumber = Math.min(shots.length + 1, MAX_SHOTS);

  return (
    <View style={styles.root} onLayout={onLayout}>
      <GeorgeCamera
        cameraRef={cameraRef}
        photoOutput={photoOutput}
        isActive={isFocused && appActive}
        onFaces={onFaces}
        onError={onCameraError}
      />
      {size.width > 0 && (
        <OvalGuide width={size.width} height={size.height} oval={oval} aligned={coach.view.aligned} />
      )}

      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <View style={styles.topRow}>
          <RoundButton label={george.camera.a11yClose} onPress={() => router.back()}>
            <CloseIcon />
          </RoundButton>
          <View style={styles.dots}>
            {Array.from({ length: MAX_SHOTS }, (_, i) => (
              <View key={i} style={[styles.dot, i < shots.length && styles.dotDone]} />
            ))}
          </View>
          <RoundButton
            label={muted ? george.camera.a11yUnmute : george.camera.a11yMute}
            onPress={() => session.setMuted(!muted)}
          >
            <SpeakerIcon muted={muted} />
          </RoundButton>
        </View>
        <View style={styles.caption}>
          <GeorgeCaption
            text={cameraError ? george.camera.cameraError : coach.view.caption}
            countdown={coach.view.countdown}
          />
        </View>
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}>
        <Pressable
          style={styles.side}
          disabled={!lastShot}
          onPress={() => router.push('/review')}
          accessibilityRole="button"
          accessibilityLabel={george.camera.a11yReview}
        >
          {lastShot && <Image source={{ uri: lastShot.uri }} style={styles.thumb} />}
          <Text style={styles.sideText}>{george.camera.shotOf(shotNumber, MAX_SHOTS)}</Text>
        </Pressable>
        <Pressable
          onPress={onShutter}
          style={({ pressed }) => [styles.shutter, pressed && { opacity: 0.7 }]}
          accessibilityRole="button"
          accessibilityLabel={george.camera.a11yShutter}
        >
          <View style={styles.shutterInner} />
        </Pressable>
        <Pressable
          style={styles.side}
          onPress={() => setAutoCapture((a) => !a)}
          accessibilityRole="switch"
          accessibilityState={{ checked: autoCapture }}
        >
          <Text style={styles.sideText}>
            {autoCapture ? george.camera.modeAuto : george.camera.modeManual}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// The camera lives in its own memoised component so George's caption updates
// don't re-render (and reconfigure) the camera many times a second.
const GeorgeCamera = memo(function GeorgeCamera(props: {
  cameraRef: React.RefObject<CameraRef | null>;
  photoOutput: CameraPhotoOutput;
  isActive: boolean;
  onFaces: (faces: Face[]) => void;
  onError: () => void;
}) {
  return (
    <FaceCamera
      ref={props.cameraRef}
      style={StyleSheet.absoluteFill}
      device="front"
      isActive={props.isActive}
      outputs={[props.photoOutput]}
      resizeMode="cover"
      mirrorMode="auto"
      cameraFacing="front"
      autoMode
      performanceMode="fast"
      onFacesDetected={props.onFaces}
      onError={props.onError}
    />
  );
});

function RoundButton(props: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      onPress={props.onPress}
      style={styles.round}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={props.label}
    >
      {props.children}
    </Pressable>
  );
}

function PermissionAsk({ canAsk, onAllow }: { canAsk: boolean; onAllow: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.permission, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Text style={styles.permTitle}>{george.camera.permissionTitle}</Text>
        <Text style={styles.permBody}>{george.camera.permissionBody}</Text>
      </View>
      <Pressable style={styles.primary} onPress={onAllow} accessibilityRole="button">
        <Text style={styles.primaryText}>
          {canAsk ? george.camera.permissionAllow : george.camera.permissionSettings}
        </Text>
      </Pressable>
      <Pressable onPress={() => router.back()} style={styles.secondary} accessibilityRole="button">
        <Text style={styles.secondaryText}>{george.camera.permissionBack}</Text>
      </Pressable>
    </View>
  );
}

function useAppActive() {
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  return active;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1d1b19' },
  top: { position: 'absolute', left: 0, right: 0, top: 0, paddingHorizontal: 20 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: { flexDirection: 'row', gap: 10 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotDone: { backgroundColor: colors.white },
  caption: { marginTop: 20 },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(29,27,25,0.85)',
  },
  side: { width: 96, alignItems: 'center', gap: 6 },
  sideText: { color: colors.white, fontSize: 16, fontFamily: fonts.sans },
  thumb: { width: 40, height: 40, borderRadius: 8, borderWidth: 1.5, borderColor: colors.white },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.white },
  permission: { flex: 1, backgroundColor: colors.offWhite, paddingHorizontal: 28 },
  permTitle: { fontFamily: fonts.serif, fontSize: 30, fontWeight: '700', color: colors.navy },
  permBody: { fontSize: 17, color: colors.textMuted, marginTop: 14, lineHeight: 24 },
  primary: {
    backgroundColor: colors.navy,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: 'center',
  },
  primaryText: { color: colors.white, fontSize: 17, fontWeight: '600' },
  secondary: { paddingVertical: 16, alignItems: 'center' },
  secondaryText: { color: colors.navy, fontSize: 16 },
});
