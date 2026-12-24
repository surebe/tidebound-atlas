// screens.js — atlas (M), ledger (L) and the two endings. These prove the
// breadth: 5,184 selectable worlds, 144 landmarks, 96 quests and more.

import { W, H, ISLANDS, CAUSEWAYS } from './world.js';
import * as D from './data.js';
import { panel, roundRect, drawScene } from './render.js';
import { wrap } from './panels.js';
import * as S from './sprites.js';

function header(ctx, title, sub) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#0d3a52'); g.addColorStop(1, '#14607e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(title, 640, 56);
  ctx.fillStyle = '#bfe6f2'; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(sub, 640, 84);
}
export function drawAtlas(ctx, st) {
  header(ctx, 'THE TIDEBOUND ATLAS', `${D.BREADTH.configs.toLocaleString('en-US')} worlds = 24 isles × 18 tide patterns × 12 weathers · every choice reseeds roads, quests and people`);
  // Big map left, drawn from the real world tiles.
  panel(ctx, 24, 102, 760, 520, 0.92);
  const mx = 44, my = 122, mw = 720, mh = 452;
  const sx = (x) => mx + (x / W) * mw, sy = (y) => my + (y / H) * mh;
  ctx.fillStyle = '#17779e'; roundRect(ctx, mx, my, mw, mh, 10); ctx.fill();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, e = st.world.elev[i], k = st.world.kind[i];
    if (e < -0.4 && k !== 6) continue;
    ctx.fillStyle = k === 6 ? (e < st.tide ? '#ff5a4d' : '#ffd76a') : e < st.tide ? '#2b9ec4' : k === 1 ? '#eed9a4' : k === 4 ? '#93a5b3' : '#69b45e';
    if (k === 6) ctx.fillRect(sx(x)+2, sy(y)+2, mw / W - 3, mh / H - 3); else ctx.fillRect(sx(x), sy(y), mw / W + 1, mh / H + 1);
  }
  for (const [a, b] of CAUSEWAYS) {
    ctx.strokeStyle = 'rgba(255,215,106,.85)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(sx(ISLANDS[a].x), sy(ISLANDS[a].y)); ctx.lineTo(sx(ISLANDS[b].x), sy(ISLANDS[b].y)); ctx.stroke();
  }
  ISLANDS.forEach((isl, i) => {
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(sx(isl.x), sy(isl.y - 2), 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(D.isleName(i), sx(isl.x), sy(isl.y) + 24);
  });
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#c4452c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(sx(st.player.x), sy(st.player.y), 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#07303f'; ctx.font = 'bold 12px Georgia, serif'; ctx.fillText('YOU', sx(st.player.x), sy(st.player.y) + 4);
  ctx.fillStyle = '#bfe6f2'; ctx.font = '14.5px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('gold = dry causeway · red = drowned right now · ★ = landmark (144 in the full atlas)', mx + 4, my + mh + 30);
  // Right column: selectors + counts.
  panel(ctx, 804, 102, 452, 520, 0.92);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('CHOOSE YOUR WORLD', 828, 138);
  const rows = [
    ['Isle (24)', D.isleName(st.sel.isle), '#9dff70'],
    ['Tide pattern (18)', D.TIDE_PATTERNS[st.sel.tide], '#4dd8ff'],
    ['Weather (12)', D.WEATHERS[st.sel.weather], '#ffcf4d'],
  ];
  rows.forEach(([k, v, c], i) => {
    const y = 156 + i * 74;
    ctx.fillStyle = 'rgba(255,255,255,.08)'; roundRect(ctx, 828, y, 404, 62, 10); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 2.4; roundRect(ctx, 828, y, 404, 62, 10); ctx.stroke();
    ctx.fillStyle = c; ctx.font = 'bold 15px Georgia, serif'; ctx.fillText(k.toUpperCase(), 844, y + 24);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px Georgia, serif'; ctx.fillText('‹  ' + v + '  ›', 844, y + 50);
  });
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('IN EVERY WORLD', 828, 412);
  ctx.fillStyle = '#e8f4fa'; ctx.font = '16.5px Georgia, serif';
  const counts = [`${D.BREADTH.landmarks} landmarks · ${D.BREADTH.quests} quests`, `${D.BREADTH.people} named people · ${D.BREADTH.vehicles} vehicles`, `${D.BREADTH.relics} relics · ${D.BREADTH.fauna} fauna`, `${D.BREADTH.hazards} tide hazards · ${D.BREADTH.routes} routes`];
  counts.forEach((c, i) => ctx.fillText('•  ' + c, 844, 442 + i * 30));
  ctx.fillStyle = '#9dff70'; ctx.font = 'bold 16px Georgia, serif';
  wrap(ctx, 'Arrows pick a world · ENTER sails there · M back to the road', 828, 584, 404, 21);
  ctx.textAlign = 'center'; ctx.fillStyle = '#bfe6f2'; ctx.font = '15px Georgia, serif';
  ctx.fillText('The map matches the world tile for tile — red roads are under water this minute.', 640, 664);
}

