// In-memory state for one portrait session: the shots taken so far and the
// mute setting. Nothing is written anywhere except the camera's own temporary
// files on this phone.
import { useSyncExternalStore } from 'react';

export const MAX_SHOTS = 3;

export type Shot = {
  uri: string;
  width: number;
  height: number;
  // How far the face was from the guide when the shot fired (lower is better).
  alignmentError: number;
};

type State = { shots: Shot[]; selected: number; muted: boolean };

let state: State = { shots: [], selected: 0, muted: false };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSession(): State {
  return useSyncExternalStore(subscribe, () => state);
}

export const session = {
  get: () => state,
  addShot(shot: Shot) {
    const shots = [...state.shots, shot].slice(-MAX_SHOTS);
    set({ shots, selected: bestShotIndex(shots) });
  },
  select(index: number) {
    set({ selected: index });
  },
  clearShots() {
    set({ shots: [], selected: 0 });
  },
  setMuted(muted: boolean) {
    set({ muted });
  },
};

export function bestShotIndex(shots: Shot[]): number {
  let best = 0;
  shots.forEach((s, i) => {
    if (s.alignmentError < shots[best].alignmentError) best = i;
  });
  return best;
}
