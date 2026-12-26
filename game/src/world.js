// world.js — the archipelago itself: 24 named isles, their heightfield,
// causeways (low roads that drown, high stone bridges that stay dry),
// 144 landmarks (6 per isle), towns and the tide that redraws every route.
//
// Scatter placement (trees, houses, landmark posts) uses a Poisson-disc
// style dart-throwing pass written from first principles for this game:
// candidate points are accepted only if no accepted point sits within a
// minimum radius (checked through a spatial hash), so the isles read dense
// and natural instead of clumped on a tile grid. See notes/GITHUB-TOOL.md.

import { isleName, landmarkName, landmarkKind } from './data.js';

export const W = 84, H = 56;           // tiles
export const TILE_W = 64, TILE_H = 32; // isometric diamond

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Poisson-disc style scatter: jittered candidates + minimum-distance test.
export function scatter(rnd, candidates, minDist, limit) {
  const cell = minDist, grid = new Map(), accepted = [];
  const key = (x, y) => Math.floor(x / cell) + ',' + Math.floor(y / cell);
  const shuffled = candidates.slice();
  for (let i = shuffled.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
  for (const c of shuffled) {
    if (accepted.length >= limit) break;
    let ok = true;
    for (let gx = -1; gx <= 1 && ok; gx++) for (let gy = -1; gy <= 1 && ok; gy++) {
      const bucket = grid.get(key(c.x + gx * cell, c.y + gy * cell));
      if (bucket) for (const p of bucket) if (Math.hypot(p.x - c.x, p.y - c.y) < minDist) { ok = false; break; }
    }
    if (!ok) continue;
    accepted.push(c);
    const k = key(c.x, c.y);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(c);
  }
  return accepted;
}

// 24 island centres (6 x 4, jittered); every isle is named in data.js.
export const ISLANDS = [
  { x: 9, y: 10, r: 6.6 }, { x: 23, y: 8, r: 7.1 }, { x: 37, y: 11, r: 6.6 },
  { x: 51, y: 9, r: 7.1 }, { x: 65, y: 11, r: 6.6 }, { x: 78, y: 9, r: 6.1 },
  { x: 11, y: 22, r: 7.1 }, { x: 25, y: 20, r: 6.6 }, { x: 38, y: 23, r: 7.6 },
  { x: 52, y: 21, r: 6.6 }, { x: 66, y: 23, r: 7.1 }, { x: 77, y: 21, r: 6.6 },
  { x: 9, y: 34, r: 7.1 }, { x: 24, y: 36, r: 6.6 }, { x: 37, y: 33, r: 7.6 },
  { x: 51, y: 35, r: 7.1 }, { x: 65, y: 33, r: 6.6 }, { x: 78, y: 35, r: 6.1 },
  { x: 12, y: 46, r: 6.6 }, { x: 26, y: 44, r: 7.1 }, { x: 39, y: 47, r: 6.6 },
  { x: 53, y: 45, r: 7.1 }, { x: 66, y: 47, r: 6.6 }, { x: 77, y: 45, r: 6.1 },
];
// Causeway links: rows + columns + diagonals. Each link has a deck height:
// low roads (0.25) drown at flood; high stone bridges (0.95) stay dry, so
// at any tide the map honestly shows a mix of gold-dry and red-drowned.
function buildCauseways() {
  const links = [];
  const add = (a, b) => { if (!links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) links.push({ a, b, deck: ((a * 3 + b) % 3 === 0) ? 0.95 : 0.25 }); };
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) add(r * 6 + c, r * 6 + c + 1);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) add(r * 6 + c, (r + 1) * 6 + c);
  for (const [a, b] of [[0,7],[2,9],[4,11],[7,14],[9,16],[13,20],[15,22],[17,23],[6,13],[10,17]]) add(a, b);
  return links;
}
export const CAUSEWAYS = buildCauseways();
export const ADJACENT = ISLANDS.map((_, i) => CAUSEWAYS.filter(l => l.a === i || l.b === i).map(l => l.a === i ? l.b : l.a));

