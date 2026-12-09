# George — Build Brief

> "Have George take a better photo of you."

This is the brief for building **George**, an iPhone and Android app that turns a selfie into a professional business portrait for LinkedIn. James is the product owner and directs every decision. You (Claude Code) do the building. Read this whole file at the start of every session.

George is a **separate venture from Pellizzi & Co.** Don't use Pellizzi branding, accounts or entity details anywhere in the app, store listings or code.

---

## 1. Background

James first launched George on the iOS App Store in April 2013, as a $0.99 app from a Milwaukee-based LLC. Users took a waist-up selfie against a plain background, cut out their silhouette by hand, and placed it on a professional background. This rebuild keeps the concept and uses modern on-device AI to do the hard parts automatically.

**The problem it solves:** many LinkedIn photos are cropped from bar or party shots, while a pro headshot costs real money and needs an appointment.

---

## 2. The user flow (v1 scope)

1. **Welcome.** George introduces himself in one or two short lines. No account is needed.
2. **Capture, with George coaching.** The front camera opens with an oval guide for the head and a faint shoulder line beneath it.
   - Live face detection compares the face to the oval and coaches the user. George speaks (text-to-speech) and shows captions. Coaching cues:
     - "Come a little closer" / "Back up a touch" (face size vs. oval)
     - "Move a bit to your left" / "...right" / "Raise the phone slightly" (centering)
     - "Straighten your head" (head roll), "Look right at the lens" (head yaw)
     - "Let's find better light. Try facing a window." (face too dark, or strongly backlit)
     - "Perfect. Hold still..." then a 3-2-1 auto-capture once the face has been aligned for about 1 second
   - The oval turns from white to green when aligned. Add a light haptic tap on capture.
   - Include a mute toggle for George's voice, with captions always on, and a manual shutter as a fallback.
   - Let the user retake, or take 3 shots and pick the best.
