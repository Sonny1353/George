// Run with `npm test`. Checks George picks the right cue for typical faces.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { assess, isTooDark, ovalFor, TUNING, type FaceReading } from './coaching.ts';

const W = 390;
const H = 844;
const oval = ovalFor(W, H);
const ovalH = oval.ry * 2;

// A face that sits exactly where George wants it.
function face(over: Partial<{ dx: number; dy: number; scale: number; roll: number; yaw: number }> = {}): FaceReading {
  const { dx = 0, dy = 0, scale = 1, roll = 0, yaw = 0 } = over;
  const h = ovalH * TUNING.targetFaceHeightOfOval * scale;
  const w = h * 0.8;
  const cx = oval.cx + dx;
  const cy = oval.cy + TUNING.faceCenterYOffsetOfOval * ovalH + dy;
  return { bounds: { x: cx - w / 2, y: cy - h / 2, width: w, height: h }, rollAngle: roll, yawAngle: yaw };
}

const cue = (faces: FaceReading[], tooDark = false, lenient = false) =>
  assess(faces, oval, { tooDark, lenient }).cue;

test('aligned face', () => assert.equal(cue([face()]), 'aligned'));
test('no face', () => assert.equal(cue([]), 'noFace'));
test('too small -> closer', () => assert.equal(cue([face({ scale: 0.6 })]), 'closer'));
test('too big -> back up', () => assert.equal(cue([face({ scale: 1.4 })]), 'backUp'));
test('face drawn left -> move right (mirrored preview)', () =>
  assert.equal(cue([face({ dx: -oval.rx * 0.6 })]), 'moveRight'));
test('face drawn right -> move left', () => assert.equal(cue([face({ dx: oval.rx * 0.6 })]), 'moveLeft'));
test('face too high -> raise phone', () => assert.equal(cue([face({ dy: -ovalH * 0.25 })]), 'raisePhone'));
test('face too low -> lower phone', () => assert.equal(cue([face({ dy: ovalH * 0.25 })]), 'lowerPhone'));
test('tilted head', () => assert.equal(cue([face({ roll: 15 })]), 'straighten'));
test('turned head', () => assert.equal(cue([face({ yaw: -20 })]), 'lookAtLens'));
test('dark beats everything but faces', () => assert.equal(cue([face()], true), 'betterLight'));
test('second large face', () => assert.equal(cue([face(), face({ dx: 120, scale: 0.9 })]), 'tooMany'));
test('small background face ignored', () => assert.equal(cue([face(), face({ dx: 120, scale: 0.3 })]), 'aligned'));
test('lenient keeps a slight wobble aligned', () => {
  const wobble = face({ roll: TUNING.maxRoll * 1.2 });
  assert.equal(cue([wobble]), 'straighten');
  assert.equal(cue([wobble], false, true), 'aligned');
});
test('light check', () => {
  assert.equal(isTooDark({ iso: 100, exposureDuration: 1 / 120, maxISO: 3200 }), false);
  assert.equal(isTooDark({ iso: 3000, exposureDuration: 1 / 15, maxISO: 3200 }), true);
  assert.equal(isTooDark({ iso: 0, exposureDuration: 0, maxISO: 0 }), null);
});
