// panels.js — HUD: title banner with the spec line, tide gauge with a
// day/night dial, quest card with cargo icons and the rival race standings,
// minimap (24 isles, gold-dry / red-drowned causeways, compass), and the
// 7/8/9 tide-turn decision strip. Panels stay compact so the scene rules.

import { W, H, ISLANDS, CAUSEWAYS } from './world.js';
import { DECISIONS, BREADTH } from './data.js';
import { panel, roundRect } from './render.js';

export function drawBanner(ctx, st) {
  panel(ctx, 405, 8, 470, 62, 0.94);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 29px Georgia, serif';
  ctx.fillText('TIDEBOUND ATLAS', 640, 40);
  ctx.fillStyle = '#bfe6f2'; ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillText('5,184 worlds · 24 isles · 144 landmarks · 96 quests', 640, 62);
}
export function drawTideGauge(ctx, st) {
  panel(ctx, 12, 10, 216, 92, 0.94);
  ctx.textAlign = 'left'; ctx.fillStyle = '#4dd8ff'; ctx.font = 'bold 16.5px Georgia, serif';
  ctx.fillText(st.tideRising ? '▲ TIDE RISING' : '▼ TIDE FALLING', 24, 34);
  const gx = 24, gy = 44, gw = 148, gh = 18;
  ctx.fillStyle = '#123c50'; roundRect(ctx, gx, gy, gw, gh, 8); ctx.fill();
  const frac = Math.max(0, Math.min(1, (st.tide + 0.51) / 1.66));
  const grad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
  grad.addColorStop(0, '#4dd8ff'); grad.addColorStop(0.46, '#ffd76a'); grad.addColorStop(1, '#ff5a4d');
  ctx.fillStyle = grad; roundRect(ctx, gx, gy, gw * frac, gh, 8); ctx.fill();
  const lineX = gx + gw * ((0.25 + 0.51) / 1.66);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(lineX - 2, gy - 5, 4, gh + 10);
  ctx.font = 'bold 11.5px Georgia, serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText('low roads drown ↑', gx + 2, gy + gh + 16);
  ctx.fillStyle = '#bfe6f2'; ctx.font = '12.5px Georgia, serif';
  ctx.fillText(`Day ${st.day} · ${st.clock} · ${st.weather}`, 24, 96);
  // Day/night dial: sun arc by the clock.
  const cx = 202, cy = 52, r = 17;
  ctx.strokeStyle = 'rgba(191,230,242,.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - r - 3, cy); ctx.lineTo(cx + r + 3, cy); ctx.stroke();
  const hour = parseInt(st.clock.slice(0, 2)) + parseInt(st.clock.slice(3)) / 60;
  const a = Math.PI + Math.max(0, Math.min(1, (hour - 6) / 12)) * Math.PI;
  ctx.fillStyle = '#ffe98a'; ctx.beginPath();
  ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 5.5, 0, Math.PI * 2); ctx.fill();
}
export function drawQuestCard(ctx, st) {
  panel(ctx, 12, 110, 308, 142, 0.94);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillText(`TASK ${st.delivered + 1} OF 8 · ${st.score} PTS`, 24, 134);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18.5px Georgia, serif';
  wrap(ctx, st.quest.title, 24, 158, 284, 21);
  // Cargo icons: one glowing seed per crate carried.
  for (let i = 0; i < 3; i++) {
    const cx = 36 + i * 30, cy = 196;
    ctx.fillStyle = i < st.cargo ? ['#ffd76a', '#9dff70', '#ff9d5c'][i] : 'rgba(255,255,255,.18)';
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e7d46'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.quadraticCurveTo(cx + 6, cy - 18, cx + 12, cy - 15); ctx.stroke();
  }
  ctx.fillStyle = '#bfe6f2'; ctx.font = '14px Georgia, serif';
  ctx.fillText(st.cargo > 0 ? `→ ${st.quest.to}` : `collect at ${st.quest.from} (E)`, 132, 201);
  ctx.fillStyle = st.hull < 35 ? '#ff5a4d' : '#9dff70'; ctx.font = 'bold 14.5px Georgia, serif';
  ctx.fillText(`Hull ${Math.round(st.hull)}% · Seeds ${st.delivered}/8 · Relics ${st.relics}`, 24, 224);
  // The race: you against the six rival couriers, live standings.
  const top = [...(st.rivals || [])].sort((a, b) => b.pts - a.pts).slice(0, 2);
  ctx.fillStyle = '#e3b3ff'; ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText(`RACE  You ${st.score}` + top.map(r => ` · ${r.name} ${r.pts}`).join('') + ' pts', 24, 244);
}
export function drawMinimap(ctx, st) {
  const mx = 1048, my = 8, mw = 220, mh = 176;
  panel(ctx, mx, my, mw, mh, 0.94);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 14.5px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('ATLAS · 24 isles', mx + 12, my + 22);
  // Compass rose.
  const ccx = mx + mw - 26, ccy = my + 32;
  ctx.strokeStyle = '#bfe6f2'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(ccx, ccy, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ff5a4d';
  ctx.beginPath(); ctx.moveTo(ccx, ccy - 12); ctx.lineTo(ccx + 4, ccy); ctx.lineTo(ccx - 4, ccy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', ccx, ccy - 16);
  const sx = (x) => mx + 12 + (x / W) * (mw - 24);
  const sy = (y) => my + 34 + (y / H) * (mh - 66);
  for (const link of CAUSEWAYS) {
    const A = ISLANDS[link.a], B = ISLANDS[link.b];
    const drowned = st.tide > link.deck;
    ctx.strokeStyle = drowned ? '#ff5a4d' : '#ffd76a'; ctx.lineWidth = drowned ? 1.8 : 2.4;
    ctx.setLineDash(drowned ? [4, 3] : []);
    ctx.beginPath(); ctx.moveTo(sx(A.x), sy(A.y)); ctx.lineTo(sx(B.x), sy(B.y)); ctx.stroke(); ctx.setLineDash([]);
  }
  ISLANDS.forEach((isl) => {
    ctx.fillStyle = '#69b45e'; ctx.beginPath(); ctx.ellipse(sx(isl.x), sy(isl.y), isl.r * 2.1, isl.r * 1.35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(sx(isl.x), sy(isl.y - 2), 2.2, 0, Math.PI * 2); ctx.fill();
  });
  for (const r of (st.rivals || [])) {
    ctx.fillStyle = '#c77dff'; ctx.beginPath(); ctx.arc(sx(r.x), sy(r.y), 3.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#c4452c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(sx(st.player.x), sy(st.player.y), 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff5a4d';
  ctx.beginPath(); ctx.arc(sx(st.quest.tx), sy(st.quest.ty), 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11.5px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('YOU', sx(st.player.x) - 30, sy(st.player.y) + 15);
  ctx.fillText('TASK', sx(st.quest.tx) + 8, sy(st.quest.ty) - 6);
  ctx.fillStyle = '#bfe6f2'; ctx.font = '12px Georgia, serif';
  ctx.fillText('gold dry · red drowned · ● rival', mx + 12, my + mh - 9);
}
export function drawDecision(ctx, st) {
  const x = 12, y = 574, w = 1256, h = 134;
  panel(ctx, x, y, w, h, 0.96);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ff5a4d'; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('🌊 THE TIDE TURNED —', x + 20, y + 38);
  ctx.fillStyle = '#ffd76a';
  ctx.fillText('THE ROAD IS A SEA', x + 20, y + 66);
  ctx.fillStyle = '#bfe6f2'; ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillText(`Causeway drowned · hull ${Math.round(st.hull)}% · choose:`, x + 20, y + 90);
  ctx.fillStyle = '#e8f4fa'; ctx.font = '14px Georgia, serif';
  ctx.fillText('WASD · E deliver · V cart/skiff/foot · M atlas · L ledger', x + 20, y + 114);
  DECISIONS.forEach((d, i) => {
    const cx = x + 448 + i * 268, cy = y + 12, cw = 254, ch = 110;
    ctx.fillStyle = 'rgba(255,255,255,.09)'; roundRect(ctx, cx, cy, cw, ch, 12); ctx.fill();
    ctx.strokeStyle = d.color; ctx.lineWidth = 3.5; roundRect(ctx, cx, cy, cw, ch, 12); ctx.stroke();
    ctx.fillStyle = d.color; ctx.beginPath(); ctx.arc(cx + 29, cy + 30, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#07303f'; ctx.font = 'bold 23px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(d.key, cx + 29, cy + 38);
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18.5px Georgia, serif';
    wrap(ctx, d.title, cx + 56, cy + 27, 186, 20);
    ctx.fillStyle = '#d7eef7'; ctx.font = '14px Georgia, serif';
    wrap(ctx, d.body, cx + 14, cy + 70, 226, 16);
    ctx.fillStyle = d.color; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(d.effect, cx + 14, cy + 100);
  });
}
export function drawControls(ctx, st) {
  if (st.decision) return; panel(ctx, 12, 656, 760, 52, 0.85);
  ctx.textAlign = 'left'; ctx.fillStyle = '#e8f4fa'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('WASD / arrows move · click set route · E collect / deliver · V cart ⇄ skiff ⇄ foot · T wait for tide', 24, 680);
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`M atlas (${BREADTH.configs.toLocaleString('en-US')} worlds) · L ledger · ENTER restart · outrace 6 rival couriers`, 24, 701);
}
export function drawToast(ctx, st) {
  if (!st.toast) return;
  ctx.font = 'bold 20px Georgia, serif';
  const w = ctx.measureText(st.toast).width + 44;
  panel(ctx, 640 - w / 2, 82, w, 42, 0.94);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd76a';
  ctx.fillText(st.toast, 640, 110);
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
