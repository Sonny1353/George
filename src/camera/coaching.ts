// Pure coaching logic: compares a detected face with the oval guide and
// decides what George should say. No React or native imports here, so it can
// be tested and tuned on its own. All numbers are first guesses to be tuned on
// real phones; they live in TUNING so they're easy to find.

export type Rect = { x: number; y: number; width: number; height: number };

export type FaceReading = {
  bounds: Rect; // in screen points, same space as the oval
  rollAngle: number; // degrees, head tilt toward a shoulder
  yawAngle: number; // degrees, head turned left/right
};

export type Cue =
  | 'noFace'
  | 'tooMany'
  | 'betterLight'
  | 'closer'
  | 'backUp'
  | 'moveLeft'
  | 'moveRight'
  | 'raisePhone'
  | 'lowerPhone'
  | 'straighten'
  | 'lookAtLens'
  | 'aligned';

export type Oval = { cx: number; cy: number; rx: number; ry: number };

export const TUNING = {
  // Oval size and position as fractions of the screen.
  ovalWidthOfScreen: 0.56,
  ovalAspect: 1.3, // height / width
  ovalCenterYOfScreen: 0.42,
  // ML Kit's face box runs roughly brow-to-chin, so it should fill a bit less
  // than the oval (which leaves room for hair). Ratio of face box height to
  // oval height:
  targetFaceHeightOfOval: 0.66,
  sizeTolerance: 0.14, // +/- around the target ratio
  // The face box sits a little below the oval's centre (hair goes on top).
  faceCenterYOffsetOfOval: 0.1, // fraction of oval height
  centerToleranceX: 0.13, // fraction of oval width
  centerToleranceY: 0.11, // fraction of oval height
  maxRoll: 8, // degrees
  maxYaw: 12, // degrees
  // When the countdown is already running, allow this much extra slack
  // before cancelling, so tiny wobbles don't restart it.
  lenientFactor: 1.5,
} as const;

export function ovalFor(screenWidth: number, screenHeight: number): Oval {
  const width = screenWidth * TUNING.ovalWidthOfScreen;
  const height = width * TUNING.ovalAspect;
  return {
    cx: screenWidth / 2,
    cy: screenHeight * TUNING.ovalCenterYOfScreen,
    rx: width / 2,
    ry: height / 2,
  };
}

export type Assessment = {
  cue: Cue;
  // 0 = perfectly placed; grows as the face drifts. Used to pick the best shot.
  error: number;
};

/**
 * Decide George's cue for one frame. The preview is mirrored like a mirror,
 * so a face drawn left of the oval means the person should move to their
 * right.
 */
export function assess(
  faces: FaceReading[],
  oval: Oval,
  opts: { tooDark: boolean; lenient?: boolean },
): Assessment {
  if (faces.length === 0) return { cue: 'noFace', error: Infinity };

  // Use the biggest face; only complain about others if they're also large.
  const sorted = [...faces].sort(
    (a, b) => b.bounds.width * b.bounds.height - a.bounds.width * a.bounds.height,
  );
  const face = sorted[0];
  if (sorted.length > 1 && sorted[1].bounds.height > face.bounds.height * 0.6) {
    return { cue: 'tooMany', error: Infinity };
  }

  if (opts.tooDark) return { cue: 'betterLight', error: Infinity };

  const k = opts.lenient ? TUNING.lenientFactor : 1;
  const ovalW = oval.rx * 2;
  const ovalH = oval.ry * 2;

  const sizeRatio = face.bounds.height / ovalH;
  const sizeErr = (sizeRatio - TUNING.targetFaceHeightOfOval) / TUNING.sizeTolerance;

  const faceCx = face.bounds.x + face.bounds.width / 2;
  const faceCy = face.bounds.y + face.bounds.height / 2;
  const targetCy = oval.cy + TUNING.faceCenterYOffsetOfOval * ovalH;
  const dxErr = (faceCx - oval.cx) / (TUNING.centerToleranceX * ovalW);
  const dyErr = (faceCy - targetCy) / (TUNING.centerToleranceY * ovalH);
  const rollErr = Math.abs(face.rollAngle) / TUNING.maxRoll;
  const yawErr = Math.abs(face.yawAngle) / TUNING.maxYaw;

  const error = Math.hypot(sizeErr, dxErr, dyErr, rollErr, yawErr);

  // Order matters: fix distance first, then position, then the head itself.
  if (sizeErr < -k) return { cue: 'closer', error };
  if (sizeErr > k) return { cue: 'backUp', error };
  if (dxErr < -k) return { cue: 'moveRight', error };
  if (dxErr > k) return { cue: 'moveLeft', error };
  // Face too high in the frame: raising the phone moves it down.
  if (dyErr < -k) return { cue: 'raisePhone', error };
  if (dyErr > k) return { cue: 'lowerPhone', error };
  if (rollErr > k) return { cue: 'straighten', error };
  if (yawErr > k) return { cue: 'lookAtLens', error };
  return { cue: 'aligned', error };
}

// Exposure-based light check. The camera's auto-exposure tells us how hard it
// is working: a long shutter and a high ISO mean a dim scene. Returns null when
// the phone doesn't report these values.
export const LIGHT_TUNING = {
  // ISO x seconds. Bright window light ~0.5, normal room ~10, dim room 40+.
  darkLightIndex: 40,
  // Or ISO pinned near its maximum.
  isoNearMax: 0.9,
} as const;

export function isTooDark(reading: {
  iso: number;
  exposureDuration: number;
  maxISO: number;
}): boolean | null {
  const { iso, exposureDuration, maxISO } = reading;
  if (!(iso > 0) || !(exposureDuration > 0)) return null;
  if (iso * exposureDuration > LIGHT_TUNING.darkLightIndex) return true;
  if (maxISO > 0 && iso >= maxISO * LIGHT_TUNING.isoNearMax && exposureDuration >= 1 / 30)
    return true;
  return false;
}
