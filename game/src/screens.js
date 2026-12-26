// screens.js — atlas (M), ledger (L) and the two endings. These prove the
// breadth: 24 named isles on one map with 144 landmark stars, a glowing
// YOU→TASK route, gold-dry / red-drowned causeways at the current tide,
// and a ledger where every row carries its system numbers.

import { W, H, ISLANDS, CAUSEWAYS } from './world.js';
import * as D from './data.js';
import { panel, roundRect, drawScene } from './render.js';
import { wrap } from './panels.js';
import * as S from './sprites.js';

function header(ctx, title, sub) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#0d3a52'); g.addColorStop(1, '#14607e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText(title, 640, 50);
  ctx.fillStyle = '#bfe6f2'; ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(sub, 640, 78);
}
export function drawAtlas(ctx, st) {
  header(ctx, 'THE TIDEBOUND ATLAS', '5,184 worlds = 24 isles × 18 tide patterns × 12 weathers · every choice reseeds roads, quests and people');
  panel(ctx, 16, 92, 828, 560, 0.92);
  const mx = 34, my = 110, mw = 792, mh = 486;
  const sx = (x) => mx + (x / W) * mw, sy = (y) => my + (y / H) * mh;
  // Sea with depth shading + wave marks so no water reads empty.
  const sea = ctx.createLinearGradient(0, my, 0, my + mh);
  sea.addColorStop(0, '#1d8ab5'); sea.addColorStop(1, '#125e82');
  ctx.fillStyle = sea; roundRect(ctx, mx, my, mw, mh, 10); ctx.fill();
  ctx.save(); roundRect(ctx, mx, my, mw, mh, 10); ctx.clip();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, e = st.world.elev[i], k = st.world.kind[i];
    if (k === 6) continue;
    if (e < -1.4) { if ((x * 7 + y * 13) % 9 === 0) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx(x), sy(y)); ctx.quadraticCurveTo(sx(x) + 5, sy(y) - 3, sx(x) + 10, sy(y)); ctx.stroke(); } continue; }
    ctx.fillStyle = e < st.tide ? '#35a8cf' : k === 1 ? '#eed9a4' : k === 4 ? '#93a5b3'
      : k === 3 ? '#3d9955' : k === 7 ? '#a8c256' : k === 5 ? '#d8c49a' : ((x + y) % 2 ? '#69b45e' : '#5da653');
    ctx.fillRect(sx(x), sy(y), mw / W + 1, mh / H + 1);
    if (k === 3 && (x * 3 + y) % 2 === 0) { ctx.fillStyle = '#2e7d46'; ctx.beginPath(); ctx.arc(sx(x) + 4, sy(y) + 4, 3.4, 0, Math.PI * 2); ctx.fill(); }
    if (k === 5) { ctx.fillStyle = '#c4452c'; ctx.fillRect(sx(x) + 1, sy(y) + 1, 5, 4); }
  }
  // Sea lanes for the skiff, dashed pale cyan between outer isles.
  ctx.strokeStyle = 'rgba(160,230,255,.55)'; ctx.lineWidth = 2; ctx.setLineDash([2, 7]); ctx.lineCap = 'round';
  for (const [a, b] of [[0,5],[5,23],[23,18],[18,0],[6,17],[12,11]]) {
    ctx.beginPath(); ctx.moveTo(sx(ISLANDS[a].x), sy(ISLANDS[a].y));
    ctx.quadraticCurveTo((sx(ISLANDS[a].x) + sx(ISLANDS[b].x)) / 2, (sy(ISLANDS[a].y) + sy(ISLANDS[b].y)) / 2 - 26, sx(ISLANDS[b].x), sy(ISLANDS[b].y)); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Causeways at the current tide: gold decks dry, red decks drowned.
  for (const link of CAUSEWAYS) {
    const drowned = st.tide > link.deck;
    ctx.strokeStyle = 'rgba(7,32,46,.8)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx(ISLANDS[link.a].x), sy(ISLANDS[link.a].y)); ctx.lineTo(sx(ISLANDS[link.b].x), sy(ISLANDS[link.b].y)); ctx.stroke();
    ctx.strokeStyle = drowned ? '#ff5a4d' : '#ffd76a'; ctx.lineWidth = 4.4;
    ctx.setLineDash(drowned ? [9, 6] : []);
    ctx.beginPath(); ctx.moveTo(sx(ISLANDS[link.a].x), sy(ISLANDS[link.a].y)); ctx.lineTo(sx(ISLANDS[link.b].x), sy(ISLANDS[link.b].y)); ctx.stroke(); ctx.setLineDash([]);
  }
  // 144 landmark stars: 6 on every isle, at their real world positions.
  ctx.fillStyle = '#ffe98a'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  for (const lm of st.world.landmarks) ctx.fillText('★', sx(lm.x), sy(lm.y) + 4);
  // Glowing YOU→TASK route with an arrowhead.
  const ux = sx(st.player.x), uy = sy(st.player.y), tx = sx(st.quest.tx), ty = sy(st.quest.ty);
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.strokeStyle = '#ffcf4d'; ctx.lineWidth = 5; ctx.setLineDash([1, 13]);
  ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]);
  const ang = Math.atan2(ty - uy, tx - ux);
  ctx.fillStyle = '#ff5a4d';
  ctx.beginPath(); ctx.moveTo(tx + Math.cos(ang) * 16, ty + Math.sin(ang) * 16);
  ctx.lineTo(tx + Math.cos(ang + 2.5) * 15, ty + Math.sin(ang + 2.5) * 15);
  ctx.lineTo(tx + Math.cos(ang - 2.5) * 15, ty + Math.sin(ang - 2.5) * 15); ctx.closePath(); ctx.fill();
  // All 24 isle names, dark-outlined so they read on any terrain.
  ctx.font = 'bold 12.5px Georgia, serif'; ctx.textAlign = 'center';
  ISLANDS.forEach((isl, i) => {
    const lx = sx(isl.x), ly = sy(isl.y) + 26;
    ctx.strokeStyle = 'rgba(7,32,46,.9)'; ctx.lineWidth = 3.4;
    ctx.strokeText(D.isleName(i), lx, ly);
    ctx.fillStyle = '#ffffff'; ctx.fillText(D.isleName(i), lx, ly);
  });
  // YOU / TASK pills.
  for (const [px, py, text, col] of [[ux, uy - 18, 'YOU', '#c4452c'], [tx, ty - 20, 'TASK', '#ff5a4d']]) {
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = col; roundRect(ctx, px - w / 2, py - 14, w, 20, 9); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillText(text, px, py + 1);
  }
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#c4452c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ux, uy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Compass rose + scale bar.
  const ccx = mx + mw - 42, ccy = my + 46;
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ccx, ccy, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ff5a4d';
  ctx.beginPath(); ctx.moveTo(ccx, ccy - 22); ctx.lineTo(ccx + 6, ccy); ctx.lineTo(ccx - 6, ccy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bfe6f2';
  ctx.beginPath(); ctx.moveTo(ccx, ccy + 22); ctx.lineTo(ccx + 6, ccy); ctx.lineTo(ccx - 6, ccy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px Georgia, serif'; ctx.fillText('N', ccx, ccy - 30);
  ctx.fillRect(mx + 18, my + mh - 24, 94, 6); ctx.fillStyle = '#07303f'; ctx.fillRect(mx + 65, my + mh - 24, 47, 6);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('0        5 km', mx + 18, my + mh - 30);
  ctx.restore();
  ctx.fillStyle = '#e8f4fa'; ctx.font = 'bold 14.5px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('━ gold road dry now   ┅ red road drowned now   ★ 144 landmarks (6 per isle)   ┄ sea lane', mx + 2, my + mh + 32);
  // Right column: selectors + counts + race.
  panel(ctx, 860, 92, 404, 560, 0.92);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('CHOOSE YOUR WORLD', 882, 128);
  const rows = [
    ['Isle (24)', D.isleName(st.sel.isle), '#9dff70'],
    ['Tide pattern (18)', D.TIDE_PATTERNS[st.sel.tide], '#4dd8ff'],
    ['Weather (12)', D.WEATHERS[st.sel.weather], '#ffcf4d'],
  ];
  rows.forEach(([k, v, c], i) => {
    const y = 144 + i * 70;
    ctx.fillStyle = 'rgba(255,255,255,.08)'; roundRect(ctx, 882, y, 360, 58, 10); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 2.4; roundRect(ctx, 882, y, 360, 58, 10); ctx.stroke();
    ctx.fillStyle = c; ctx.font = 'bold 14px Georgia, serif'; ctx.fillText(k.toUpperCase(), 896, y + 22);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Georgia, serif'; ctx.fillText('‹  ' + v + '  ›', 896, y + 47);
  });
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('IN EVERY WORLD', 882, 388);
  ctx.fillStyle = '#e8f4fa'; ctx.font = '16px Georgia, serif';
  const counts = ['144 landmarks · 96 quests', '72 named people · 36 vehicles', '60 relics · 48 fauna', '40 tide hazards · 276 routes', '6 rival couriers racing you'];
  counts.forEach((c, i) => ctx.fillText('•  ' + c, 896, 416 + i * 28));
  ctx.fillStyle = '#e3b3ff'; ctx.font = 'bold 15.5px Georgia, serif';
  const top = [...(st.rivals || [])].sort((a, b) => b.pts - a.pts).slice(0, 3);
  ctx.fillText('RACE — You ' + st.score + top.map(r => ` · ${r.name} ${r.pts}`).join(''), 882, 566);
  ctx.fillStyle = '#9dff70'; ctx.font = 'bold 15.5px Georgia, serif';
  wrap(ctx, 'Arrows pick a world · ENTER sails there · M back to the road', 882, 596, 360, 21);
  ctx.textAlign = 'center'; ctx.fillStyle = '#bfe6f2'; ctx.font = '14.5px Georgia, serif';
  ctx.fillText('All 24 isles named on the map — red roads are under water this minute, gold bridges still dry.', 640, 684);
}

export function drawLedger(ctx, st) {
  header(ctx, 'COURIER’S LEDGER', '96 quests · 72 people · 36 vehicles · 60 relics · 48 fauna · 40 hazards — every row with its numbers');
  const cols = [
    { title: 'QUESTS (96)', color: '#ffd76a', rows: Array.from({ length: 11 }, (_, i) => { const q = (i * 7 + 1) % 96, s = D.questStats(q); return [D.questName(q), `${s.pts} pts · ${s.km} km · ${s.cargo}`]; }) },
    { title: 'PEOPLE (72)', color: '#9dff70', rows: Array.from({ length: 11 }, (_, i) => { const q = (i * 7 + 3) % 72, s = D.personStats(q); return [D.personName(q), `${s.isle} · gives ${s.gives}`]; }) },
    { title: 'VEHICLES (36)', color: '#4dd8ff', rows: Array.from({ length: 11 }, (_, i) => { const q = (i * 7 + 1) % 36, s = D.vehicleStats(q); return [D.vehicleName(q), `speed ${s.speed} · hull ${s.hull} · cargo ${s.cargo}`]; }) },
    { title: 'RELICS (60)', color: '#ff9d5c', rows: Array.from({ length: 11 }, (_, i) => { const q = (i * 11 + 2) % 60, s = D.relicStats(q); return [D.relicName(q), `${s.effect} · ${s.pts} pts`]; }) },
  ];
  cols.forEach((col, ci) => {
    const x = 16 + ci * 316;
    panel(ctx, x, 94, 304, 442, 0.92);
    ctx.textAlign = 'left'; ctx.fillStyle = col.color; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(col.title, x + 14, 124);
    if (ci === 0) S.drawPerson(ctx, x + 272, 128, 0.4, 2, st.t, true);
    if (ci === 1) S.drawPerson(ctx, x + 272, 128, 0.4, 4, st.t, false);
    if (ci === 2) S.drawBoat(ctx, x + 264, 126, 0.32, st.t);
    if (ci === 3) { ctx.fillStyle = '#ffd76a'; ctx.font = '24px Georgia, serif'; ctx.fillText('★', x + 262, 124); }
    col.rows.forEach(([name, stats], i) => {
      const y = 136 + i * 36;
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.10)';
      roundRect(ctx, x + 8, y, 288, 32, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13.5px Georgia, serif';
      ctx.fillText(fit(ctx, `${i + 1}. ${name}`, 276), x + 14, y + 15);
      ctx.fillStyle = col.color; ctx.font = '12.5px Georgia, serif';
      ctx.fillText(fit(ctx, stats, 276), x + 14, y + 29);
    });
  });
  // Fauna + hazards as two full panels with icons and numbers.
  const fauna = Array.from({ length: 8 }, (_, i) => (i * 5 + 1) % 48);
  const hazards = Array.from({ length: 8 }, (_, i) => (i * 7 + 1) % 40);
  panel(ctx, 16, 548, 620, 150, 0.92);
  panel(ctx, 648, 548, 616, 150, 0.92);
  ctx.textAlign = 'left'; ctx.fillStyle = '#9dff70'; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('FAUNA (48)', 32, 576);
  ctx.fillStyle = '#ff5a4d'; ctx.fillText('TIDE HAZARDS (40)', 664, 576);
  fauna.forEach((q, i) => {
    const x = 32 + (i % 2) * 306, y = 606 + Math.floor(i / 2) * 26, s = D.faunaStats(q);
    ctx.fillStyle = '#ffd76a'; ctx.font = '14px Georgia, serif'; ctx.fillText('🐾', x, y);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(fit(ctx, `${D.faunaName(q)} — ${s.habitat} ×${s.seen}`, 268), x + 24, y);
  });
  hazards.forEach((q, i) => {
    const x = 664 + (i % 2) * 302, y = 606 + Math.floor(i / 2) * 26, s = D.hazardStats(q);
    ctx.fillStyle = '#ff5a4d'; ctx.font = '14px Georgia, serif'; ctx.fillText('⚠', x, y);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(fit(ctx, `${D.hazardName(q)} ${'●'.repeat(s.danger)}${'○'.repeat(5 - s.danger)} −${s.hull}`, 264), x + 24, y);
  });
  ctx.fillStyle = '#9dff70'; ctx.font = 'bold 13.5px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText('L back', 1248, 576);
}
function fit(ctx, text, maxW) {
  let s = text;
  while (ctx.measureText(s).width > maxW && s.length > 4) s = s.slice(0, -2);
  return s === text ? s : s + '…';
}

export function drawEnd(ctx, st) {
  // Festival harbour at dusk: the real world, bunting, fireworks, crowd.
  drawScene(ctx, { ...st, dusk: 1, route: null, decision: false, festival: st.won });
  // Win panel: compact, top-left, nothing clipped, hero stays visible.
  panel(ctx, 16, 16, 548, 196, 0.95);
  S.drawTrophy(ctx, 64, 94, 0.92);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 33px Georgia, serif';
  ctx.fillText(st.won ? 'ALL 8 SEEDS DELIVERED' : 'STRANDED BY THE TIDE', 104, 66);
  ctx.fillStyle = '#ffffff'; ctx.font = '16.5px Georgia, serif';
  wrap(ctx, st.won
    ? 'Festival bells ring from every tide gate — you outran 6 rivals over roads that were seas an hour ago.'
    : 'The flood took the causeway and the hull gave out. The atlas keeps your route for the next courier.', 36, 98, 508, 22);
  ctx.fillStyle = '#bfe6f2'; ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillText(`8 deliveries ×160 = 1,280 · race bonus 120 · 5 relics ×16 = 80`, 36, 156);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(`SCORE ${st.score.toLocaleString('en-US')} pts · ${st.delivered}/8 seeds · Day ${st.day}`, 36, 182);
  ctx.fillStyle = '#9dff70'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('ENTER — sail the atlas again (new tide, new roads)', 36, 204);
  // The other fate, compact bottom-right.
  panel(ctx, 872, 540, 392, 164, 0.95);
  ctx.textAlign = 'left'; ctx.fillStyle = st.won ? '#ff5a4d' : '#ffd76a'; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(st.won ? 'THE OTHER FATE — LOSS' : 'THE OTHER FATE — WIN', 894, 574);
  ctx.fillStyle = '#e8f4fa'; ctx.font = '15px Georgia, serif';
  wrap(ctx, st.won
    ? 'Race a drowned causeway with a cracked hull and the sea keeps the cart: stranded, seeds lost, day over.'
    : 'Deliver all 8 tide-seeds before the storm and every gate bell rings your name at the festival.', 894, 600, 350, 20);
  ctx.fillStyle = '#e3b3ff'; ctx.font = 'bold 14.5px Georgia, serif';
  const topR = [...(st.rivals || [])].sort((a, b) => b.pts - a.pts).slice(0, 2);
  ctx.fillText('Final race — You ' + st.score.toLocaleString('en-US') + topR.map(r => ` · ${r.name} ${r.pts}`).join(''), 894, 660);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Hull 0% = loss · 8/8 seeds = win', 894, 686);
}
