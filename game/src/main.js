// Boot and input: ?shot= renders a deterministic frame; otherwise the game plays interactively.
import { W, H, ORDER, PARTS } from './config.js';
import { newWorld, stepWorld, startRun, placePart } from './world.js';
import { draw } from './render.js';
import { stageShot, SHOTS } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state;
let selected = 'wood';
let angle = 0;
let mouse = { x: W / 2, y: 300 };
let last = performance.now();

function pointOf(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}

function ghost() {
  if (state.running) return;
  const s = PARTS[selected];
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = '#4de2d0';
  ctx.lineWidth = 3;
  ctx.translate(mouse.x, mouse.y);
  ctx.rotate(angle);
  if (s.shape === 'circle') {
    ctx.beginPath(); ctx.arc(0, 0, s.r, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h);
  }
  ctx.restore();
}

if (shot) {
  state = stageShot(shot);
  draw(state, ctx, (SHOTS[shot] || SHOTS.build).label);
  window.__ready = true;
} else {
  state = newWorld('free');
  canvas.addEventListener('mousemove', function (e) { mouse = pointOf(e); });
  canvas.addEventListener('click', function (e) {
    const p = pointOf(e);
    placePart(state, selected, p.x, p.y, angle);
  });
  document.querySelectorAll('.tool').forEach(function (btn) {
    btn.addEventListener('click', function () { selected = btn.dataset.part; });
  });
  document.getElementById('runBtn').addEventListener('click', function () { startRun(state); });
  document.getElementById('resetBtn').addEventListener('click', function () { location.reload(); });
  window.addEventListener('keydown', function (e) {
    if (e.key >= '1' && e.key <= '7') selected = ORDER[Number(e.key) - 1];
    if (e.key === 'r' || e.key === 'R') angle = (angle + Math.PI / 8) % (Math.PI * 2);
    if (e.key === 'Delete' || e.key === 'Backspace') {
      const b = state.parts.pop();
      if (b) window.Matter.Composite.remove(state.engine.world, b);
    }
    if (e.key === ' ' || e.key === 'Enter') startRun(state);
  });
  function frame(now) {
    const dt = Math.min(50, now - last);
    last = now;
    if (state.running) stepWorld(state, Math.max(1, Math.round(dt / (1000 / 60))));
    draw(state, ctx, null);
    ghost();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__ready = true;
}
