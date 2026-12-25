// render.js — the living scene: sky, horizon landmarks, isometric islands,
// flooded causeways with animated water, and every actor depth-sorted.

import { W, H, TILE_W, TILE_H, at, isoX, isoY, ISLANDS } from './world.js';
import * as S from './sprites.js';

const TILE_COLORS = {
  sea: '#1b7fa8', sand: '#eed9a4', grass: '#69b45e', forest: '#4c9a52',
  rock: '#93a5b3', town: '#d8c49a', causeway: '#b8a888', crop: '#a8c256',
};
export function tileColor(kind, elev, flooded, x, y) {
  if (flooded) return kind === 6 ? '#2b9ec4' : '#1f8fb8';
  const base = [TILE_COLORS.sea, TILE_COLORS.sand, TILE_COLORS.grass, TILE_COLORS.forest, TILE_COLORS.rock, TILE_COLORS.town, TILE_COLORS.causeway, TILE_COLORS.crop][kind];
  return ((x + y) % 2 === 0) ? base : shade(base, -9);
}
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

export function drawSky(ctx, t, dusk = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, dusk ? '#3a3a6e' : '#7ec8e8');
  g.addColorStop(0.45, dusk ? '#c96a7a' : '#bfe6f2');
  g.addColorStop(1, dusk ? '#f2a65a' : '#e8f4e2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  // Sun with rays, drifting clouds, distant island silhouettes + landmarks.
  ctx.fillStyle = dusk ? '#ffb36a' : '#ffe98a';
  ctx.beginPath(); ctx.arc(1120, 96, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 211 + t * 9) % 1420) - 70, cy = 44 + (i % 3) * 42;
    for (const [dx, dy, r] of [[0,0,30],[30,4,22],[-30,6,20],[8,-12,20]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = dusk ? 'rgba(70,60,110,.55)' : 'rgba(90,140,160,.45)';
  for (const [bx, bw, bh] of [[-40,340,120],[300,300,86],[620,380,132],[980,360,96]]) {
    ctx.beginPath(); ctx.moveTo(bx, 300); ctx.quadraticCurveTo(bx + bw/2, 300 - bh, bx + bw, 300); ctx.closePath(); ctx.fill();
  }
  // Far lighthouse + windmill silhouettes pull the eye to the horizon.
  ctx.fillStyle = dusk ? 'rgba(50,44,90,.8)' : 'rgba(70,110,140,.75)';
  ctx.fillRect(212, 128, 16, 92); ctx.fillRect(204, 116, 32, 14);
  ctx.fillRect(1052, 150, 14, 76);
  ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) { const a = t * 0.5 + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(1059, 150); ctx.lineTo(1059 + Math.cos(a) * 44, 150 + Math.sin(a) * 44); ctx.stroke(); }
  // Birds.
  ctx.strokeStyle = 'rgba(40,60,80,.8)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    const bx = ((i * 173 + t * 26) % 1400) - 60, by = 70 + (i % 4) * 30 + Math.sin(t * 2 + i) * 5;
    const flap = Math.sin(t * 7 + i * 2) * 6;
    ctx.beginPath(); ctx.moveTo(bx - 11, by - flap); ctx.quadraticCurveTo(bx, by + 4, bx + 11, by - flap); ctx.stroke();
  }
}

