// Turns a stream of per-frame face readings into calm, human coaching:
// a caption, George's voice, the oval colour, and the 3-2-1 auto-capture.
//
// Face detection fires many times a second and jitters, so a cue has to hold
// steady for a moment before George says it, and he doesn't talk over himself.
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';

import { george } from '../strings/george';
import { assess, type Cue, type FaceReading, type Oval } from './coaching';

export const COACH_TIMING = {
  cueSettleMs: 600, // a cue must hold this long before it's shown
  noFaceSettleMs: 1200,
  alignedHoldMs: 1000, // aligned this long -> start the countdown
  countdownStepMs: 800, // 3, 2, 1
  countdownGraceMs: 400, // misaligned this long during countdown -> cancel
  minGapBetweenLinesMs: 2200,
  repeatSameLineMs: 7000,
} as const;

type CaptionKey = keyof typeof george.coaching;

export type CoachState = {
  caption: string;
  aligned: boolean;
  countdown: number | null; // 3, 2, 1 while counting down
};

const VOICE: Speech.SpeechOptions = { language: 'en-GB', rate: 0.95, pitch: 0.95 };

export function useCoach(opts: {
  muted: boolean;
  autoCapture: boolean;
  onCapture: (alignmentError: number) => void;
}) {
  const [view, setView] = useState<CoachState>({
    caption: george.coaching.noFace,
    aligned: false,
    countdown: null,
  });

  const optsRef = useRef(opts);
  optsRef.current = opts;

  const r = useRef({
    phase: 'coaching' as 'coaching' | 'countdown' | 'busy',
    candidate: null as Cue | null,
    candidateSince: 0,
    shownKey: 'noFace' as CaptionKey,
    spokenKey: null as CaptionKey | null,
    lastSpokeAt: 0,
    lostSince: null as number | null,
    lastError: Infinity,
    timer: null as ReturnType<typeof setInterval> | ReturnType<typeof setTimeout> | null,
  }).current;

  const speak = useCallback(
    (key: CaptionKey, now: number, interrupt = false) => {
      r.spokenKey = key;
      r.lastSpokeAt = now;
      if (optsRef.current.muted) return;
      if (interrupt) Speech.stop();
      Speech.speak(george.coaching[key], VOICE);
    },
    [r],
  );

  const show = useCallback(
    (key: CaptionKey, aligned: boolean, countdown: number | null = null) => {
      r.shownKey = key;
      setView((v) =>
        v.caption === george.coaching[key] && v.aligned === aligned && v.countdown === countdown
          ? v
          : { caption: george.coaching[key], aligned, countdown },
      );
    },
    [r],
  );

  const clearTimer = useCallback(() => {
    if (r.timer != null) {
      clearInterval(r.timer as ReturnType<typeof setInterval>);
      clearTimeout(r.timer as ReturnType<typeof setTimeout>);
      r.timer = null;
    }
  }, [r]);

  const cancelCountdown = useCallback(() => {
    clearTimer();
    r.phase = 'coaching';
    r.candidate = null;
    r.lostSince = null;
  }, [clearTimer, r]);

  const startCountdown = useCallback(
    (now: number) => {
      r.phase = 'countdown';
      r.lostSince = null;
      let count = 3;
      show('hold', true, count);
      speak('hold', now, true);
      Haptics.selectionAsync().catch(() => {});
      r.timer = setInterval(() => {
        count -= 1;
        if (count > 0) {
          show('hold', true, count);
          Haptics.selectionAsync().catch(() => {});
          return;
        }
        clearTimer();
        r.phase = 'busy';
        show('hold', true, null);
        optsRef.current.onCapture(r.lastError);
      }, COACH_TIMING.countdownStepMs);
    },
    [clearTimer, r, show, speak],
  );

  /** Feed one detection result. Call on every face callback. */
  const feed = useCallback(
    (faces: FaceReading[], oval: Oval, tooDark: boolean) => {
      const now = Date.now();
      if (r.phase === 'busy') return;

      if (r.phase === 'countdown') {
        const a = assess(faces, oval, { tooDark, lenient: true });
        if (a.cue === 'aligned') {
          r.lostSince = null;
          r.lastError = Math.min(r.lastError, a.error);
          return;
        }
        r.lostSince ??= now;
        if (now - r.lostSince < COACH_TIMING.countdownGraceMs) return;
        cancelCountdown();
        Speech.stop();
        setView((v) => ({ ...v, countdown: null, aligned: false }));
        // fall through to normal coaching with this frame
      }

      const a = assess(faces, oval, { tooDark });
      if (a.cue !== r.candidate) {
        r.candidate = a.cue;
        r.candidateSince = now;
      }
      const held = now - r.candidateSince;

      if (a.cue === 'aligned') {
        r.lastError = a.error;
        if (optsRef.current.autoCapture) {
          if (held >= COACH_TIMING.alignedHoldMs) startCountdown(now);
          else setView((v) => (v.aligned ? v : { ...v, aligned: true }));
          return;
        }
        if (held >= COACH_TIMING.cueSettleMs) show('manualReady', true);
      } else {
        r.lastError = a.error;
        const settle = a.cue === 'noFace' ? COACH_TIMING.noFaceSettleMs : COACH_TIMING.cueSettleMs;
        if (held >= settle) show(a.cue, false);
        else if (held >= 200) setView((v) => (v.aligned ? { ...v, aligned: false } : v));
      }

      // Speak the shown line when it's new and George has had a breath, or
      // repeat it now and then if the person seems stuck.
      const gap = now - r.lastSpokeAt;
      const isNew = r.spokenKey !== r.shownKey;
      if (
        (isNew && gap >= COACH_TIMING.minGapBetweenLinesMs) ||
        (!isNew && r.shownKey !== 'manualReady' && gap >= COACH_TIMING.repeatSameLineMs)
      ) {
        speak(r.shownKey, now);
      }
    },
    [cancelCountdown, r, show, speak, startCountdown],
  );

  /** Say a one-off line (e.g. after a shot), then resume coaching. */
  const interlude = useCallback(
    (key: CaptionKey, pauseMs: number, then?: () => void) => {
      clearTimer();
      r.phase = 'busy';
      show(key, false);
      speak(key, Date.now(), true);
      r.timer = setTimeout(() => {
        r.timer = null;
        r.phase = 'coaching';
        r.candidate = null;
        r.lastError = Infinity;
        then?.();
      }, pauseMs);
    },
    [clearTimer, r, show, speak],
  );

  /** Manual shutter: stop any countdown and let the caller capture. */
  const takeOver = useCallback(() => {
    clearTimer();
    r.phase = 'busy';
    setView((v) => ({ ...v, countdown: null }));
    return r.lastError;
  }, [clearTimer, r]);

  const resume = useCallback(() => {
    clearTimer();
    r.phase = 'coaching';
    r.candidate = null;
  }, [clearTimer, r]);

  // Muting stops George mid-sentence; unmuting lets him speak the current line.
  useEffect(() => {
    if (opts.muted) Speech.stop();
    else r.spokenKey = null;
  }, [opts.muted, r]);

  // Switching to manual mode cancels a running countdown.
  useEffect(() => {
    if (!opts.autoCapture && r.phase === 'countdown') {
      cancelCountdown();
      setView((v) => ({ ...v, countdown: null }));
    }
  }, [opts.autoCapture, cancelCountdown, r]);

  useEffect(
    () => () => {
      clearTimer();
      Speech.stop();
    },
    [clearTimer],
  );

  return { view, feed, interlude, takeOver, resume };
}
