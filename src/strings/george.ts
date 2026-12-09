// Everything George says lives here, so the lines are easy to edit and
// translate later (brief section 3, "Voice"). Keep him warm, brief and
// confident, with light wit and never corny.
export const george = {
  welcome: {
    greeting: 'Good afternoon. Let’s get you looking sharp.',
    tagline: 'Business Portraits. Done Fast.',
    start: 'Begin',
    privacy: 'Photos never leave your phone · No account',
  },
  camera: {
    name: 'George',
    permissionTitle: 'May I borrow your camera?',
    permissionBody:
      'I need the front camera to take your portrait. Your photos stay on this phone.',
    permissionAllow: 'Allow camera',
    permissionSettings: 'Open Settings',
    permissionBack: 'Not now',
    noCamera: 'I can’t find a front camera on this phone.',
    cameraError: 'The camera had a hiccup. Let’s try that again.',
    shotOf: (n: number, total: number) => `Shot ${n} of ${total}`,
    modeAuto: 'Auto',
    modeManual: 'Manual',
    a11yShutter: 'Take photo',
    a11yMute: 'Mute George',
    a11yUnmute: 'Unmute George',
    a11yClose: 'Close camera',
    a11yReview: 'Review your shots',
  },
  coaching: {
    noFace: 'Let’s see your face. Hold the phone at eye level.',
    tooMany: 'Just you in the frame, if you would.',
    closer: 'Come a little closer.',
    backUp: 'Back up a touch.',
    moveLeft: 'Move a bit to your left.',
    moveRight: 'Move a bit to your right.',
    raisePhone: 'Raise the phone slightly.',
    lowerPhone: 'Lower the phone slightly.',
    straighten: 'Straighten your head.',
    lookAtLens: 'Look right at the lens.',
    betterLight: 'Let’s find better light. Try facing a window.',
    hold: 'Perfect. Hold still...',
    chinDown: 'Chin down just a hair. There it is.',
    manualReady: 'Looking good. Tap when you’re ready.',
    gotIt: 'Lovely. One more, just in case.',
    lastOne: 'Splendid. Let’s have a look.',
  },
  review: {
    title: 'Pick your best',
    georgesPick: 'George’s pick',
    usePhoto: 'Use this photo',
    takeAnother: 'Take another',
    retake: 'Start over',
    empty: 'No shots yet. Shall we take one?',
    backToCamera: 'Back to the camera',
  },
  light: {
    comingSoon: 'Lighting touch-ups arrive in the next update.',
    back: 'Back',
  },
  background: {
    prompt: 'Splendid. Now, shall we find you a better office?',
  },
  crop: {
    recommend: 'A fine choice. I’d go with this crop.',
  },
} as const;
