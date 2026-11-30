// Part factory: turns a catalogue entry into a Matter body with typed metadata.
import { PARTS } from './config.js';
const M = window.Matter;

export function createPart(type, x, y, angle) {
  const spec = PARTS[type];
  if (!spec) throw new Error('unknown part ' + type);
  const opts = {
    label: type,
    density: spec.density,
    friction: 0.7,
    frictionStatic: 0.9,
    restitution: type === 'wheel' ? 0.25 : 0.06,
  };
  if (spec.shape === 'rect') opts.chamfer = { radius: 3 };
  const body = spec.shape === 'circle'
    ? M.Bodies.circle(x, y, spec.r, opts)
    : M.Bodies.rectangle(x, y, spec.w, spec.h, opts);
  M.Body.setAngle(body, angle || 0);
  body.skyline = { type: type, born: { x: x, y: y, angle: angle || 0 }, exploded: false };
  return body;
}

export function hinge(a, b, ax, ay, bx, by, stiffness) {
  return M.Constraint.create({
    bodyA: a, pointA: { x: ax, y: ay },
    bodyB: b, pointB: { x: bx, y: by },
    length: 0, stiffness: stiffness === undefined ? 0.9 : stiffness, damping: 0.08,
  });
}

export function tether(point, b, bx, by, length, stiffness) {
  return M.Constraint.create({
    pointA: point, bodyB: b, pointB: { x: bx, y: by },
    length: length, stiffness: stiffness, damping: 0.02,
  });
}

export function partLabel(body) {
  return PARTS[body.skyline.type].label;
}