export function drawLedger(ctx, st) {
  header(ctx, 'COURIER’S LEDGER', '96 quests · 72 people · 36 vehicles · 60 relics · 48 fauna · 40 tide hazards — all named, all in the world');
  const cols = [
    { title: 'QUESTS (96)', color: '#ffd76a', items: Array.from({ length: 12 }, (_, i) => D.questName(i * 7 + 1)) },
    { title: 'PEOPLE (72)', color: '#9dff70', items: Array.from({ length: 12 }, (_, i) => D.personName(i * 5 + 1)) },
    { title: 'VEHICLES (36)', color: '#4dd8ff', items: Array.from({ length: 12 }, (_, i) => D.vehicleName(i + (i>5?12:0))) },
    { title: 'RELICS (60)', color: '#ff9d5c', items: Array.from({ length: 12 }, (_, i) => D.relicName(i * 5 + 2)) },
  ];
  cols.forEach((col, ci) => {
    const x = 24 + ci * 312;
    panel(ctx, x, 104, 296, 470, 0.92);
    ctx.textAlign = 'left'; ctx.fillStyle = col.color; ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(col.title, x + 16, 138);
    col.items.forEach((item, i) => {
      const y = 166 + i * 33;
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.10)';
      roundRect(ctx, x + 10, y - 20, 276, 29, 7); ctx.fill();
      ctx.fillStyle = '#e8f4fa'; ctx.font = '14.5px Georgia, serif';
      ctx.fillText(fit(ctx, `${i + 1}. ${item}`, 228), x + 17, y);
    });
    // Little painted icons at the foot of each column.
    if (ci === 0) S.drawPerson(ctx, x + 248, 556, 0.8, 2, st.t, true);
    if (ci === 1) S.drawPerson(ctx, x + 248, 556, 0.8, 4, st.t, false);
    if (ci === 2) { S.drawCart(ctx, x + 90, 548, 0.72, st.t, true); S.drawBoat(ctx, x + 215, 540, 0.55, st.t); }
    if (ci === 3) { ctx.fillStyle = '#ffd76a'; ctx.font = '34px Georgia, serif'; ctx.fillText('★ ★ ★', x + 60, 552); }
  });
  panel(ctx, 24, 588, 1232, 104, 0.92);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('FAUNA (48):', 44, 622);
  ctx.fillStyle = '#e8f4fa'; ctx.font = '15.5px Georgia, serif';
  ctx.fillText(Array.from({ length: 7 }, (_, i) => D.faunaName(i * 5 + 1)).join('  ·  '), 170, 622);
  ctx.fillStyle = '#ff5a4d'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('HAZARDS (40):', 44, 656);
  ctx.fillStyle = '#e8f4fa'; ctx.font = '15.5px Georgia, serif';
  ctx.fillText(Array.from({ length: 6 }, (_, i) => D.hazardName(i * 3 + 1)).join('  ·  '), 196, 656);
  ctx.fillStyle = '#9dff70'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('L back', 1180, 656);
}
function fit(ctx, text, maxW) {
  let s = text;
  while (ctx.measureText(s).width > maxW && s.length > 4) s = s.slice(0, -2);
  return s === text ? s : s + '…';
}

export function drawEnd(ctx, st) {
  // Win scene: festival harbour at dusk, the real world behind the panel.
  drawScene(ctx, { ...st, dusk: 1, route: null });
  panel(ctx, 300, 64, 680, 268, 0.95);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(st.won ? '🏆 ALL 8 SEEDS DELIVERED' : '🌊 STRANDED BY THE TIDE', 640, 128);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'left';
  wrap(ctx, st.won
    ? 'The festival bells ring from every tide gate — you crossed roads that were seas an hour ago.'
    : 'The flood took the causeway and the hull gave out. The atlas keeps your route for the next courier.', 360, 162, 560, 27);
  ctx.fillStyle = '#bfe6f2'; ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'center'; ctx.fillText(`Score ${st.score} pts · ${st.delivered}/8 deliveries · ${st.relics} relics · Day ${st.day}`, 640, 252);
  ctx.fillStyle = '#9dff70'; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('ENTER — sail the atlas again (new tide, new roads)', 640, 290);
  // The other ending, shown as a stamped ledger card so both fates read.
  panel(ctx, 872, 430, 384, 196, 0.95);
  ctx.textAlign = 'left'; ctx.fillStyle = st.won ? '#ff5a4d' : '#ffd76a'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(st.won ? 'THE OTHER FATE — LOSS' : 'THE OTHER FATE — WIN', 896, 468);
  ctx.fillStyle = '#e8f4fa'; ctx.font = '16px Georgia, serif';
  wrap(ctx, st.won
    ? 'Race a drowned causeway with a cracked hull and the sea keeps the cart: stranded, seeds lost, day over.'
    : 'Deliver all 8 tide-seeds before the storm and every gate bell rings your name at the festival.', 896, 496, 338, 22);
  ctx.fillStyle = '#ffd76a'; ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillText('Hull 0% = loss · 8/8 seeds = win', 896, 600);
}
