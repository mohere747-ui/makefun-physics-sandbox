import { W, H, GROUND, PLATFORM, DT, PX_PER_METER, PARTS, makeRng } from './config.js';

const { Engine, World, Bodies, Body, Constraint, Composite } = window.Matter;

function refreshStats(state) {
  let top = GROUND;
  let integrity = 100;
  for (const b of state.parts) {
    const m = b.gamePart;
    const half = m.shape === 'circle' ? m.size.r : m.size.h / 2;
    top = Math.min(top, b.position.y - half);

    const tilt = Math.abs(b.angle - m.initialAngle);
    const drift = Math.hypot(b.position.x - m.initialX, b.position.y - m.initialY);
    integrity -= Math.min(20, tilt * 20 + drift * 0.10);
  }
  state.stats.height = Math.max(0, Math.round((GROUND - top) / PX_PER_METER * 10) / 10);
  state.stats.integrity = Math.max(0, Math.min(100, Math.round(integrity)));
  state.stats.impact = Math.round(state.peakImpact * 1.6);
  state.stats.parts = state.parts.length;
}

export function newWorld(mode, seed) {
  const engine = Engine.create({ enableSleeping: false });
  engine.gravity.y = 1;
  const world = engine.world;

  const ground = Bodies.rectangle(W / 2, GROUND + 95, W + 400, 60,
    { isStatic: true, friction: 0.95, label: 'ground' });
  const platform = Bodies.rectangle(PLATFORM.x, PLATFORM.y, PLATFORM.w, PLATFORM.h,
    { isStatic: true, friction: 0.95, label: 'platform' });
  const wallL = Bodies.rectangle(-30, H / 2, 60, H * 3, { isStatic: true });
  const wallR = Bodies.rectangle(W + 30, H / 2, 60, H * 3, { isStatic: true });
  Composite.add(world, [ground, platform, wallL, wallR]);

  return {
    engine, world, mode, seed,
    rng: makeRng(seed >>> 0),
    parts: [], running: false,
    ball: null, cable: null, anchor: null,
    target: mode === 'launch' ? { x: 1040, y: 300 } : null,
    peakImpact: 0,
    stats: { height: 0, integrity: 100, impact: 0, parts: 0 },
    ghost: null, buildAngle: 0
  };
}

export function placePart(state, type, x, y, angle = 0) {
  const def = PARTS[type];
  if (!def) return null;
  const opts = {
    density: def.density, friction: 0.6, frictionStatic: 0.9,
    restitution: 0.08, label: type
  };
  const body = def.shape === 'circle'
    ? Bodies.circle(x, y, def.size.r, opts)
    : Bodies.rectangle(x, y, def.size.w, def.size.h, opts);
  Body.setAngle(body, angle);
  body.gamePart = {
    type, label: def.label, shape: def.shape, size: def.size,
    fill: def.fill, edge: def.edge, detail: def.detail,
    initialX: x, initialY: y, initialAngle: angle
  };
  Composite.add(state.world, body);
  state.parts.push(body);
  refreshStats(state);
  return body;
}

export function makeWreckingBall(state) {
  const anchor = { x: 770, y: 96 };
  const length = 500;
  const startAngle = 1.15;
  const bx = anchor.x + Math.sin(startAngle) * length;
  const by = anchor.y + Math.cos(startAngle) * length;
  const ball = Bodies.circle(bx, by, 34,
    { density: 0.09, friction: 0.4, restitution: 0.35, label: 'wreckingBall' });
  ball.gamePart = {
    type: 'wreckingBall', label: 'WRECKING BALL', shape: 'circle',
    size: { r: 34 }, fill: '#8b95a6', edge: '#eef4ff', detail: 'wreckingBall',
    initialX: bx, initialY: by, initialAngle: 0
  };
  const cable = Constraint.create({
    pointA: anchor, bodyB: ball, length, stiffness: 1, damping: 0.01,
    render: { visible: false }
  });
  World.add(state.world, [ball, cable]);
  state.ball = ball;
  state.cable = cable;
  state.anchor = anchor;
  return ball;
}

export function startRun(state) {
  state.running = true;
  state.ghost = null;
  if (state.mode === 'collapse' || state.mode === 'result') makeWreckingBall(state);
}

export function stepWorld(state, ticks) {
  const n = Math.max(0, Math.floor(ticks));
  for (let i = 0; i < n; i++) {
    Engine.update(state.engine, DT);
    for (const b of state.parts) {
      const speed = Math.hypot(b.velocity.x, b.velocity.y);
      if (speed > state.peakImpact) state.peakImpact = speed;
    }
  }
  refreshStats(state);
}
