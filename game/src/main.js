// main.js — TIDEBOUND ATLAS game state: courier movement on foot / cart /
// skiff, the tide clock, quest chain, decision cards, input and presets.
// Signature mechanic: every tide physically drowns the causeway roads, so
// the route you drove an hour ago becomes a sea you must sail — or race.

import { buildWorld, at, tideLevel, ISLANDS, W, H } from './world.js';
import { isleName, questName, personName, WEATHERS } from './data.js';
import { drawScene } from './render.js';
import { drawBanner, drawTideGauge, drawQuestCard, drawMinimap, drawDecision, drawControls, drawToast } from './panels.js';
import { drawAtlas, drawLedger, drawEnd } from './screens.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const st = {
  screen: 'play', t: 0, day: 1, clock: '07:00', weather: WEATHERS[3],
  world: buildWorld(7), tidePhase: 0.08, tide: 0, tideRising: true,
  player: { x: 20, y: 31, mode: 'cart', moving: false },
  cam: { x: 20, y: 31 }, cargo: 0, delivered: 0, score: 0, hull: 100, relics: 0,
  quest: null, route: null, decision: false, toast: '', toastUntil: 0,
  sel: { isle: 4, tide: 4, weather: 3 }, won: false, dusk: 0,
  npcs: [], animals: [], boats: [], keys: new Set(), waypoint: null, frozen: !!shot,
};

function makeQuest(n) {
  const from = ISLANDS[n % 12], to = ISLANDS[(n * 5 + 3) % 12];
  return {
    title: ['Carry the tide-seeds','Ferry the harbour mail','Deliver the storm glass','Escort the seed merchant'][n % 4] + ' to ' + isleName((n * 5 + 3) % 12), from: isleName(n % 12), to: isleName((n * 5 + 3) % 12),
    fx: from.x, fy: from.y - 2, tx: to.x, ty: to.y - 2,
  };
}
function routeTo(tx, ty) {
  // Sampled straight route; flooded causeway segments paint red in render.
  const pts = [], steps = 26;
  for (let i = 0; i <= steps; i++) pts.push({ x: st.player.x + (tx - st.player.x) * i / steps, y: st.player.y + (ty - st.player.y) * i / steps });
  return pts;
}
function refreshRoute() {
  const q = st.quest;
  st.route = routeTo(st.cargo > 0 ? q.tx : q.fx, st.cargo > 0 ? q.ty : q.fy);
}
function toast(msg) { st.toast = msg; st.toastUntil = st.t + 3.2; }
function spawnActors() {
  st.npcs = Array.from({ length: 14 }, (_, i) => {
    const isl = ISLANDS[i % 12];
    return { x: isl.x + Math.sin(i * 2.4) * 3, y: isl.y + Math.cos(i * 1.9) * 2.4, v: i, name: personName(i * 5).split(' the')[0], moving: i % 3 !== 0, a: i };
  });
  st.animals = Array.from({ length: 10 }, (_, i) => {
    const isl = ISLANDS[(i * 3 + 1) % 12];
    return { x: isl.x + Math.cos(i * 3.1) * 4.5, y: isl.y + Math.sin(i * 2.2) * 3.4, v: i };
  });
  st.boats = Array.from({ length: 6 }, (_, i) => ({
    x: 8 + i * 11, y: i % 2 ? 40 : 19, v: i, sail: ['#f7ecd4', '#ffd76a', '#bfe6f2'][i % 3],
  }));
}
function reset(seed = 7) {
  st.world = buildWorld(seed);
  st.player = { x: 20.5, y: 30.5, mode: 'cart', moving: false };
  st.cam = { x: 21, y: 30 }; st.cargo = 3; st.delivered = 2; st.score = 340;
  st.hull = 86; st.relics = 2; st.day = 1; st.tidePhase = 0.90; st.decision = false;
  st.quest = makeQuest(2); spawnActors(); refreshRoute();
}
reset();

