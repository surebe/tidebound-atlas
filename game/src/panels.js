// panels.js — HUD: title banner, tide gauge, quest card, minimap with the
// old/new route, and the 7/8/9 tide-turn decision card.

import { W, H, ISLANDS, CAUSEWAYS } from './world.js';
import { DECISIONS, BREADTH } from './data.js';
import { panel, roundRect } from './render.js';

export function drawBanner(ctx, st) {
  panel(ctx, 390, 10, 500, 58);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('TIDEBOUND ATLAS', 640, 42);
  ctx.fillStyle = '#bfe6f2'; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Every Tide Redraws the Roads', 640, 63);
}
export function drawTideGauge(ctx, st) {
  panel(ctx, 14, 12, 222, 104);
  ctx.textAlign = 'left'; ctx.fillStyle = '#4dd8ff'; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(st.tideRising ? '▲ TIDE RISING' : '▼ TIDE FALLING', 28, 38);
  // Gauge: ebb..flood with the causeway drowning line marked.
  const gx = 28, gy = 52, gw = 194, gh = 20;
  ctx.fillStyle = '#123c50'; roundRect(ctx, gx, gy, gw, gh, 8); ctx.fill();
  const frac = Math.max(0, Math.min(1, (st.tide + 0.51) / 1.66));
  const grad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
  grad.addColorStop(0, '#4dd8ff'); grad.addColorStop(0.46, '#ffd76a'); grad.addColorStop(1, '#ff5a4d');
  ctx.fillStyle = grad; roundRect(ctx, gx, gy, gw * frac, gh, 8); ctx.fill();
  const lineX = gx + gw * ((0.25 + 0.51) / 1.66);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(lineX - 2, gy - 5, 4, gh + 10);
  ctx.font = 'bold 12.5px Georgia, serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText('causeways drown ↑', lineX - 44, gy + gh + 17);
  ctx.fillStyle = '#bfe6f2'; ctx.font = '13px Georgia, serif';
  ctx.fillText(`Day ${st.day} · ${st.clock} · ${st.weather}`, 28, 110);
}
export function drawQuestCard(ctx, st) {
  panel(ctx, 14, 118, 292, 128);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`TASK ${st.delivered + 1} OF 8 · ${st.score} PTS`, 28, 144);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px Georgia, serif';
  wrap(ctx, st.quest.title, 28, 168, 266, 22);
  ctx.fillStyle = '#bfe6f2'; ctx.font = '15px Georgia, serif';
  ctx.fillText(st.cargo > 0 ? `Carrying ${st.cargo} tide-seeds → ${st.quest.to}` : `Collect the tide-seeds at ${st.quest.from}`, 28, 214);
  ctx.fillStyle = st.hull < 35 ? '#ff5a4d' : '#9dff70'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Hull ${Math.round(st.hull)}% · Seeds ${st.delivered}/8 · Relics ${st.relics}`, 28, 236);
}
export function drawMinimap(ctx, st) {
  const mx = 1046, my = 10, mw = 220, mh = 164;
  panel(ctx, mx, my, mw, mh);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('ATLAS MAP · route redrawn', mx + 12, my + 24);
  const sx = (x) => mx + 14 + (x / W) * (mw - 28);
  const sy = (y) => my + 34 + (y / H) * (mh - 66);
  // Islands + causeways (red where drowned right now).
  for (const [a, b] of CAUSEWAYS) {
    const A = ISLANDS[a], B = ISLANDS[b];
    const midElev = 0.25, drowned = st.tide > midElev;
    ctx.strokeStyle = drowned ? '#ff5a4d' : '#ffd76a'; ctx.lineWidth = drowned ? 2.4 : 3;
    ctx.setLineDash(drowned ? [5, 4] : []);
    ctx.beginPath(); ctx.moveTo(sx(A.x), sy(A.y)); ctx.lineTo(sx(B.x), sy(B.y)); ctx.stroke(); ctx.setLineDash([]);
  }
  ISLANDS.forEach((isl, i) => {
    ctx.fillStyle = '#69b45e'; ctx.beginPath(); ctx.ellipse(sx(isl.x), sy(isl.y), isl.r * 2.7, isl.r * 1.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(sx(isl.x), sy(isl.y - 2), 3.4, 0, Math.PI * 2); ctx.fill();
  });
  // Player + target.
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#c4452c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(sx(st.player.x), sy(st.player.y), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff5a4d';
  ctx.beginPath(); ctx.arc(sx(st.quest.tx), sy(st.quest.ty), 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('YOU', sx(st.player.x) - 34, sy(st.player.y) + 14);
  ctx.fillText('TASK', sx(st.quest.tx) + 9, sy(st.quest.ty) - 8);
  ctx.fillStyle = '#bfe6f2'; ctx.font = '12.5px Georgia, serif';
  ctx.fillText('gold road dry · red road drowned', mx + 12, my + mh - 10);
}
export function drawDecision(ctx, st) {
  const x = 14, y = 548, w = 1252, h = 158;
  panel(ctx, x, y, w, h, 0.96);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ff5a4d'; ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('🌊 THE TIDE TURNED', x + 22, y + 40);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('THE ROAD IS A SEA', x + 22, y + 68);
  ctx.fillStyle = '#bfe6f2'; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Causeway drowned · hull 86% · choose:', x + 22, y + 94);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('5,184 worlds · 144 landmarks · 96 quests', x + 22, y + 118);
  ctx.fillStyle = '#e8f4fa'; ctx.font = '15px Georgia, serif';
  ctx.fillText('WASD · E deliver · V cart/skiff · M · L', x + 22, y + 142);
  DECISIONS.forEach((d, i) => {
    const cx = x + 472 + i * 262, cy = y + 16, cw = 248, ch = 126;
    ctx.fillStyle = 'rgba(255,255,255,.09)'; roundRect(ctx, cx, cy, cw, ch, 12); ctx.fill();
    ctx.strokeStyle = d.color; ctx.lineWidth = 3.5; roundRect(ctx, cx, cy, cw, ch, 12); ctx.stroke();
    ctx.fillStyle = d.color; ctx.beginPath(); ctx.arc(cx + 30, cy + 32, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#07303f'; ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(d.key, cx + 30, cy + 41);
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.font = 'bold 19px Georgia, serif';
    wrap(ctx, d.title, cx + 58, cy + 28, 172, 21);
    ctx.fillStyle = '#d7eef7'; ctx.font = '14.5px Georgia, serif';
    wrap(ctx, d.body, cx + 14, cy + 76, 212, 17);
    ctx.fillStyle = d.color; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(d.effect, cx + 14, cy + 116);
  });
}
export function drawControls(ctx, st) {
  if (st.decision) return; panel(ctx, 14, 656, 700, 52, 0.82);
  ctx.textAlign = 'left'; ctx.fillStyle = '#e8f4fa'; ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillText('WASD / arrows move · click set route · E collect / deliver · V cart ⇄ skiff · T wait for tide', 28, 680);
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`M atlas (${BREADTH.configs.toLocaleString('en-US')} worlds) · L ledger · ENTER restart`, 28, 701);
}
export function drawToast(ctx, st) {
  if (!st.toast) return;
  ctx.font = 'bold 21px Georgia, serif';
  const w = ctx.measureText(st.toast).width + 44;
  panel(ctx, 640 - w / 2, 92, w, 44, 0.94);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd76a';
  ctx.fillText(st.toast, 640, 121);
}
export function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line.trim(), x, yy); line = ''; yy += lh; }
    line += word + ' ';
  }
  if (line.trim()) ctx.fillText(line.trim(), x, yy);
  return yy;
}
