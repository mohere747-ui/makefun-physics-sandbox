// Deterministic screenshot scenes: each ?shot= name sets up a real world and runs its physics.
import { newWorld, startRun, stepWorld } from './world.js';

export const SHOTS = {
  build: { ticks: 0, label: '1  BUILD MODE - PLACE YOUR PARTS' },
  collapse: { ticks: 78, label: '2  COLLAPSE - THE WRECKING BALL HITS' },
  launch: { ticks: 52, label: '3  FULL SEND - RIG IN FLIGHT' },
  result: { ticks: 168, label: '4  RESULT - TOWER TOPPLED, SCORE LOCKED' },
};

export function stageShot(name) {
  const key = SHOTS[name] ? name : 'build';
  const s = newWorld(key, 20261129);
  if (key !== 'build') {
    startRun(s);
    stepWorld(s, SHOTS[key].ticks);
  }
  return s;
}
