// Simulation world: Matter engine, hand-built demo scenes, stepping, explosions and metrics.
import { W, H, GROUND, PLATFORM, DT, makeRng } from './config.js';
import { createPart, hinge, tether } from './parts.js';
import { thud, boom, launch } from './audio.js';
const M = window.Matter;
const Engine = M.Engine, Bodies = M.Bodies, Body = M.Body, Composite = M.Composite, Events = M.Events;

export function newWorld(scene, seed) {
  const s = seed === undefined ? 20261129 : seed;
  const engine = Engine.create({ enableSleeping: false });
  engine.gravity.y = 1;
  engine.positionIterations = 8;
  engine.velocityIterations = 8;
  const state = {
    engine: engine, scene: scene || 'free', seed: s, rng: makeRng(s),
    parts: [], links: [], particles: [], time: 0, running: false,
    flash: 0, shake: 0, impact: 0, ball: null, bomb: null, cart: [], rocket: null,
    goal: 'Build a tower. Run the sim. Survive the wrecking ball and reach 14 m.',
  };
  Composite.add(engine.world, [
    Bodies.rectangle(W / 2, GROUND + 60, W + 600, 120, { isStatic: true, label: 'ground', friction: 0.9 }),
    Bodies.rectangle(PLATFORM.x + PLATFORM.w / 2, PLATFORM.y + PLATFORM.h / 2, PLATFORM.w, PLATFORM.h,
      { isStatic: true, label: 'platform', friction: 0.95 }),
  ]);
  Events.on(engine, 'collisionStart', function (ev) { onCollide(state, ev); });
  if (scene === 'collapse' || scene === 'result') { buildTower(state); addWrecker(state); }
  else if (scene === 'launch') { addRamp(state); buildCart(state); }
  return state;
}

function addPart(state, type, x, y, angle, pinned) {
  const b = createPart(type, x, y, angle);
  if (pinned) Body.setStatic(b, true);
  state.parts.push(b);
  Composite.add(state.engine.world, b);
  return b;
}

function addLink(state, c) {
  state.links.push(c);
  Composite.add(state.engine.world, c);
  return c;
}

export function placePart(state, type, x, y, angle) {
  return addPart(state, type, x, y, angle, false);
}

function buildTower(state) {
  const px = PLATFORM.x, top = PLATFORM.y;
  addPart(state, 'stone', px + 100, top - 31, 0, true);
  addPart(state, 'stone', px + 260, top - 31, 0, true);
  let prev = addPart(state, 'wood', px + 180, top - 72, 0, true);
  for (let i = 0; i < 4; i++) {
    const y = top - 108 - i * 62;
    const left = addPart(state, 'wood', px + 108, y, Math.PI / 2, true);
    const right = addPart(state, 'wood', px + 252, y, Math.PI / 2, true);
    const deck = addPart(state, 'steel', px + 180, y - 30, 0, true);
    addLink(state, hinge(prev, left, -60, 0, 0, -31));
    addLink(state, hinge(prev, right, 60, 0, 0, -31));
    addLink(state, hinge(left, deck, 0, -31, -70, 0));
    addLink(state, hinge(right, deck, 0, -31, 70, 0));
    prev = deck;
  }
  const axle = addPart(state, 'wheel', px + 180, top - 330, 0, true);
  addLink(state, hinge(prev, axle, 0, 0, 0, 0));
  addLink(state, tether({ x: px + 180, y: top - 382 }, addPart(state, 'balloon', px + 180, top - 382, 0, true),
    0, 0, 52, 0.04));
  state.bomb = addPart(state, 'bomb', px + 180, top - 424, 0, true);
}

function addWrecker(state) {
  const anchor = { x: PLATFORM.x + 430, y: 128 };
  const ball = Bodies.circle(anchor.x, anchor.y + 300, 42,
    { label: 'wrecker', density: 0.02, restitution: 0.2, friction: 0.4, frictionAir: 0.001 });
  Body.setStatic(ball, true);
  Composite.add(state.engine.world, ball);
  state.ball = ball;
  addLink(state, tether(anchor, ball, 0, 0, 300, 0.95));
}

function addRamp(state) {
  const ramp = Bodies.rectangle(250, 520, 320, 18, { isStatic: true, angle: -0.42, label: 'ramp', friction: 0.04 });
  Composite.add(state.engine.world, ramp);
  const landing = Bodies.rectangle(880, 500, 260, 16, { isStatic: true, label: 'landing', friction: 0.4 });
  Composite.add(state.engine.world, landing);
  const target = Bodies.rectangle(1010, 452, 16, 84, { isStatic: true, label: 'target' });
  Composite.add(state.engine.world, target);
}