// ---- Screenshot presets: real game states, frozen for the camera. ----
if (shot === 'tide') {
  // Cover: tide just turned, causeway drowning under the cart, decision card.
  st.t = 12.4; st.tidePhase = 0.015; st.player = { x: 20.5, y: 30.5, mode: 'cart', moving: false };
  st.cam = { x: 23.2, y: 28.4 }; st.decision = true; st.cargo = 3; refreshRoute();
  st.toast = 'The road behind you is already a sea!';
} else if (shot === 'atlas') { st.screen = 'atlas'; st.t = 8; st.tidePhase = 0.02; }
else if (shot === 'ledger') { st.screen = 'ledger'; st.t = 8; }
else if (shot === 'end') {
  st.screen = 'end'; st.won = true; st.t = 20; st.delivered = 8; st.score = 1480; st.relics = 5;
  st.player = { x: 38, y: 32, mode: 'cart', moving: false }; st.cam = { x: 38.5, y: 30.5 }; st.tidePhase = 0.80;
}
st.tide = tideLevel(st.tidePhase);
st.tideRising = Math.cos(st.tidePhase * Math.PI * 2) > 0;

function chooseDecision(i) {
  if (!st.decision) return;
  st.decision = false; ensureAudio();
  if (i === 0) { st.score += 120; st.hull -= 12; st.player.mode = 'cart'; toast('You raced the flood — +120 pts, hull battered!'); sfx.splash(); }
  if (i === 1) { st.score += 80; st.player.mode = 'boat'; toast('Skiff launched over the drowned road — +80 pts'); sfx.bell(); }
  if (i === 2) { st.score += 40; st.hull = Math.min(100, st.hull + 30); st.tidePhase += 0.16; toast('Camped at the gate, cart mended — +40 pts'); sfx.pickup(); }
  if (st.hull <= 0) endGame(false);
}
function endGame(won) { st.won = won; st.screen = 'end'; if (won) sfx.deliver(); }
function interact() {
  const q = st.quest, p = st.player;
  if (st.cargo === 0 && Math.hypot(p.x - q.fx, p.y - q.fy) < 3.2) {
    st.cargo = 3; toast(`Collected 3 tide-seeds — deliver to ${q.to}!`); sfx.pickup(); refreshRoute();
  } else if (st.cargo > 0 && Math.hypot(p.x - q.tx, p.y - q.ty) < 3.2) {
    st.cargo = 0; st.delivered++; st.score += 160; sfx.deliver();
    if (st.delivered >= 8) return endGame(true);
    st.quest = makeQuest(st.delivered + 2);
    toast(`Delivered! ${st.delivered}/8 — next task on the card`); refreshRoute();
  } else toast(st.cargo > 0 ? `Sail/drive to the red flag at ${q.to}` : `Collect the seeds at ${q.from} (E)`);
}

addEventListener('keydown', (e) => {
  ensureAudio();
  const k = e.key.toLowerCase();
  st.keys.add(k);
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  if (k === '7') chooseDecision(0);
  if (k === '8') chooseDecision(1);
  if (k === '9') chooseDecision(2);
  if (k === 'e') interact();
  if (k === 'v') {
    st.player.mode = st.player.mode === 'boat' ? 'cart' : st.player.mode === 'cart' ? 'foot' : 'boat';
    toast(`Now travelling by ${st.player.mode === 'boat' ? 'skiff ⛵' : st.player.mode === 'cart' ? 'causeway cart 🛒' : 'foot 👣'}`);
  }
  if (k === 't') { st.tidePhase += 0.09; toast('You wait — the tide turns…'); sfx.bell(); }
  if (k === 'm') st.screen = st.screen === 'atlas' ? 'play' : 'atlas';
  if (k === 'l') st.screen = st.screen === 'ledger' ? 'play' : 'ledger';
  if (k === 'enter') {
    if (st.screen === 'atlas') { reset(st.sel.isle * 31 + st.sel.tide * 7 + st.sel.weather); st.screen = 'play'; toast('A new world — new roads, same hungry tide'); }
    else { reset(7 + st.day); st.screen = 'play'; }
  }
  if (st.screen === 'atlas') {
    if (k === 'arrowright') st.sel.isle = (st.sel.isle + 1) % 24;
    if (k === 'arrowdown') st.sel.tide = (st.sel.tide + 1) % 18;
    if (k === 'arrowleft') st.sel.weather = (st.sel.weather + 1) % 12;
  }
});
addEventListener('keyup', (e) => st.keys.delete(e.key.toLowerCase()));
canvas.addEventListener('click', (e) => {
  ensureAudio();
  const r = canvas.getBoundingClientRect();
  const cx = (e.clientX - r.left) * 1280 / r.width, cy = (e.clientY - r.top) * 720 / r.height;
  if (st.decision && cy > 534 && cy < 632) {
    const i = Math.floor((cx - 628) / 214);
    if (i >= 0 && i < 3) return chooseDecision(i);
  }
  if (st.screen !== 'play') return;
  // Click-to-route: convert screen offset to an isometric world waypoint.
  const dx = cx - 640, dy = cy - 400;
  st.waypoint = {
    x: Math.max(1, Math.min(W - 2, st.cam.x + (dx / 32 + dy / 16) / 2)),
    y: Math.max(1, Math.min(H - 2, st.cam.y + (dy / 16 - dx / 32) / 2)),
  };
  st.route = routeTo(st.waypoint.x, st.waypoint.y);
});

