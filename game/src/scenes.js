import { newWorld, placePart, startRun, stepWorld } from './engine.js';

const { Body } = window.Matter;

export const SHOTS = {
  build: { label: 'BUILD PHASE', ticks: 0, mode: 'build' },
  collapse: { label: 'IMPACT!', ticks: 70, mode: 'collapse' },
  launch: { label: 'LAUNCH!', ticks: 50, mode: 'launch' },
  result: { label: 'RESULT: TOWER DESTROYED', ticks: 160, mode: 'result' }
};

// A tidy, readable tower rising from the platform.
function buildTower(state) {
  const put = (type, x, y, a = 0) => placePart(state, type, x, y, a);

  put('stoneBlock', 262, 612);
  put('stoneBlock', 398, 612);
  put('wheel', 214, 604);
  put('wheel', 446, 604);

  put('woodBeam', 330, 574);
  put('stoneBlock', 290, 536);
  put('stoneBlock', 370, 536);
  put('steelGirder', 330, 500);

  put('stoneBlock', 305, 464);
  put('stoneBlock', 358, 464);
  put('woodBeam', 330, 426);

  put('springPlate', 330, 409);
  put('liftBalloon', 330, 371);
}

// A small wheeled rig already arcing toward the target marker.
function buildRig(state) {
  const put = (type, x, y, a = 0) => placePart(state, type, x, y, a);

  put('steelGirder', 300, 320, -0.28);
  put('wheel', 252, 356, -0.28);
  put('wheel', 348, 340, -0.28);
  put('springPlate', 300, 292, -0.28);
  put('bomb', 356, 300, -0.28);
  put('liftBalloon', 268, 262, -0.28);
}

export function stageShot(name) {
  const key = SHOTS[name] ? name : 'build';
  const shot = SHOTS[key];
  const state = newWorld(shot.mode, 20261129);

  if (key === 'launch') buildRig(state);
  else buildTower(state);

  if (key !== 'build') {
    startRun(state);
    if (key === 'launch') {
      for (const b of state.parts) Body.setVelocity(b, { x: 9, y: -10 });
    }
    stepWorld(state, shot.ticks);
  }
  return state;
}