function buildCart(state) {
  const chassis = addPart(state, 'steel', 190, 452, -0.42, true);
  const w1 = addPart(state, 'wheel', 140, 488, 0, true);
  const w2 = addPart(state, 'wheel', 245, 440, 0, true);
  addLink(state, hinge(chassis, w1, -50, 18, 0, 0));
  addLink(state, hinge(chassis, w2, 55, 18, 0, 0));
  addPart(state, 'wood', 190, 414, -0.42, true);
  state.rocket = addPart(state, 'balloon', 190, 380, 0, true);
  state.cart = [chassis, w1, w2, state.rocket];
}

export function startRun(state) {
  if (state.running) return;
  state.running = true;
  for (const b of state.parts) Body.setStatic(b, false);
  if (state.ball) {
    Body.setStatic(state.ball, false);
    Body.setVelocity(state.ball, { x: -11, y: -2 });
  }
  if (state.scene === 'launch') {
    for (const b of state.cart) Body.setStatic(b, false);
    if (state.rocket) Body.applyForce(state.rocket, state.rocket.position, { x: 0.22, y: -0.34 });
    launch();
  }
}

function onCollide(state, ev) {
  for (const pair of ev.pairs) {
    const a = pair.bodyA, b = pair.bodyB;
    const rel = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
    if (rel > 2.2) {
      const support = pair.collision && pair.collision.supports && pair.collision.supports[0];
      const p = support || a.position;
      const n = Math.min(8, Math.floor(rel * 1.4));
      for (let i = 0; i < n && state.particles.length < 220; i++) {
        state.particles.push({ x: p.x, y: p.y, vx: (state.rng() - 0.5) * 7, vy: -state.rng() * 5,
          life: 1, size: 1 + state.rng() * 3, kind: 'dust' });
      }
      state.impact = Math.max(state.impact, rel * 40);
      state.shake = Math.min(12, rel);
      if (rel > 4) thud(Math.min(1, rel / 12));
    }
    const victim = [a, b].find(function (body) {
      return body.skyline && body.skyline.type === 'bomb' && !body.skyline.exploded && rel > 3;
    });
    if (victim) explode(state, victim);
  }
}

export function explode(state, body) {
  if (!body.skyline || body.skyline.exploded) return;
  body.skyline.exploded = true;
  const c = body.position;
  for (const b of state.parts) {
    if (b === body || b.isStatic || b.skyline.exploded) continue;
    const dx = b.position.x - c.x, dy = b.position.y - c.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 220) {
      const f = (1 - d / 220) * 0.6 * b.mass;
      Body.applyForce(b, b.position, { x: f * dx / d, y: f * dy / d - f * 0.4 });
    }
  }
  for (let i = 0; i < 44; i++) {
    const ang = state.rng() * Math.PI * 2, sp = 4 + state.rng() * 12;
    state.particles.push({ x: c.x, y: c.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      life: 1, size: 2 + state.rng() * 4, kind: 'spark' });
  }
  state.flash = 1;
  state.shake = 18;
  state.impact += 900;
  boom();
  Composite.remove(state.engine.world, body);
}

export function stepWorld(state, ticks) {
  const n = ticks === undefined ? 1 : ticks;
  for (let i = 0; i < n; i++) {
    for (const b of state.parts) {
      if (!b.isStatic && !b.skyline.exploded && b.skyline.type === 'balloon') {
        Body.applyForce(b, b.position, { x: 0, y: -0.0022 * b.mass });
      }
    }
    Engine.update(state.engine, DT);
    state.time += DT;
    state.flash = Math.max(0, state.flash - 0.05);
    state.shake = Math.max(0, state.shake - 0.4);
    for (const p of state.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life -= 0.02;
    }
    state.particles = state.particles.filter(function (p) { return p.life > 0; });
  }
}

export function metrics(state) {
  let highest = GROUND, alive = 0, displaced = 0;
  for (const b of state.parts) {
    if (b.skyline.exploded) continue;
    alive++;
    if (b.position.y < highest) highest = b.position.y;
    displaced += Math.hypot(b.position.x - b.skyline.born.x, b.position.y - b.skyline.born.y);
  }
  const height = Math.max(0, (PLATFORM.y - highest) / 26);
  const integrity = Math.max(0, Math.min(100, 100 - (displaced / Math.max(1, alive)) * 1.6));
  return { height: height, integrity: integrity, impact: state.impact, parts: alive };
}
