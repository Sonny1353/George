// Small line icons for the camera controls, drawn in SVG so we don't need an
// icon font.
import Svg, { Path } from 'react-native-svg';

type P = { size?: number; color?: string };

export function CloseIcon({ size = 22, color = '#fff' }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5 5L19 19M19 5L5 19" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

export function SpeakerIcon({ size = 24, color = '#fff', muted = false }: P & { muted?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3 9.5h4l5-4v13l-5-4H3z" fill={color} />
      {muted ? (
        <Path d="M16 9l5 6M21 9l-5 6" stroke={color} strokeWidth={2} strokeLinecap="round" />
      ) : (
        <Path
          d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
      )}
    </Svg>
  );
}
