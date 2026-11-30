// Canvas renderer: textured materials, force effects, particles, HUD and big scene labels.
import { W, H, GROUND, PLATFORM, PARTS } from './config.js';
import { metrics } from './world.js';

function box(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function backdrop(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0b1430');
  sky.addColorStop(0.55, '#1a2c4d');
  sky.addColorStop(1, '#2a4259');
  ctx.fillStyle = sky;
  ctx.fillRect(-40, -40, W + 80, H + 80);
  ctx.fillStyle = '#dbe8ff';
  for (let i = 0; i < 34; i++) {
    const x = (i * 197 + 63) % W, y = (i * 89 + 31) % 340;
    ctx.globalAlpha = 0.25 + ((i * 37) % 50) / 100;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#16233a';
  for (let i = 0; i < 16; i++) {
    const x = i * 86 - 20, h = 60 + (i * 53) % 150;
    ctx.fillRect(x, GROUND - h, 62, h);
    ctx.fillStyle = '#22334d';
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 10, GROUND - h + 14 + k * 28, 8, 8);
    ctx.fillStyle = '#16233a';
  }
  const moonX = 1080, moonY = 118;
  const glow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 92);
  glow.addColorStop(0, 'rgba(220,236,255,.55)');
  glow.addColorStop(1, 'rgba(220,236,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(moonX, moonY, 92, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e7f0ff';
  ctx.beginPath(); ctx.arc(moonX, moonY, 30, 0, Math.PI * 2); ctx.fill();
}

function drawGround(ctx) {
  ctx.fillStyle = '#1b2430';
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = '#2a3646';
  ctx.fillRect(0, GROUND, W, 7);
  ctx.strokeStyle = '#33445b';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, GROUND + 22); ctx.lineTo(x + 26, GROUND + 22); ctx.stroke();
  }
  const px = PLATFORM.x;
  ctx.fillStyle = '#48596e';
  box(ctx, px, PLATFORM.y, PLATFORM.w, PLATFORM.h, 3); ctx.fill();
  ctx.fillStyle = '#ffc857';
  ctx.fillRect(px + 6, PLATFORM.y - 4, PLATFORM.w - 12, 4);
  ctx.fillStyle = '#2b394a';
  ctx.fillRect(px + 34, PLATFORM.y + PLATFORM.h, 18, 36);
  ctx.fillRect(px + PLATFORM.w - 52, PLATFORM.y + PLATFORM.h, 18, 36);
}