let last = performance.now(), prevTide = st.tide;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!st.frozen) update(dt);
  draw();
  requestAnimationFrame(frame);
}
function update(dt) {
  st.t += dt;
  st.tidePhase = (st.tidePhase + dt / 95) % 1; // a full tide every 95 seconds
  st.tide = tideLevel(st.tidePhase);
  st.tideRising = Math.cos(st.tidePhase * Math.PI * 2) > 0;
  const mins = 420 + st.t * 2;
  st.clock = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(Math.floor(mins % 60)).padStart(2, '0')}`;
  // The signature event: the causeway under you drowns -> decision card.
  const here = at(st.world, st.player.x, st.player.y);
  if (!st.decision && st.screen === 'play' && prevTide <= 0.25 && st.tide > 0.25 && here.kind === 6) {
    st.decision = true; sfx.bell(); toast('🌊 The tide turned — your road is a sea!');
  }
  prevTide = st.tide;
  if (st.toast && st.t > st.toastUntil && !shot) st.toast = '';

  const p = st.player;
  let mx = 0, my = 0;
  if (st.keys.has('w') || st.keys.has('arrowup')) { mx -= 1; my -= 1; }
  if (st.keys.has('s') || st.keys.has('arrowdown')) { mx += 1; my += 1; }
  if (st.keys.has('a') || st.keys.has('arrowleft')) { mx -= 1; my += 1; }
  if (st.keys.has('d') || st.keys.has('arrowright')) { mx += 1; my -= 1; }
  if (!mx && !my && st.waypoint) {
    const dx = st.waypoint.x - p.x, dy = st.waypoint.y - p.y;
    if (Math.hypot(dx, dy) < 0.4) st.waypoint = null; else { mx = dx; my = dy; }
  }
  p.moving = !!(mx || my);
  if (p.moving && st.screen === 'play' && !st.decision) {
    const len = Math.hypot(mx, my), speed = p.mode === 'boat' ? 4.6 : p.mode === 'cart' ? 5.4 : 3.6;
    const nx = Math.max(1, Math.min(W - 2, p.x + mx / len * speed * dt));
    const ny = Math.max(1, Math.min(H - 2, p.y + my / len * speed * dt));
    const dest = at(st.world, nx, ny), flooded = dest.elev < st.tide;
    if (p.mode === 'boat' || !flooded || dest.elev > st.tide - 0.35) { p.x = nx; p.y = ny; }
    if (flooded && p.mode !== 'boat') { // wading a drowned road costs hull
      st.hull -= dt * 6; if (Math.random() < dt * 2) sfx.splash();
      if (st.hull <= 0) endGame(false);
    }
    if (p.mode === 'boat' && !flooded && dest.elev > 0.8) toast('Too shallow — press V for the cart');
  }
  st.cam.x += (p.x - st.cam.x) * Math.min(1, dt * 3);
  st.cam.y += (p.y - st.cam.y) * Math.min(1, dt * 3);
  for (const n of st.npcs) if (n.moving) { n.a += dt * 0.25; n.x += Math.cos(n.a) * dt * 0.7; n.y += Math.sin(n.a) * dt * 0.5; }
  for (const b of st.boats) { b.x += dt * 0.55; if (b.x > W - 4) b.x = 4; b.y += Math.sin(st.t * 0.4 + b.v) * dt * 0.25; }
}
function draw() {
  if (st.screen === 'atlas') return drawAtlas(ctx, st);
  if (st.screen === 'ledger') return drawLedger(ctx, st);
  if (st.screen === 'end') return drawEnd(ctx, st);
  drawScene(ctx, st);
  drawBanner(ctx, st); drawTideGauge(ctx, st); drawQuestCard(ctx, st);
  drawMinimap(ctx, st); drawControls(ctx, st); drawToast(ctx, st);
  if (st.decision) drawDecision(ctx, st);
}
draw();
requestAnimationFrame(frame);
// Test hook for automated playtests (harmless in the shipped game).
window.__tidebound = st;