export function buildWorld(seed = 7) {
  const rnd = mulberry(seed * 7919 + 13);
  const elev = new Float32Array(W * H);
  const kind = new Uint8Array(W * H); // 0 sea 1 sand 2 grass 3 forest 4 rock 5 town 6 causeway 7 crop
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let e = -2.6;
    for (const isl of ISLANDS) {
      const d = Math.hypot(x - isl.x, (y - isl.y) * 1.25);
      e = Math.max(e, 3.4 * Math.exp(-(d * d) / (isl.r * isl.r * 0.55)) - 0.9 + Math.sin(x * 0.7 + y * 1.3) * 0.14);
    }
    elev[y * W + x] = e;
  }
  // Causeways at their deck height — low decks drown, high bridges hold.
  const cause = new Set();
  for (const link of CAUSEWAYS) {
    const A = ISLANDS[link.a], B = ISLANDS[link.b], steps = 64;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, x = Math.round(A.x + (B.x - A.x) * t), y = Math.round(A.y + (B.y - A.y) * t);
      for (const [dx, dy] of [[0,0],[1,0],[0,1]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const i = yy * W + xx;
        if (elev[i] < link.deck + 0.3) { elev[i] = Math.max(elev[i], link.deck); cause.add(i); }
      }
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, e = elev[i], r = rnd();
    if (cause.has(i) && e < 1.1) kind[i] = 6;
    else if (e < 0.05) kind[i] = 0;
    else if (e < 0.45) kind[i] = 1;
    else if (e > 2.15) kind[i] = 4;
    else if (r < 0.20) kind[i] = 3;
    else if (r < 0.30) kind[i] = 7;
    else kind[i] = 2;
  }
  const objects = [];
  // Poisson-disc scatter of trees/palms/rocks/crops over suitable land:
  // dense and even, never clumped, never on a causeway.
  const cand = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (kind[i] >= 2 && kind[i] !== 6) cand.push({ x: x + rnd() * 0.8, y: y + rnd() * 0.8, kind: kind[i] });
  }
  for (const c of scatter(rnd, cand, 1.55, 620)) {
    if (c.kind === 3) objects.push({ x: c.x, y: c.y, type: 'tree', v: (rnd() * 4) | 0, s: 0.8 + rnd() * 0.65 });
    else if (c.kind === 7) objects.push({ x: c.x, y: c.y, type: 'crop', v: (rnd() * 3) | 0, s: 1 });
    else if (c.kind === 4) objects.push({ x: c.x, y: c.y, type: 'rock', v: (rnd() * 3) | 0, s: 0.7 + rnd() * 0.8 });
    else if (rnd() < 0.30) objects.push({ x: c.x, y: c.y, type: 'tree', v: (rnd() * 4) | 0, s: 0.7 + rnd() * 0.5 });
  }
  const palmCand = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++)
    if (kind[y * W + x] === 1) palmCand.push({ x: x + rnd() * 0.6, y: y + rnd() * 0.6 });
  for (const c of scatter(rnd, palmCand, 2.1, 90))
    objects.push({ x: c.x, y: c.y, type: 'palm', v: (rnd() * 3) | 0, s: 0.85 + rnd() * 0.45 });
  // Towns + the 6 landmarks of every isle (144 total): one great landmark
  // sprite per isle plus five smaller named landmark posts around it.
  const landmarks = [];
  ISLANDS.forEach((isl, idx) => {
    const houseCand = [];
    for (let n = 0; n < 26; n++) {
      const a = rnd() * Math.PI * 2, d = 1.4 + rnd() * 3.2;
      const x = isl.x + Math.cos(a) * d, y = isl.y + Math.sin(a) * d * 0.8;
      const xi = Math.round(x), yi = Math.round(y);
      if (xi > 1 && yi > 1 && xi < W - 1 && yi < H - 1 && elev[yi * W + xi] > 0.55 && kind[yi * W + xi] !== 6)
        houseCand.push({ x, y });
    }
    for (const c of scatter(rnd, houseCand, 1.7, 8)) {
      kind[Math.round(c.y) * W + Math.round(c.x)] = 5;
      objects.push({ x: c.x, y: c.y, type: 'house', v: (rnd() * 5) | 0, s: 0.8 + rnd() * 0.45 });
    }
    for (let tier = 0; tier < 6; tier++) {
      const li = idx + tier * 24;
      const a = tier * 1.13 + idx * 0.7, d = tier === 0 ? 0 : 2.6 + (tier % 3) * 0.9;
      const lx = isl.x + Math.cos(a) * d + (tier === 0 ? (idx % 3) - 1 : 0);
      const ly = isl.y + Math.sin(a) * d * 0.75 + (tier === 0 ? -2 : 0);
      landmarks.push({ x: lx, y: ly, name: landmarkName(li), kind: landmarkKind(li), isle: isleName(idx) });
      if (tier === 0) objects.push({ x: lx, y: ly, type: 'landmark', v: [0,6,2,1,3,4][idx % 6], s: 1.3, name: landmarkName(li) });
      else objects.push({ x: lx, y: ly, type: 'post', v: tier, s: 0.9, name: landmarkName(li) });
    }
    objects.push({ x: isl.x + 3, y: isl.y + 2, type: 'gate', v: idx % 3, s: 1.15 });
  });
  let lampN = 0;
  for (const i of cause) if ((lampN++ % 11) === 0) objects.push({ x: i % W, y: (i / W) | 0, type: lampN % 22 === 0 ? 'flag' : 'lamp', v: lampN % 4, s: 1 });
  return { elev, kind, cause, objects, landmarks, seed };
}

export const at = (world, x, y) => {
  const xi = Math.max(0, Math.min(W - 1, Math.round(x))), yi = Math.max(0, Math.min(H - 1, Math.round(y)));
  return { elev: world.elev[yi * W + xi], kind: world.kind[yi * W + xi] };
};
// Tide level in elevation units: ebb -0.5 (all decks dry) .. flood 1.15
// (low roads drowned, high bridges at 0.95 drown only near king tide).
export const tideLevel = (phase) => 0.32 + Math.sin(phase * Math.PI * 2) * 0.83;
export const isFlooded = (world, x, y, tide) => at(world, x, y).elev < tide;
export const isoX = (x, y) => (x - y) * TILE_W / 2;
export const isoY = (x, y, elev = 0) => (x + y) * TILE_H / 2 - elev * 13;
