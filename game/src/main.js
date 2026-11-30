import { W, H, ORDER } from './config.js';
import { newWorld, placePart, startRun, stepWorld } from './engine.js';
import { draw } from './render.js';
import { stageShot, SHOTS } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

if (shot && SHOTS[shot]) {
  const state = stageShot(shot);
  draw(state, ctx, SHOTS[shot].label);
  window.__ready = true;
} else {
  const { World } = window.Matter;
  const state = newWorld('freeplay', 20261129);
  let selected = ORDER[0];

  const tools = Array.from(document.querySelectorAll('.tool'));
  function selectPart(type) {
    selected = type;
    for (const btn of tools) btn.classList.toggle('active', btn.dataset.part === type);
    if (state.ghost) state.ghost.type = type;
  }

  for (const btn of tools) {
    btn.addEventListener('click', () => selectPart(btn.dataset.part));
  }

  function toWorld(ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (W / r.width),
      y: (ev.clientY - r.top) * (H / r.height)
    };
  }

  canvas.addEventListener('mousemove', (ev) => {
    if (state.running) return;
    const p = toWorld(ev);
    state.ghost = { x: p.x, y: p.y, angle: state.buildAngle, type: selected };
  });

  canvas.addEventListener('mouseleave', () => { state.ghost = null; });

  canvas.addEventListener('click', (ev) => {
    if (state.running) return;
    const p = toWorld(ev);
    placePart(state, selected, p.x, p.y, state.buildAngle);
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key >= '1' && key <= '7') {
      selectPart(ORDER[Number(key) - 1]);
    } else if (key === 'r') {
      state.buildAngle += Math.PI / 8;
      if (state.ghost) state.ghost.angle = state.buildAngle;
    } else if (key === 'delete' || key === 'backspace') {
      ev.preventDefault();
      const last = state.parts.pop();
      if (last) World.remove(state.world, last);
    }
  });

  document.getElementById('runBtn').addEventListener('click', () => {
    if (!state.running) startRun(state);
  });
  document.getElementById('resetBtn').addEventListener('click', () => location.reload());

  function frame() {
    if (state.running) stepWorld(state, 1);
    draw(state, ctx, state.running ? 'SIMULATION RUNNING' : 'BUILD MODE');
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__ready = true;
}