function drawBody(ctx, b) {
  const t = b.skyline.type, spec = PARTS[t], p = b.position;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(b.angle);
  if (spec.shape === 'circle') {
    const r = spec.r;
    ctx.fillStyle = spec.fill;
    ctx.strokeStyle = spec.edge;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (t === 'wheel') {
      ctx.strokeStyle = '#7d8b9c'; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5)); ctx.stroke();
      }
      ctx.fillStyle = '#c4d0de';
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    } else if (t === 'balloon') {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(-8, -9, 6, 9, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e4eaf4'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, r); ctx.lineTo(0, r + 34); ctx.stroke();
    } else {
      ctx.fillStyle = '#ffcf6a';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(10, -r - 16, 16, -r - 12); ctx.stroke();
    }
  } else {
    const w = spec.w, h = spec.h;
    ctx.fillStyle = spec.fill;
    ctx.strokeStyle = spec.edge;
    ctx.lineWidth = 3;
    box(ctx, -w / 2, -h / 2, w, h, 3); ctx.fill(); ctx.stroke();
    if (t === 'wood') {
      ctx.strokeStyle = 'rgba(80,46,18,.5)'; ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(-w / 2 + 5, -h / 2 + (i * h) / 4);
        ctx.lineTo(w / 2 - 5, -h / 2 + (i * h) / 4); ctx.stroke();
      }
    } else if (t === 'steel') {
      ctx.fillStyle = '#d6e4f0';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(-w / 2 + 16 + i * 36, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h / 2 + 3); ctx.lineTo(w / 2 - 4, -h / 2 + 3); ctx.stroke();
    } else if (t === 'stone') {
      ctx.fillStyle = 'rgba(40,44,38,.35)';
      for (let i = 0; i < 8; i++) {
        const x = -w / 2 + 8 + ((i * 17) % (w - 16));
        const y = -h / 2 + 8 + ((i * 29) % (h - 16));
        ctx.fillRect(x, y, 4, 3);
      }
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.moveTo(-w / 2 + 5, -h / 2 + 5); ctx.lineTo(w / 2 - 8, -h / 2 + 5); ctx.stroke();
    } else if (t === 'spring') {
      ctx.strokeStyle = '#8d6d13'; ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath(); ctx.moveTo(-w / 2 + 6 + i * 11, -h / 2);
        ctx.lineTo(-w / 2 + 12 + i * 11, h / 2); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawLink(ctx, c) {
  const a = c.bodyA ? c.bodyA.position : c.pointA;
  const b = c.bodyB ? c.bodyB.position : c.pointB;
  const pa = c.bodyA ? { x: a.x + c.pointA.x, y: a.y + c.pointA.y } : a;
  const pb = c.bodyB ? { x: b.x + c.pointB.x, y: b.y + c.pointB.y } : b;
  const far = Math.hypot(pb.x - pa.x, pb.y - pa.y) > 70;
  ctx.strokeStyle = far ? '#b9c6d6' : '#5a6d86';
  ctx.lineWidth = far ? 5 : 3;
  ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
  if (!far) {
    ctx.fillStyle = '#ffc857';
    ctx.beginPath(); ctx.arc(pb.x, pb.y, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawArrow(ctx, b) {
  const v = b.velocity, sp = Math.hypot(v.x, v.y);
  const k = Math.min(46, sp * 4);
  const x = b.position.x, y = b.position.y;
  const dx = (v.x / sp) * k, dy = (v.y / sp) * k;
  ctx.strokeStyle = 'rgba(255,180,110,.8)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + dx, y + dy, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,180,110,.9)'; ctx.fill();
}

function hud(ctx, m, state, label) {
  ctx.fillStyle = '#eaf4ff';
  ctx.font = 'bold 46px Consolas, monospace';
  ctx.fillText('SKYLINE BREAKER', 28, 60);
  ctx.fillStyle = '#4de2d0';
  ctx.font = 'bold 19px Consolas, monospace';
  ctx.fillText('PHYSICS SANDBOX  /  BUILD - BREAK - IMPROVE', 30, 92);
  if (label) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 50px Consolas, monospace';
    ctx.fillStyle = '#ff8a5c';
    ctx.fillText(label, W / 2, 160);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = 'rgba(8,14,26,.86)';
  ctx.fillRect(0, H - 68, W, 68);
  const items = [
    ['HEIGHT', m.height.toFixed(1) + ' m'],
    ['INTEGRITY', Math.round(m.integrity) + '%'],
    ['IMPACT', Math.round(m.impact) + ' N'],
    ['PARTS', String(m.parts)],
  ];
  for (let i = 0; i < items.length; i++) {
    const x = 40 + i * 300;
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.fillStyle = '#86a2bd';
    ctx.fillText(items[i][0], x, H - 42);
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.fillStyle = '#ffc857';
    ctx.fillText(items[i][1], x, H - 12);
  }
}

export function draw(state, ctx, label) {
  const m = metrics(state);
  ctx.save();
  if (state.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  backdrop(ctx, state.time);
  drawGround(ctx);
  for (const c of state.links) drawLink(ctx, c);
  for (const b of state.parts) drawBody(ctx, b);
  if (state.ball) {
    const b = state.ball;
    ctx.fillStyle = '#aab8c9';
    ctx.strokeStyle = '#536478';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(b.position.x, b.position.y, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.arc(b.position.x - 12, b.position.y - 13, 10, 0, Math.PI * 2); ctx.fill();
  }
  if (state.scene === 'launch') {
    ctx.fillStyle = '#ff8a5c';
    ctx.fillRect(1000, 406, 20, 94);
    ctx.fillStyle = '#ffe6b0';
    ctx.font = 'bold 20px Consolas, monospace';
    ctx.fillText('TARGET', 952, 392);
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.kind === 'spark' ? '#ffd27a' : '#c9d5e2';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const b of state.parts) {
    if (!b.isStatic && Math.hypot(b.velocity.x, b.velocity.y) > 5) drawArrow(ctx, b);
  }
  if (state.flash > 0) {
    ctx.fillStyle = 'rgba(255,228,170,' + (state.flash * 0.42) + ')';
    ctx.fillRect(-40, -40, W + 80, H + 80);
  }
  ctx.restore();
  hud(ctx, m, state, label);
}
