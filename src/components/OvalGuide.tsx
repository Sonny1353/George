// The oval head guide and faint shoulder line drawn over the camera preview.
// White while coaching, green once the face is lined up (approved mockup 2).
import { StyleSheet } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';

import type { Oval } from '../camera/coaching';
import { colors } from '../theme';

export function OvalGuide({
  width,
  height,
  oval,
  aligned,
}: {
  width: number;
  height: number;
  oval: Oval;
  aligned: boolean;
}) {
  const { cx, cy, rx, ry } = oval;
  // Dim everything outside the oval: full-screen rect with the oval cut out.
  const cutout =
    `M0 0H${width}V${height}H0Z ` +
    `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;

  // Shoulders: a gentle arc from below the chin out to each side.
  const neckY = cy + ry + ry * 0.12;
  const shoulderY = neckY + ry * 0.45;
  const left = width * 0.12;
  const right = width * 0.88;
  const shoulders =
    `M${cx - rx * 0.45} ${neckY} C${cx - rx * 1.1} ${neckY + ry * 0.05}, ` +
    `${left + rx * 0.2} ${shoulderY - ry * 0.2}, ${left} ${shoulderY + ry * 0.25} ` +
    `M${cx + rx * 0.45} ${neckY} C${cx + rx * 1.1} ${neckY + ry * 0.05}, ` +
    `${right - rx * 0.2} ${shoulderY - ry * 0.2}, ${right} ${shoulderY + ry * 0.25}`;

  const stroke = aligned ? colors.success : colors.white;

  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path d={cutout} fill="rgba(0,0,0,0.32)" fillRule="evenodd" />
      {aligned && (
        <Ellipse cx={cx} cy={cy} rx={rx + 3} ry={ry + 3} stroke={colors.success} strokeOpacity={0.35} strokeWidth={10} fill="none" />
      )}
      <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke={stroke} strokeWidth={4} fill="none" />
      <Path
        d={shoulders}
        stroke={colors.white}
        strokeOpacity={0.55}
        strokeWidth={3}
        strokeDasharray="10 8"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}
