// world.js — the archipelago itself: island heightfield, drowned causeways,
// landmarks, towns and the tide that physically redraws every route.

import { isleName, landmarkName, LANDMARK_KINDS } from './data.js';

export const W = 76, H = 52;           // tiles
export const TILE_W = 64, TILE_H = 32; // isometric diamond

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// 12 island centres in world tiles; causeways join neighbours in a ring + spokes.
export const ISLANDS = [
  { x: 14, y: 34, r: 9 }, { x: 27, y: 27, r: 8 }, { x: 40, y: 33, r: 9 },
  { x: 53, y: 26, r: 8 }, { x: 64, y: 35, r: 8 }, { x: 20, y: 16, r: 7 },
  { x: 34, y: 12, r: 8 }, { x: 48, y: 15, r: 7 }, { x: 61, y: 13, r: 7 },
  { x: 10, y: 12, r: 6 }, { x: 38, y: 43, r: 7 }, { x: 58, y: 44, r: 6 },
];
export const CAUSEWAYS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[1,6],[2,7],[3,8],[5,9],[2,10],[4,11],[10,11],[0,10],[6,2],[8,4]];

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
  // Causeways: low stone roads at elevation ~0.25 — dry at ebb, drowned at flood.
  const cause = new Set();
  for (const [a, b] of CAUSEWAYS) {
    const A = ISLANDS[a], B = ISLANDS[b], steps = 60;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps, x = Math.round(A.x + (B.x - A.x) * t), y = Math.round(A.y + (B.y - A.y) * t);
      for (const [dx, dy] of [[0,0],[1,0],[0,1]]) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const i = yy * W + xx;
        if (elev[i] < 0.55) { elev[i] = Math.max(elev[i], 0.25); cause.add(i); }
      }
    }
  }
  const objects = []; // {x,y,type,variant,scale}
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, e = elev[i], r = rnd();
    if (cause.has(i) && e < 0.8) kind[i] = 6;
    else if (e < 0.05) kind[i] = 0;
    else if (e < 0.45) kind[i] = 1;
    else if (e > 2.15) kind[i] = 4;
    else if (r < 0.16) kind[i] = 3;
    else if (r < 0.24) kind[i] = 7;
    else kind[i] = 2;
    if (kind[i] === 3 && r < 0.75) objects.push({ x: x + rnd() * 0.7, y: y + rnd() * 0.7, type: 'tree', v: (rnd() * 4) | 0, s: 0.8 + rnd() * 0.7 });
    else if (kind[i] === 2 && r > 0.93) objects.push({ x, y, type: 'rock', v: (rnd() * 3) | 0, s: 0.7 + rnd() });
    else if (kind[i] === 1 && r > 0.9) objects.push({ x, y, type: 'palm', v: (rnd() * 3) | 0, s: 0.9 + rnd() * 0.5 });
    else if (kind[i] === 7 && r > 0.8) objects.push({ x, y, type: 'crop', v: (rnd() * 3) | 0, s: 1 });
  }
  // Towns: house clusters near each island centre; landmarks on high ground.
  const landmarks = [];
  ISLANDS.forEach((isl, idx) => {
    for (let n = 0; n < 9; n++) {
      const a = rnd() * Math.PI * 2, d = 1.6 + rnd() * 3.4;
      const x = Math.round(isl.x + Math.cos(a) * d), y = Math.round(isl.y + Math.sin(a) * d * 0.8);
      if (x > 1 && y > 1 && x < W - 1 && y < H - 1 && elev[y * W + x] > 0.5) {
        kind[y * W + x] = 5;
        objects.push({ x: x + rnd() * 0.4, y: y + rnd() * 0.4, type: 'house', v: (rnd() * 5) | 0, s: 0.85 + rnd() * 0.5 });
      }
    }
    const lx = isl.x + (idx % 3) - 1, ly = isl.y - 2;
    landmarks.push({ x: lx, y: ly, name: landmarkName(idx), kind: LANDMARK_KINDS[idx % 12], isle: isleName(idx) });
    objects.push({ x: lx, y: ly, type: 'landmark', v: [0,6,2,1,3,4,5,5,2,3,4,5][idx % 12], s: 1.35, name: landmarkName(idx) });
    // Tide gates where causeways leave the island.
    objects.push({ x: isl.x + 3, y: isl.y + 2, type: 'gate', v: idx % 3, s: 1.25 });
  });
  // Lamps + flags along causeways so the drowned road reads at a glance.
  let lampN = 0;
  for (const i of cause) if ((lampN++ % 9) === 0) objects.push({ x: i % W, y: (i / W) | 0, type: lampN % 18 === 0 ? 'flag' : 'lamp', v: lampN % 4, s: 1 });
  return { elev, kind, cause, objects, landmarks, seed };
}

export const at = (world, x, y) => {
  const xi = Math.max(0, Math.min(W - 1, Math.round(x))), yi = Math.max(0, Math.min(H - 1, Math.round(y)));
  return { elev: world.elev[yi * W + xi], kind: world.kind[yi * W + xi] };
};
// Tide level in elevation units: ebb -0.5 (causeways dry) .. flood 1.15 (drowned).
export const tideLevel = (phase) => 0.32 + Math.sin(phase * Math.PI * 2) * 0.83;
export const isFlooded = (world, x, y, tide) => at(world, x, y).elev < tide;
export const isoX = (x, y) => (x - y) * TILE_W / 2;
export const isoY = (x, y, elev = 0) => (x + y) * TILE_H / 2 - elev * 13;