export function drawScene(ctx, st) {
  const { world, cam, tide, t } = st;
  drawSky(ctx, t, st.dusk);
  const ox = 640 - isoX(cam.x, cam.y), oy = 400 - isoY(cam.x, cam.y, at(world, cam.x, cam.y).elev);
  const px = (x, y, e = 0) => [ox + isoX(x, y), oy + isoY(x, y, e)];
  // Sea base so gaps never show sky.
  ctx.fillStyle = '#17779e'; ctx.fillRect(0, 250, 1280, 470);
  const grad = ctx.createLinearGradient(0, 250, 0, 720);
  grad.addColorStop(0, 'rgba(90,200,230,.55)'); grad.addColorStop(1, 'rgba(10,80,120,.25)');
  ctx.fillStyle = grad; ctx.fillRect(0, 250, 1280, 470);

  // Tiles back-to-front.
  for (let sum = 0; sum <= W + H - 2; sum++) {
    for (let x = Math.max(0, sum - H + 1); x <= Math.min(W - 1, sum); x++) {
      const y = sum - x, i = y * W + x, e = world.elev[i], kind = world.kind[i];
      const [sx, sy] = px(x, y, Math.max(e, tide - 0.02));
      if (sx < -90 || sx > 1370 || sy < -70 || sy > 800) continue;
      const flooded = e < tide;
      const lift = flooded ? 0 : Math.max(0, e) * 13;
      // Cliff side for raised land.
      if (!flooded && e > 0.5) {
        ctx.fillStyle = shade('#8a6a4a', -14);
        ctx.beginPath();
        ctx.moveTo(sx - TILE_W/2, sy); ctx.lineTo(sx, sy + TILE_H/2); ctx.lineTo(sx + TILE_W/2, sy);
        ctx.lineTo(sx + TILE_W/2, sy + lift * 0.55); ctx.lineTo(sx, sy + TILE_H/2 + lift * 0.55); ctx.lineTo(sx - TILE_W/2, sy + lift * 0.55);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = tileColor(kind, e, flooded, x, y);
      ctx.beginPath();
      ctx.moveTo(sx, sy - TILE_H/2); ctx.lineTo(sx + TILE_W/2, sy); ctx.lineTo(sx, sy + TILE_H/2); ctx.lineTo(sx - TILE_W/2, sy);
      ctx.closePath(); ctx.fill();
      if (kind === 6 && !flooded) { // causeway paving + edge stones
        ctx.strokeStyle = 'rgba(90,70,50,.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx - 20, sy); ctx.lineTo(sx + 20, sy); ctx.stroke();
        ctx.fillStyle = '#8d7a5c';
        ctx.fillRect(sx - 27, sy - 3, 6, 6); ctx.fillRect(sx + 21, sy - 3, 6, 6);
      }
      if (flooded && ((x * 7 + y * 13) % 5 === 0)) { // animated wave caps
        const wob = Math.sin(t * 2.6 + x * 1.7 + y) * 5;
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(sx - 15 + wob, sy + 2); ctx.quadraticCurveTo(sx + wob, sy - 6, sx + 15 + wob, sy + 2); ctx.stroke();
      }
      if (kind === 6 && flooded) { // drowned road ghosting under the water
        ctx.strokeStyle = 'rgba(255,90,77,.85)'; ctx.lineWidth = 7; ctx.setLineDash([8, 7]);
        ctx.beginPath(); ctx.moveTo(sx - 22, sy + 3); ctx.lineTo(sx + 22, sy + 3); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }

  const drawRoute = () => { if (st.route && st.route.length > 1) {
    for (let i = 0; i < st.route.length - 1; i++) {
      const a = st.route[i], b = st.route[i + 1];
      const [ax, ay] = px(a.x, a.y, Math.max(at(world, a.x, a.y).elev, tide));
      const [bx, by] = px(b.x, b.y, Math.max(at(world, b.x, b.y).elev, tide));
      const cut = at(world, b.x, b.y).elev < tide && at(world, b.x, b.y).kind === 6;
      ctx.lineCap = 'round'; ctx.setLineDash([1, 18]);
      ctx.strokeStyle = 'rgba(7,32,46,.85)'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(ax, ay - 10); ctx.lineTo(bx, by - 10); ctx.stroke();
      ctx.strokeStyle = cut ? '#ff5a4d' : '#ffd76a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(ax, ay - 10); ctx.lineTo(bx, by - 10); ctx.stroke(); ctx.setLineDash([]);
    }
    const tgt = st.route[st.route.length - 1];
    const [tx, ty] = px(tgt.x, tgt.y, Math.max(at(world, tgt.x, tgt.y).elev, tide));
    const pulse = 1 + Math.sin(t * 4) * 0.16;
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(tx, ty - 6, 30 * pulse, 13 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ff5a4d'; ctx.fillRect(tx - 2, ty - 78, 4, 72);
    ctx.beginPath(); ctx.moveTo(tx + 2, ty - 78); ctx.lineTo(tx + 40, ty - 68); ctx.lineTo(tx + 2, ty - 56); ctx.closePath(); ctx.fill();
  }

  };
  // Actors + objects, depth-sorted by x+y.
  const drawables = [];
  for (const o of world.objects) {
    const [sx, sy] = px(o.x, o.y, Math.max(at(world, o.x, o.y).elev, tide - 0.05));
    if (sx < -160 || sx > 1440 || sy < -180 || sy > 860) continue;
    drawables.push({ d: o.x + o.y, fn: () => drawObject(ctx, o, sx, sy, st) });
  }
  for (const n of st.npcs) {
    const [sx, sy] = px(n.x, n.y, Math.max(at(world, n.x, n.y).elev, tide));
    drawables.push({ d: n.x + n.y + 0.1, fn: () => { S.drawPerson(ctx, sx, sy, 0.92, n.v, t + n.v, n.moving); label(ctx, sx, sy - 92, n.name, 13); } });
  }
  for (const a of st.animals) {
    const [sx, sy] = px(a.x, a.y, Math.max(at(world, a.x, a.y).elev, tide));
    drawables.push({ d: a.x + a.y + 0.05, fn: () => S.drawAnimal(ctx, sx, sy, 0.9, a.v, t) });
  }
  for (const b of st.boats) {
    const [sx, sy] = px(b.x, b.y, tide);
    drawables.push({ d: b.x + b.y, fn: () => S.drawBoat(ctx, sx, sy + Math.sin(t * 1.8 + b.v) * 3, 0.8, t + b.v, b.sail) });
  }
  // The courier: on foot, in the cart, or sailing the skiff.
  const p = st.player;
  const [psx, psy] = px(p.x, p.y, Math.max(at(world, p.x, p.y).elev, tide));
  drawables.push({ d: 9999, fn: () => {
    if (p.mode === 'boat') { S.drawBoat(ctx, psx, psy + Math.sin(t * 2) * 3, 1.05, t); S.drawPerson(ctx, psx - 6, psy - 26, 1.0, 0, t, false); }
    else if (p.mode === 'cart') { S.drawCart(ctx, psx, psy, 1.45, t, st.cargo > 0); S.drawPerson(ctx, psx - 4, psy - 80, 1.3, 0, t, false); }
    else S.drawPerson(ctx, psx, psy, 1.18, 0, t, p.moving);
    label(ctx, psx, psy - (p.mode === 'foot' ? 112 : 178), 'YOU · Mara the Courier', 15, '#ffd76a');
  }});
  drawables.sort((a, b) => a.d - b.d).forEach(d => d.fn());
  drawRoute();
  if (st.decision) {
    // The signature moment, in the scene itself: a wall of sea swallowing
    // the causeway behind the cart, dry road ahead, both labelled big.
    const [fx, fy] = px(p.x - 3.2, p.y + 3.2, tide);
    const grad2 = ctx.createLinearGradient(fx - 260, fy - 190, fx + 180, fy + 130);
    grad2.addColorStop(0, 'rgba(20,140,190,.10)'); grad2.addColorStop(0.55, 'rgba(20,150,205,.55)'); grad2.addColorStop(1, 'rgba(10,90,150,.78)');
    ctx.fillStyle = grad2;
    ctx.beginPath(); ctx.moveTo(fx - 430, fy + 210); ctx.lineTo(fx - 60, fy - 190);
    for (let i = 0; i <= 10; i++) { const wx = fx - 60 + i * 34, wy = fy - 190 + i * 30 + Math.sin(t * 3 + i * 1.4) * 16; ctx.quadraticCurveTo(wx - 17, wy - 34, wx, wy); }
    ctx.lineTo(fx + 430, fy + 230); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx - 60, fy - 190);
    for (let i = 1; i <= 10; i++) { const wx = fx - 60 + i * 34, wy = fy - 190 + i * 30 + Math.sin(t * 3 + i * 1.4) * 16; ctx.quadraticCurveTo(wx - 17, wy - 34, wx, wy); }
    ctx.stroke();
    for (let i = 0; i < 26; i++) { const bx = fx - 300 + (i * 67) % 560, by = fy - 60 + (i * 41) % 240; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(bx, by, 3 + (i % 4), 0, Math.PI * 2); ctx.fill(); }
    label(ctx, fx + 40, fy - 60, '🌊 SEA NOW', 20, '#7fe3ff');
    label(ctx, psx + 330, psy - 190, 'DRY ROAD AHEAD →', 19, '#ffd76a');
  }
  return { px };
}

function drawObject(ctx, o, sx, sy, st) {
  const flooded = at(st.world, o.x, o.y).elev < st.tide;
  switch (o.type) {
    case 'tree': S.drawTree(ctx, sx, sy, o.s, o.v, st.t); break;
    case 'palm': S.drawPalm(ctx, sx, sy, o.s, o.v, st.t); break;
    case 'house': S.drawHouse(ctx, sx, sy, o.s, o.v); break;
    case 'rock': S.drawRock(ctx, sx, sy, o.s, o.v); break;
    case 'crop': S.drawCrop(ctx, sx, sy, o.s, o.v); break;
    case 'lamp': S.drawLamp(ctx, sx, sy, o.s, st.t); break;
    case 'flag': S.drawFlag(ctx, sx, sy, o.s, o.v, st.t); break;
    case 'gate': S.drawGate(ctx, sx, sy, o.s, o.v, st.tide > 0.25); break;
    case 'landmark': if (o.v === 6) S.drawGate(ctx, sx, sy, o.s, 1, st.tide > 0.25); else S.drawLandmark(ctx, sx, sy, o.s, o.v, st.t); label(ctx, sx, sy - 205, o.name, 15); break;
  }
}
export function label(ctx, x, y, text, size = 14, color = '#ffffff') {
  ctx.font = `bold ${size}px Georgia, serif`; ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(8,34,48,.78)';
  roundRect(ctx, x - w / 2, y - size - 5, w, size + 11, 8); ctx.fill();
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function panel(ctx, x, y, w, h, alpha = 0.95) {
  ctx.fillStyle = `rgba(7,32,46,${alpha})`; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,.65)'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, 14); ctx.stroke();
}
export { ISLANDS };
