# George — Progress

Read `docs/BUILD_BRIEF.md` at the start of every session.

## Done

### Phase 0: Setup (code side, 2026-12-09)
- Expo SDK 58 app with TypeScript (blank template), React Native 0.88.
- `expo-dev-client` added: we use development builds, not Expo Go.
- `app.json`: name "George", placeholder bundle ID / package `com.georgeportraits.app`, portrait only, iPhone only (no iPad layout), off-white splash.
- `eas.json`: `development` (dev client, internal distribution, Android APK), `preview` (internal), `production` (auto-increment build numbers), empty `submit.production`.
- Brand palette in `src/theme`, all of George's lines in `src/strings/george.ts`.
- Placeholder home screen showing the wordmark, tagline and greeting.
- Type-check passes (`npx tsc --noEmit`).

### Milestone 1a: Camera and coaching (code side, 2026-12-09, awaiting on-phone test)
- Navigation moved to Expo Router (`src/app/`): Welcome (simple) → Camera → Review → Light (placeholder for 1b).
- Camera: `react-native-vision-camera` 5.2.5 (Nitro) + `react-native-vision-camera-face-detector` 2.1.0 (ML Kit on both platforms). Front camera, oval guide with dimmed surround and dashed shoulder line; oval turns green when aligned.
- Coaching logic is pure TypeScript in `src/camera/coaching.ts` (all thresholds in `TUNING`), with tests (`npm test`). Cues: no face, someone else in frame, closer/back up, move left/right, raise/lower phone, straighten head, look at the lens, better light.
- `src/camera/useCoach.ts` smooths the jitter: a cue must hold ~0.6 s before it's shown, George waits ~2 s between lines and repeats a stuck cue every ~7 s. Aligned for 1 s → "Perfect. Hold still..." and a 3-2-1 countdown (cancels if the face drifts), then capture with a light haptic.
- Light check reads the camera's auto-exposure (ISO × shutter time); very dim scenes trigger "Let's find better light". Backlighting is not detected yet (needs pixel analysis; revisit in 1b).
- Mute toggle (captions always on), manual shutter, Auto/Manual toggle, up to 3 shots with dots and thumbnail, Review screen with "George's pick" (best-aligned shot), Take another / Start over.
- Camera permission screen in George's voice; Android RECORD_AUDIO blocked (we never record sound).

## Next

1. **James:** try the 1a Android build on a phone and report how the coaching feels.
2. Tune `TUNING` / `COACH_TIMING` from that feedback (especially the oval size and left/right direction).
3. Milestone 1b: lighting correction and the "George's touch" slider.

## What James needs to do to finish Phase 0

Building and installing on real phones needs an Expo account and, for iPhone, an Apple Developer account. Neither has been created (brief section 6: legal entity is still open).

1. Decide which entity owns the Expo account and Apple/Google developer accounts.
2. Create a free Expo account at expo.dev, then on a computer in this repo:
   `npm install`, `npx eas-cli@latest login`, `npx eas-cli@latest init` (links the project; adds `extra.eas.projectId` to `app.json`, commit that).
3. Android: `npx eas-cli@latest build --profile development --platform android`, open the link on the Android phone, install the APK.
4. iPhone: needs a paid Apple Developer membership ($99/yr).
   `npx eas-cli@latest device:create` (register the iPhone), turn on Developer Mode on the phone, then
   `npx eas-cli@latest build --profile development --platform ios` and install from the link.
5. Run `npx expo start`, open the George dev build on each phone and connect. You should see the placeholder George screen.

EAS free tier includes a limited number of cloud builds per month; check current limits before relying on it.

## Open questions

- **2013 logo raster** (`assets/brand/George_logo_2013.png`) is not in the repo yet. Needed to redraw the bow-tie "G" as SVG for icon and splash. Original Illustrator exports from James would be even better. Until then, the app uses Expo's default icon and splash.
- **Legal entity** for Expo, Apple and Google accounts.
- **Final bundle ID**: placeholder `com.georgeportraits.app`; confirm before first store upload.
- **Headline serif font**: needs choosing (should be close to the logo); currently the system serif.
- **iPad**: set to iPhone only for v1. Say if you want iPad support.
- **Selfie mirroring**: the saved photo is whatever the camera returns (often un-mirrored, unlike the preview). Decide after seeing it on device.
- **George's voice** uses the phone's built-in British English voice (`en-GB`); quality varies by phone.
