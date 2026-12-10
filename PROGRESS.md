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

## Next

1. **James:** Phase 0 device step (see "What James needs to do" below).
2. Milestone 1a: camera screen with oval guide, face detection, George's coaching and auto-capture.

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

## Status 2026-12-09

- Expo account owned by James personally (account `sonny1353s-team`); project `@sonny1353s-team/george-portraits` linked (projectId in `app.json`).
- First Android **preview** APK built on EAS (free queue took about an hour): build b612baed-fbb6-499c-9b68-5b9cf9d2ff18. Waiting on James to install it on his Android phone.
- Still to do for Phase 0: iPhone (needs Apple Developer membership), and an Android development build when we start Phase 1a.

## Open questions

- **2013 logo raster** (`assets/brand/George_logo_2013.png`) is not in the repo yet. Needed to redraw the bow-tie "G" as SVG for icon and splash. Original Illustrator exports from James would be even better. Until then, the app uses Expo's default icon and splash.
- **Legal entity**: accounts are in James's own name for now; move to the company later.
- **Final bundle ID**: placeholder `com.georgeportraits.app`; confirm before first store upload.
- **Headline serif font**: needs choosing (should be close to the logo); currently the system serif.
- **iPad**: set to iPhone only for v1. Say if you want iPad support.
