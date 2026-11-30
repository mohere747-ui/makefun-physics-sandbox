import { W, H, GROUND, PLATFORM, PARTS, makeRng } from './config.js';

const starRng = makeRng(20261129);
const STARS = [];
for (let i = 0; i < 120; i++) {
  STARS.push({
    x: starRng() * W, y: starRng() * 470,
    r: 0.5 + starRng() * 1.7, a: 0.28 + starRng() * 0.7
  });
}

const cityRng = makeRng(5150);
const CITY = [];
let cx = -20;
while (cx < W + 20) {
  const bw = 42 + cityRng() * 68;
  const bh = 90 + cityRng() * 190;
  const lights = [];
  for (let wy = 14; wy < bh - 8; wy += 18) {
    for (let wx = 9; wx < bw - 8; wx += 16) {
      if (cityRng() < 0.45) lights.push({ x: wx, y: wy, warm: cityRng() < 0.7 });
    }
  }
  CITY.push({ x: cx, w: bw, h: bh, lights });
  cx += bw + 5;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#060b20');
  g.addColorStop(0.5, '#0d1a37');
  g.addColorStop(1, '#17304d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#e6f7ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMoon(ctx) {
  const mx = 1080, my = 108, mr = 46;
  const glow = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 3.2);
  glow.addColorStop(0, 'rgba(180,225,255,.30)');
  glow.addColorStop(1, 'rgba(180,225,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(mx, my, mr * 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e8f2ff';
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(150,180,215,.35)';
  ctx.beginPath(); ctx.arc(mx - 13, my - 9, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 12, my + 6, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx - 4, my + 20, 5, 0, Math.PI * 2); ctx.fill();
}

function drawCity(ctx) {
  const base = GROUND + 2;
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer === 0 ? '#0c1830' : '#101f39';
    for (let i = 0; i < CITY.length; i++) {
      const b = CITY[i];
      if (i % 2 !== layer) continue;
      const top = base - b.h * (layer === 0 ? 1 : 0.78);
      ctx.fillRect(b.x, top, b.w, base - top);
      ctx.fillStyle = 'rgba(120,160,205,.07)';
      ctx.fillRect(b.x, top, b.w, 3);
      ctx.fillStyle = layer === 0 ? '#0c1830' : '#101f39';
    }
  }
  ctx.save();
  for (let i = 1; i < CITY.length; i += 2) {
    const b = CITY[i];
    const top = base - b.h * 0.78;
    for (const l of b.lights) {
      if (top + l.y > base - 6) continue;
      ctx.fillStyle = l.warm ? 'rgba(255,196,110,.62)' : 'rgba(110,226,255,.5)';
      ctx.fillRect(b.x + l.x, top + l.y, 4, 6);
    }
  }
  ctx.restore();
}

function drawPlatform(ctx) {
  const px = PLATFORM.x - PLATFORM.w / 2;
  const py = PLATFORM.y - PLATFORM.h / 2;
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(px - 6, py + PLATFORM.h, PLATFORM.w + 12, 16);
  ctx.fillStyle = '#263951';
  ctx.fillRect(px, py, PLATFORM.w, PLATFORM.h);
  ctx.fillStyle = '#162437';
  ctx.fillRect(px, py + PLATFORM.h * 0.5, PLATFORM.w, PLATFORM.h * 0.5);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(px, py - 2, PLATFORM.w, 3);
  ctx.fillStyle = 'rgba(34,211,238,.28)';
  ctx.fillRect(px, py - 6, PLATFORM.w, 4);
  ctx.strokeStyle = 'rgba(150,190,225,.35)';
  ctx.lineWidth = 2;
  for (let x = px + 24; x < px + PLATFORM.w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, py + 4);
    ctx.lineTo(x, py + PLATFORM.h - 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#0d1728';
  ctx.fillRect(0, GROUND + 95, W, 60);
}

function drawTarget(ctx, target) {
  ctx.save();
  ctx.translate(target.x, target.y);
  const pulse = ctx.createRadialGradient(0, 0, 4, 0, 0, 74);
  pulse.addColorStop(0, 'rgba(255,182,72,.28)');
  pulse.addColorStop(1, 'rgba(255,182,72,0)');
  ctx.fillStyle = pulse;
  ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,90,.85)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-62, 0); ctx.lineTo(-40, 0);
  ctx.moveTo(40, 0); ctx.lineTo(62, 0);
  ctx.moveTo(0, -62); ctx.lineTo(0, -40);
  ctx.moveTo(0, 40); ctx.lineTo(0, 62);
  ctx.stroke();
  ctx.fillStyle = '#ffb648';
  ctx.font = '11px ui-monospace,Menlo,Consolas,monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TARGET', 0, 88);
  ctx.restore();
}

