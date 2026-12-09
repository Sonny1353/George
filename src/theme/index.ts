// George brand palette and type (brief section 4). Change here, not inline.
export const colors = {
  black: '#000000',
  white: '#FFFFFF',
  navy: '#14213D',
  offWhite: '#F7F4EE',
  // Accent for "aligned" / success. Muted green; tune once we see it on device.
  success: '#5E8C61',
  textMuted: '#5A5A5A',
} as const;

export const fonts = {
  // Placeholder until we pick and bundle a formal serif close to the logo.
  serif: 'serif',
  sans: undefined as string | undefined, // system UI font
} as const;