3. **Light.** Automatic, subtle lighting correction: face-weighted exposure, white balance, lifted shadows, gentle contrast. One "George's touch" slider controls the strength. **Never change facial features, skin shape or identity.** This is a lighting fix, not a beauty filter.
4. **Background removal.** On-device person segmentation, with careful edges around hair and shoulders (feathering plus matte refinement).
5. **Pick a background.** A Zoom-style picker with about 12 bundled professional backgrounds: soft-blur office, bookshelf, brick, city window, and studio gradients in grey, navy and warm neutral. Match the subject's color temperature and add a slight blur to the background for depth so the composite looks real.
6. **Pick attire (Phase 2, see section 5).** Neck-to-waist business attire.
7. **Crop and recommendation.** Generate 3 crops (tight headshot, standard, head-and-shoulders) and mark one as **"George recommends."** For LinkedIn, the default is a square crop where the head takes up about 55–65% of the frame height, with eyes about one-third down from the top. Preview the crops inside a LinkedIn-style circle mock-up.
8. **Save or share.**
   - Save to Photos as a square image, 1080×1080 minimum (LinkedIn's minimum is 400×400).
   - Share sheet.
   - **"Put it on LinkedIn":** save to Photos, open the LinkedIn app, and show a short three-step overlay ("Tap your photo → Edit → Choose from library"). LinkedIn's profile-editing API is restricted to approved partners, and self-serve apps can only *read* the profile photo, so v1 doesn't upload directly. Don't build LinkedIn OAuth for v1.

---

## 3. Tech stack (defaults: change only with James's OK)

- **Expo (React Native) + TypeScript.** One codebase for iOS and Android. Use Expo **development builds**, not Expo Go, because native modules are needed.
- **EAS Build / EAS Submit** for cloud builds and store submission, so no Mac is required for iOS builds.
- **Camera and face detection:** `react-native-vision-camera` with a face-detection frame processor plugin (ML Kit on both platforms) for live coaching.
- **Segmentation:** a small custom Expo native module:
  - iOS: Vision `VNGeneratePersonSegmentationRequest` (quality level `.accurate` for the final image)
  - Android: ML Kit Subject Segmentation (fall back to Selfie Segmentation if needed)
- **Image processing and compositing:** `@shopify/react-native-skia`, for lighting adjustments, mask feathering, compositing and crops.
- **Voice:** `expo-speech`. Write George's lines in one strings file so they're easy to edit and translate later.
- **Haptics:** `expo-haptics`. **Saving:** `expo-media-library`. **Sharing:** `expo-sharing`.
- **Payments (when decided):** RevenueCat.
- **Phase 2 backend:** one small serverless function (e.g., Cloudflare Workers or Vercel) that holds the AI API key. **No API keys inside the app, ever.**

Everything in Phase 1 runs **on the device**. No photos leave the phone, which is a privacy selling point and keeps running costs at $0.

---

## 4. Brand and voice

- **Logo:** the 2013 George wordmark. It's a heavy, formal serif "George" in which a **bow tie forms the crossbar of the G**. The tagline is "Business Portraits. Done Fast." A raster copy is in `assets/brand/George_logo_2013.png`. Rebuild it as a clean vector (SVG) for the app icon and splash screen. The original Illustrator files need re-exporting by James.
- **App icon:** the bow-tie "G" alone, black on white (also try white on deep navy).
- **Palette (default):** black, white, deep navy `#14213D`, warm off-white `#F7F4EE`, and one accent for "aligned"/success, a muted green.
- **Type:** a formal serif for headlines, close to the logo, and a clean sans-serif for UI.
- **George's personality:** a polite, slightly old-school portrait photographer or valet. He's warm, brief and confident, with light wit and never corny. Examples:
  - "Good afternoon. Let's get you looking sharp."
  - "Chin down just a hair. There it is."
  - "Splendid. Now, shall we find you a better office?"
  - "A fine choice. I'd go with this crop."
- George is a voice and a personality. Don't show a cartoon face of him on screen.

---

## 5. Phases and milestones

Commit to git at the end of each milestone. Show James a build on a real phone before moving on.

**Phase 0: Setup**
- Git repo, Expo app with TypeScript, EAS configured, dev build running on James's iPhone and an Android phone.
- Placeholder bundle ID `com.georgeportraits.app`. Confirm the final ID with James before the first store upload.

**Phase 1: Core portrait (MVP)**
- 1a. Camera screen with the oval guide, live face detection and George's spoken and captioned coaching, plus auto-capture.
- 1b. Lighting correction plus the "George's touch" slider.
- 1c. Background removal plus the background picker (12 bundled backgrounds).
- 1d. Crop variants, the "George recommends" pick and the LinkedIn circle preview.
- 1e. Save, share and the "Put it on LinkedIn" helper flow.
- 1f. Onboarding, the permissions copy (camera, photos), empty and error states, and an About screen with the privacy policy link.

**Phase 2: Attire (the "wow" feature)**
- This needs a generative AI image-editing model. On-device compositing can't make clothing look real.
- Flow: build a mask from the neck down to the waist (segmentation plus face landmarks), send only that masked image to the backend, and generate the chosen outfit. Then **re-composite the user's original face and head pixels on top**, so their face is never altered by AI.
- Starting catalog, labeled by garment rather than gender: navy suit with white shirt, charcoal suit with light blue shirt, black blazer with open collar, blazer over a blouse or shell, crew-neck sweater over a collared shirt. Each has a tie on/off toggle where it applies.
- Each generation costs money per image, so attire is tied to the pricing model. Get James's sign-off before choosing an AI provider or spending anything.
- Users must explicitly agree before their photo is uploaded. The server deletes images right after processing.

**Phase 3: Store launch**
- App icon, splash screen, store screenshots and listing copy, a privacy policy page, App Store privacy labels and the Google Play Data Safety form.
- TestFlight (iOS) and internal or closed testing (Android), then submission.

---

## 6. Decisions waiting on James (use the default until told otherwise)

| Decision | Default |
|---|---|
| Pricing | Free to take and preview. A one-time unlock (about $4.99) for full-resolution, unwatermarked exports. Attire sold as credits once Phase 2 ships. |
| Legal entity for store accounts | Unknown. James is setting up a separate entity. Don't create accounts. |
| Store name | "George: Business Portraits" ("George" alone is likely taken). |
| Attire AI provider | Not chosen. Present 2–3 options with cost per image before building. |

---

## 7. Ground rules for building

- **Ask James before you:** spend money, create or sign into any account, submit to a store, or change the scope above.
- Keep a running `PROGRESS.md`: what's done, what's next, open questions.
- Test on real devices. The camera, face detection and segmentation don't run meaningfully in simulators.
- Prioritize the quality of the final portrait over feature count. One great result beats five mediocre options.
- Privacy: process on-device by default, collect no analytics in v1 without asking James, and require no account.