function drawRectPart(ctx, m, ghost) {
  const w = m.size.w, h = m.size.h;
  ctx.fillStyle = m.fill;
  roundRect(ctx, -w / 2, -h / 2, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = m.edge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, -w / 2, -h / 2, w, h, 4);
  ctx.clip();
  if (m.detail === 'wood') {
    ctx.strokeStyle = 'rgba(255,226,180,.34)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const yy = -h / 2 + (h * i) / 4;
      ctx.beginPath(); ctx.moveTo(-w / 2 + 5, yy); ctx.lineTo(w / 2 - 5, yy); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(60,30,10,.22)';
    ctx.fillRect(-w / 2, h / 2 - 4, w, 4);
  } else if (m.detail === 'steel') {
    ctx.strokeStyle = 'rgba(220,240,255,.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, -h / 2 + 3); ctx.lineTo(w / 2 - 6, h / 2 - 3);
    ctx.moveTo(-w / 2 + 6, h / 2 - 3); ctx.lineTo(w / 2 - 6, -h / 2 + 3);
    ctx.stroke();
    ctx.fillStyle = m.edge;
    for (const x of [-w / 2 + 8, w / 2 - 8]) {
      ctx.beginPath(); ctx.arc(x, 0, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (m.detail === 'stone') {
    ctx.fillStyle = 'rgba(255,255,255,.13)';
    for (let i = 0; i < 9; i++) {
      const px = -w / 2 + 8 + ((i * 17) % (w - 16));
      const py = -h / 2 + 8 + ((i * 23) % (h - 16));
      ctx.fillRect(px, py, 4, 3);
    }
    ctx.strokeStyle = 'rgba(20,28,38,.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, h / 2 - 12); ctx.lineTo(-4, 2); ctx.lineTo(w / 2 - 10, 8);
    ctx.stroke();
  } else if (m.detail === 'spring') {
    ctx.strokeStyle = '#fff0b4';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const steps = 9;
    for (let i = 0; i <= steps; i++) {
      const x = -w / 2 + 6 + ((w - 12) * i) / steps;
      const y = i % 2 === 0 ? -h / 2 + 3 : h / 2 - 3;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  if (ghost) {
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = 1;
    roundRect(ctx, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 6);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawCirclePart(ctx, m) {
  const r = m.size.r;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = m.fill; ctx.fill();
  ctx.strokeStyle = m.edge; ctx.lineWidth = 2; ctx.stroke();

  if (m.detail === 'wheel') {
    ctx.strokeStyle = 'rgba(190,215,240,.75)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, r - 6, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 6, Math.sin(a) * 6);
      ctx.lineTo(Math.cos(a) * (r - 8), Math.sin(a) * (r - 8));
      ctx.stroke();
    }
    ctx.fillStyle = '#c7d8eb';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c3440';
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (m.detail === 'balloon') {
    ctx.fillStyle = 'rgba(255,255,255,.42)';
    ctx.beginPath(); ctx.ellipse(-r * 0.33, -r * 0.38, r * 0.22, r * 0.34, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = m.fill;
    ctx.beginPath();
    ctx.moveTo(-6, r - 2); ctx.lineTo(6, r - 2); ctx.lineTo(0, r + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,235,.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, r + 8); ctx.quadraticCurveTo(10, r + 26, -4, r + 44);
    ctx.stroke();
  } else if (m.detail === 'bomb') {
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.35, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffcf8a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.quadraticCurveTo(10, -r - 14, 2, -r - 20);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(2, -r - 21, 4, 0, Math.PI * 2); ctx.fill();
  } else if (m.detail === 'wreckingBall') {
    ctx.strokeStyle = 'rgba(30,40,55,.6)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(240,248,255,.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, r - 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#eef4ff';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r - 3), Math.sin(a) * (r - 3), 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.35, r * 0.25, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPart(ctx, body, ghost) {
  const m = body.gamePart;
  if (!m) return;
  ctx.save();
  ctx.translate(body.position.x, body.position.y);
  ctx.rotate(body.angle || 0);
  ctx.globalAlpha = ghost ? 0.5 : 1;
  if (m.shape === 'rect') drawRectPart(ctx, m, ghost);
  else drawCirclePart(ctx, m);
  ctx.restore();
}

function drawEffects(state, ctx) {
  ctx.save();
  for (const b of state.parts) {
    const speed = Math.hypot(b.velocity.x, b.velocity.y);
    if (speed < 2.2) continue;
    const nx = b.velocity.x / speed, ny = b.velocity.y / speed;
    ctx.strokeStyle = 'rgba(140,225,255,.24)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(b.position.x - nx * 6, b.position.y - ny * 6);
    ctx.lineTo(b.position.x - nx * (10 + speed * 2), b.position.y - ny * (10 + speed * 2));
    ctx.stroke();
  }

  if (state.peakImpact > 6 && state.ball) {
    const ox = state.ball.position.x, oy = state.ball.position.y;
    const count = 12;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + state.peakImpact * 0.05;
      const len = 12 + (state.peakImpact % 18);
      ctx.strokeStyle = i % 2 ? 'rgba(255,190,90,.85)' : 'rgba(255,245,200,.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + Math.cos(a) * 30, oy + Math.sin(a) * 30);
      ctx.lineTo(ox + Math.cos(a) * (30 + len), oy + Math.sin(a) * (30 + len));
      ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(190,205,220,.10)';
  for (let i = 0; i < 10; i++) {
    const px = PLATFORM.x - PLATFORM.w / 2 + ((i * 47) % PLATFORM.w);
    const r = 12 + (i % 4) * 7;
    ctx.beginPath();
    ctx.arc(px, GROUND - 4 - (i % 3) * 6, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBanner(ctx, label) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  roundRect(ctx, W / 2 - 340, 26, 680, 68, 10);
  ctx.fillStyle = 'rgba(6,12,28,.78)';
  ctx.fill();
  ctx.strokeStyle = '#ffb648';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffcf6b';
  ctx.font = 'bold 33px ui-monospace,Menlo,Consolas,monospace';
  ctx.fillText(label, W / 2, 61);
  ctx.fillStyle = 'rgba(255,182,72,.45)';
  ctx.fillRect(W / 2 - 250, 99, 500, 2);
  ctx.restore();
}

export function draw(state, ctx, label) {
  drawSky(ctx);
  drawMoon(ctx);
  drawCity(ctx);
  drawPlatform(ctx);
  if (state.target) drawTarget(ctx, state.target);

  for (const b of state.parts) drawPart(ctx, b, false);

  if (state.ball && state.cable) {
    ctx.strokeStyle = 'rgba(190,212,235,.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(state.anchor.x, state.anchor.y);
    ctx.lineTo(state.ball.position.x, state.ball.position.y);
    ctx.stroke();
    ctx.fillStyle = '#ffb648';
    ctx.beginPath(); ctx.arc(state.anchor.x, state.anchor.y, 7, 0, Math.PI * 2); ctx.fill();
    drawPart(ctx, state.ball, false);
  }

  if (state.running) drawEffects(state, ctx);

  if (state.ghost && PARTS[state.ghost.type]) {
    const def = PARTS[state.ghost.type];
    const fake = {
      position: state.ghost, angle: state.ghost.angle || 0,
      gamePart: { shape: def.shape, size: def.size, fill: def.fill, edge: def.edge, detail: def.detail }
    };
    drawPart(ctx, fake, true);
  }

  if (label) drawBanner(ctx, label);

  setText('heightV', state.stats.height.toFixed(1));
  setText('integrityV', String(state.stats.integrity));
  setText('impactV', String(state.stats.impact));
  setText('partsV', String(state.stats.parts));
}
