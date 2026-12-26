// sprites.js — every figure painted by hand in code: the courier, cart and
// skiff, townsfolk, houses, trees, tide gates and the twelve landmarks.

const ROOFS = ['#c4452c', '#2c7a8c', '#e0a32e', '#7a4a9e', '#3f8c4f'];
const WALLS = ['#f3e2c2', '#f7ecd4', '#e8d3ae', '#f1dfc8', '#e2cfae'];
const LEAF = ['#2e7d46', '#3d9955', '#57b06a', '#1f6b4a'];

export function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(10,40,50,.28)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.fillStyle = fill; ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fill();
}

export function drawTree(ctx, x, y, s, v, t) {
  shadow(ctx, x, y, 16 * s, 6 * s);
  ctx.fillStyle = '#6b4630'; ctx.fillRect(x - 3 * s, y - 26 * s, 6 * s, 26 * s);
  const sway = Math.sin(t * 1.3 + x * 0.05) * 2 * s;
  for (const [dx, dy, r, c] of [[0,-52,26,LEAF[v%4]],[-18,-38,19,LEAF[(v+1)%4]],[18,-40,20,LEAF[(v+2)%4]],[0,-70,18,LEAF[(v+3)%4]]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + dx * s + sway, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,220,120,.85)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.4 + v) * 20 * s, y - (40 + i * 7) * s, 2.6 * s, 0, Math.PI * 2); ctx.fill(); }
}
export function drawPalm(ctx, x, y, s, v, t) {
  shadow(ctx, x, y, 14 * s, 5 * s);
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 5 * s; ctx.beginPath();
  ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8 * s, y - 34 * s, x + 16 * s, y - 58 * s); ctx.stroke();
  ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 4 * s;
  for (let i = 0; i < 6; i++) {
    const a = -0.4 - i * 0.5 + Math.sin(t + i) * 0.05;
    ctx.beginPath(); ctx.moveTo(x + 16 * s, y - 58 * s);
    ctx.quadraticCurveTo(x + (16 + Math.cos(a) * 26) * s, y + (-58 + Math.sin(a) * 16) * s, x + (16 + Math.cos(a) * 40) * s, y + (-44 + Math.sin(a) * 22) * s); ctx.stroke();
  }
}
export function drawHouse(ctx, x, y, s, v) {
  const w = 46 * s, h = 34 * s, d = 16 * s;
  shadow(ctx, x, y + 4 * s, w * 0.75, 9 * s);
  poly(ctx, [[x - w/2, y], [x, y + d], [x, y + d - h], [x - w/2, y - h]], WALLS[v % 5]);
  poly(ctx, [[x + w/2, y], [x, y + d], [x, y + d - h], [x + w/2, y - h]], '#d9c49c');
  poly(ctx, [[x - w/2 - 5*s, y - h], [x, y + d - h - 4*s], [x + w/2 + 5*s, y - h], [x, y - h - 30*s]], ROOFS[v % 5]);
  ctx.fillStyle = '#5a3a24'; ctx.fillRect(x - 6 * s, y - 20 * s, 11 * s, 22 * s);
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(x - w/2 + 7*s, y - 26*s, 9*s, 9*s); ctx.fillRect(x + 12*s, y - 24*s, 9*s, 9*s);
  ctx.fillStyle = '#8a8f96'; ctx.fillRect(x + w/4, y - h - 22*s, 7*s, 16*s);
}
export function drawRock(ctx, x, y, s, v) {
  shadow(ctx, x, y, 15 * s, 5 * s);
  poly(ctx, [[x-16*s,y],[x-8*s,y-20*s],[x+4*s,y-28*s],[x+16*s,y-10*s],[x+13*s,y]], ['#8d99a6','#7c8a99','#9fb0bd'][v%3]);
  poly(ctx, [[x-8*s,y-20*s],[x+4*s,y-28*s],[x+2*s,y-8*s]], '#c3d2dd');
}
export function drawCrop(ctx, x, y, s, v) {
  ctx.strokeStyle = ['#d9a83c','#7ab648','#c96a3c'][v%3]; ctx.lineWidth = 2.4;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i*7, y); ctx.lineTo(x + i*7 + 3, y - 15); ctx.stroke(); }
}
export function drawLamp(ctx, x, y, s, t) {
  ctx.fillStyle = '#33424e'; ctx.fillRect(x - 2, y - 44*s, 4, 44*s);
  const glow = 0.75 + Math.sin(t * 3 + x) * 0.25;
  ctx.fillStyle = `rgba(255,205,90,${0.35*glow})`; ctx.beginPath(); ctx.arc(x, y - 48*s, 15*s, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(x, y - 48*s, 6*s, 0, Math.PI*2); ctx.fill();
}
export function drawFlag(ctx, x, y, s, v, t) {
  ctx.fillStyle = '#5a4632'; ctx.fillRect(x - 2, y - 56*s, 4, 56*s);
  const cols = ['#ff5a4d','#ffcf4d','#4dd8ff','#9dff70'];
  const wave = Math.sin(t * 4 + x * 0.1) * 4;
  poly(ctx, [[x+2,y-56*s],[x+30*s,y-50*s+wave],[x+2,y-40*s]], cols[v%4]);
}
export function drawGate(ctx, x, y, s, v, flooded) {
  // The tide gate: two stone towers and a beam with a hanging tide bell.
  for (const dx of [-42, 42]) {
    poly(ctx, [[x+dx*s-14*s,y],[x+dx*s+14*s,y],[x+dx*s+10*s,y-96*s],[x+dx*s-10*s,y-96*s]], '#7d8b99');
    poly(ctx, [[x+dx*s-16*s,y-96*s],[x+dx*s+16*s,y-96*s],[x+dx*s,y-122*s]], ROOFS[v%5]);
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(x + dx*s - 5*s, y - 78*s, 10*s, 14*s);
  }
  ctx.fillStyle = '#5a4632'; ctx.fillRect(x - 52*s, y - 104*s, 104*s, 11*s);
  ctx.strokeStyle = '#33424e'; ctx.lineWidth = 3*s;
  ctx.beginPath(); ctx.moveTo(x, y - 93*s); ctx.lineTo(x, y - 74*s); ctx.stroke();
  poly(ctx, [[x-13*s,y-52*s],[x+13*s,y-52*s],[x+8*s,y-74*s],[x-8*s,y-74*s]], flooded ? '#ff5a4d' : '#e0a32e');
  // Flood flag on the beam: red pennant up = road drowned, green = dry.
  ctx.fillStyle = flooded ? '#ff5a4d' : '#3fbf5f';
  poly(ctx, [[x-52*s,y-104*s],[x-52*s,y-128*s],[x-22*s,y-116*s]], ctx.fillStyle);
  poly(ctx, [[x+52*s,y-104*s],[x+52*s,y-128*s],[x+22*s,y-116*s]], ctx.fillStyle);
}
export function drawLandmark(ctx, x, y, s, v, t) {
  shadow(ctx, x, y, 30*s, 10*s);
  if (v === 0) { // lighthouse
    poly(ctx, [[x-15*s,y],[x+15*s,y],[x+9*s,y-118*s],[x-9*s,y-118*s]], '#f4f0e6');
    ctx.fillStyle = '#c4452c'; ctx.fillRect(x-13*s, y-46*s, 26*s, 20*s); ctx.fillRect(x-11*s, y-88*s, 22*s, 20*s);
    ctx.fillStyle = '#33424e'; ctx.fillRect(x-12*s, y-134*s, 24*s, 17*s);
    const a = t * 0.7;
    ctx.fillStyle = 'rgba(255,230,140,.30)';
    poly(ctx, [[x,y-126*s],[x+Math.cos(a)*190*s,y-126*s+Math.sin(a)*46*s],[x+Math.cos(a+0.16)*190*s,y-126*s+Math.sin(a+0.16)*46*s]], 'rgba(255,230,140,.30)');
    ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(x, y-126*s, 8*s, 0, Math.PI*2); ctx.fill();
  } else if (v === 1) { // windmill
    poly(ctx, [[x-20*s,y],[x+20*s,y],[x+11*s,y-92*s],[x-11*s,y-92*s]], '#e8d3ae');
    poly(ctx, [[x-16*s,y-92*s],[x+16*s,y-92*s],[x,y-116*s]], '#7a4a9e');
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 7*s; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const a = t*0.9 + i*Math.PI/2; ctx.beginPath(); ctx.moveTo(x, y-96*s); ctx.lineTo(x+Math.cos(a)*40*s, y-96*s+Math.sin(a)*40*s); ctx.stroke(); }
    ctx.strokeStyle = '#f7ecd4'; ctx.lineWidth = 4*s;
    for (let i = 0; i < 4; i++) { const a = t*0.9 + i*Math.PI/2; ctx.beginPath(); ctx.moveTo(x, y-96*s); ctx.lineTo(x+Math.cos(a)*40*s, y-96*s+Math.sin(a)*40*s); ctx.stroke(); }
    ctx.fillStyle = '#c4452c'; ctx.beginPath(); ctx.arc(x, y-96*s, 5*s, 0, Math.PI*2); ctx.fill();
  } else if (v === 2) { // bell tower
    poly(ctx, [[x-17*s,y],[x+17*s,y],[x+13*s,y-104*s],[x-13*s,y-104*s]], '#b08968');
    poly(ctx, [[x-20*s,y-104*s],[x+20*s,y-104*s],[x,y-136*s]], '#2c7a8c');
    poly(ctx, [[x-11*s,y-72*s],[x+11*s,y-72*s],[x+7*s,y-94*s],[x-7*s,y-94*s]], '#e0a32e');
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(x-6*s, y-46*s, 12*s, 16*s);
  } else if (v === 3) { // observatory dome
    poly(ctx, [[x-26*s,y],[x+26*s,y],[x+20*s,y-52*s],[x-20*s,y-52*s]], '#d9c49c');
    ctx.fillStyle = '#2c7a8c'; ctx.beginPath(); ctx.arc(x, y-52*s, 26*s, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#e0a32e'; ctx.lineWidth = 8*s;
    ctx.beginPath(); ctx.moveTo(x, y-66*s); ctx.lineTo(x+42*s, y-104*s); ctx.stroke();
  } else if (v === 4) { // harbour crane
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(x-6*s, y-118*s, 12*s, 118*s);
    ctx.fillRect(x-6*s, y-118*s, 84*s, 10*s);
    ctx.strokeStyle = '#33424e'; ctx.lineWidth = 3*s;
    ctx.beginPath(); ctx.moveTo(x+72*s, y-108*s); ctx.lineTo(x+72*s, y-58*s); ctx.stroke();
    ctx.fillStyle = '#c4452c'; ctx.fillRect(x+56*s, y-58*s, 32*s, 26*s);
    ctx.fillStyle = '#ffd76a'; ctx.fillRect(x+62*s, y-52*s, 8*s, 8*s);
  } else { // shrine arch
    for (const dx of [-30, 30]) { ctx.fillStyle = '#a63d2c'; ctx.fillRect(x+dx*s-7*s, y-92*s, 14*s, 92*s); }
    ctx.fillStyle = '#c4452c'; ctx.fillRect(x-52*s, y-104*s, 104*s, 13*s);
    ctx.fillStyle = '#8c2f20'; ctx.fillRect(x-40*s, y-78*s, 80*s, 9*s);
    ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(x, y-34*s, 11*s, 0, Math.PI*2); ctx.fill();
  }
}
export function drawPerson(ctx, x, y, s, v, t, moving) {
  const bob = moving ? Math.abs(Math.sin(t * 9 + v)) * 4 * s : Math.sin(t * 2 + v) * 1.2 * s;
  shadow(ctx, x, y, 13*s, 4.5*s);
  const coats = ['#c4452c','#2c7a8c','#e0a32e','#7a4a9e','#3f8c4f','#d96a8c'];
  const leg = moving ? Math.sin(t * 9 + v) * 9 * s : 0;
  ctx.strokeStyle = '#33424e'; ctx.lineWidth = 6*s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 24*s - bob); ctx.lineTo(x - 7*s + leg, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 24*s - bob); ctx.lineTo(x + 7*s - leg, y); ctx.stroke();
  poly(ctx, [[x-13*s,y-22*s-bob],[x+13*s,y-22*s-bob],[x+9*s,y-52*s-bob],[x-9*s,y-52*s-bob]], coats[v % 6]);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x-2.5*s, y-52*s-bob, 5*s, 30*s); // coat placket
  ctx.fillStyle = '#4a3220'; ctx.fillRect(x-11*s, y-34*s-bob, 22*s, 5*s);              // belt
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(x-3*s, y-34*s-bob, 6*s, 5*s);               // buckle
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(x+8*s, y-30*s-bob, 10*s, 12*s);             // satchel
  ctx.strokeStyle = coats[v % 6]; ctx.lineWidth = 6*s;
  ctx.beginPath(); ctx.moveTo(x-9*s, y-48*s-bob); ctx.lineTo(x-17*s, y-28*s-bob - leg*0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x+9*s, y-48*s-bob); ctx.lineTo(x+17*s, y-28*s-bob + leg*0.6); ctx.stroke();
  ctx.fillStyle = '#f2c79b'; // hands
  ctx.beginPath(); ctx.arc(x-17*s, y-28*s-bob-leg*0.6, 3.4*s, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+17*s, y-28*s-bob+leg*0.6, 3.4*s, 0, Math.PI*2); ctx.fill();
  // Scarf in the courier's gold, streaming behind.
  ctx.strokeStyle = v === 0 ? '#ffd76a' : coats[(v+2) % 6]; ctx.lineWidth = 5*s;
  ctx.beginPath(); ctx.moveTo(x-4*s, y-54*s-bob);
  ctx.quadraticCurveTo(x-20*s, y-50*s-bob+Math.sin(t*5+v)*3*s, x-27*s, y-40*s-bob+Math.sin(t*5+v)*4*s); ctx.stroke();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 62*s - bob, 10*s, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#33424e'; // eyes + smile
  ctx.beginPath(); ctx.arc(x-3.6*s, y-63*s-bob, 1.5*s, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+3.6*s, y-63*s-bob, 1.5*s, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = '#a86a4a'; ctx.lineWidth = 1.8*s;
  ctx.beginPath(); ctx.arc(x, y-58*s-bob, 4*s, 0.15*Math.PI, 0.85*Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(240,140,120,.55)'; // cheeks
  ctx.beginPath(); ctx.arc(x-7*s, y-58*s-bob, 2.6*s, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+7*s, y-58*s-bob, 2.6*s, 0, Math.PI*2); ctx.fill();
  poly(ctx, [[x-16*s,y-68*s-bob],[x+16*s,y-68*s-bob],[x+7*s,y-80*s-bob],[x-7*s,y-80*s-bob]], '#e8c96a');
  ctx.fillStyle = '#c4452c'; ctx.fillRect(x-8*s, y-72*s-bob, 16*s, 4.5*s); // hat band
}
export function drawCart(ctx, x, y, s, t, cargo, body = '#8a5a34') {
  shadow(ctx, x, y + 4*s, 52*s, 13*s);
  for (const dx of [-30, 30]) {
    ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.arc(x + dx*s, y - 14*s, 15*s, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3*s;
    for (let i = 0; i < 4; i++) { const a = t*2 + i*Math.PI/2; ctx.beginPath(); ctx.moveTo(x+dx*s, y-14*s); ctx.lineTo(x+dx*s+Math.cos(a)*13*s, y-14*s+Math.sin(a)*13*s); ctx.stroke(); }
  }
  poly(ctx, [[x-48*s,y-24*s],[x+48*s,y-24*s],[x+40*s,y-52*s],[x-40*s,y-52*s]], body);
  poly(ctx, [[x-40*s,y-52*s],[x+40*s,y-52*s],[x+34*s,y-62*s],[x-34*s,y-62*s]], '#a06a3e');
  ctx.strokeStyle = 'rgba(60,38,20,.6)'; ctx.lineWidth = 2.4*s; // plank seams
  for (const dx of [-24, 0, 24]) { ctx.beginPath(); ctx.moveTo(x+dx*s, y-26*s); ctx.lineTo(x+dx*0.85*s, y-50*s); ctx.stroke(); }
  ctx.fillStyle = '#5a3a24'; // bench + footboard
  ctx.fillRect(x-16*s, y-66*s, 32*s, 6*s); ctx.fillRect(x-20*s, y-20*s, 40*s, 5*s);
  // Hanging lantern at the front corner.
  ctx.strokeStyle = '#33424e'; ctx.lineWidth = 2.4*s;
  ctx.beginPath(); ctx.moveTo(x+44*s, y-58*s); ctx.lineTo(x+52*s, y-46*s); ctx.stroke();
  ctx.fillStyle = 'rgba(255,205,90,.4)'; ctx.beginPath(); ctx.arc(x+52*s, y-40*s, 11*s, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#ffd76a'; ctx.fillRect(x+47*s, y-46*s, 10*s, 12*s);
  ctx.strokeStyle = '#33424e'; ctx.strokeRect(x+47*s, y-46*s, 10*s, 12*s);
  if (cargo) { // seed crates under the glowing tide-seeds
    for (const dx of [-30, -2, 26]) {
      ctx.fillStyle = '#c9a86a'; ctx.fillRect(x+(dx-11)*s, y-70*s, 22*s, 16*s);
      ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2*s; ctx.strokeRect(x+(dx-11)*s, y-70*s, 22*s, 16*s);
    }
  }
  if (cargo) for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ['#ffd76a','#9dff70','#ff9d5c','#4dd8ff'][i];
    ctx.beginPath(); ctx.arc(x + (-27 + i*18)*s, y - 66*s - (i%2)*8*s, 11*s, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#2e7d46'; ctx.lineWidth = 2.5*s;
    ctx.beginPath(); ctx.moveTo(x + (-27 + i*18)*s, y - 76*s - (i%2)*8*s); ctx.quadraticCurveTo(x + (-22 + i*18)*s, y - 88*s - (i%2)*8*s, x + (-16 + i*18)*s, y - 84*s - (i%2)*8*s); ctx.stroke();
  }
  ctx.fillStyle = '#ff5a4d'; ctx.fillRect(x + 40*s, y - 92*s, 4*s, 42*s);
  poly(ctx, [[x+44*s,y-92*s],[x+72*s,y-86*s],[x+44*s,y-78*s]], '#ffcf4d');
}
export function drawBoat(ctx, x, y, s, t, sail = '#f7ecd4') {
  shadow(ctx, x, y + 6*s, 54*s, 12*s);
  poly(ctx, [[x-52*s,y-16*s],[x+52*s,y-16*s],[x+34*s,y+4*s],[x-34*s,y+4*s]], '#7a4a2c');
  poly(ctx, [[x-52*s,y-16*s],[x+52*s,y-16*s],[x+46*s,y-26*s],[x-46*s,y-26*s]], '#96603a');
  ctx.fillStyle = '#5a3a24'; ctx.fillRect(x - 3*s, y - 104*s, 6*s, 80*s);
  const billow = Math.sin(t * 1.6) * 6 * s;
  poly(ctx, [[x+4*s,y-102*s],[x+4*s,y-34*s],[x+48*s+billow,y-36*s]], sail);
  poly(ctx, [[x-4*s,y-96*s],[x-4*s,y-38*s],[x-36*s-billow,y-40*s]], '#ffcf4d');
  ctx.fillStyle = '#c4452c'; ctx.beginPath(); ctx.arc(x + 22*s, y - 66*s, 9*s, 0, Math.PI*2); ctx.fill();
}
export function drawAnimal(ctx, x, y, s, v, t) {
  shadow(ctx, x, y, 12*s, 4*s);
  const cols = ['#f4f0e6','#d96a8c','#8d99a6','#e0a32e'];
  ctx.fillStyle = cols[v % 4];
  ctx.beginPath(); ctx.ellipse(x, y - 13*s, 16*s, 10*s, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 15*s, y - 22*s + Math.sin(t*3+v)*2*s, 7*s, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = '#33424e'; ctx.lineWidth = 3*s;
  for (const dx of [-9, 9]) { ctx.beginPath(); ctx.moveTo(x+dx*s, y-6*s); ctx.lineTo(x+dx*s, y); ctx.stroke(); }
  poly(ctx, [[x-15*s,y-16*s],[x-26*s,y-26*s],[x-13*s,y-8*s]], cols[(v+1)%4]);
}

// Smaller named landmark post (the other 5 landmarks on every isle):
// stone plinth, gold star, coloured pennant.
export function drawPost(ctx, x, y, s, v, t) {
  shadow(ctx, x, y, 12*s, 4*s);
  poly(ctx, [[x-9*s,y],[x+9*s,y],[x+6*s,y-30*s],[x-6*s,y-30*s]], '#93a5b3');
  poly(ctx, [[x-6*s,y-30*s],[x+6*s,y-30*s],[x,y-40*s]], '#7d8b99');
  ctx.fillStyle = '#ffd76a'; ctx.font = `bold ${19*s}px Georgia`; ctx.textAlign = 'center';
  ctx.fillText('★', x, y - 40*s);
  const cols = ['#ff5a4d','#ffcf4d','#4dd8ff','#9dff70','#ff9d5c'];
  const wave = Math.sin(t * 4 + x * 0.1) * 3;
  poly(ctx, [[x,y-56*s],[x+24*s,y-51*s+wave],[x,y-44*s]], cols[v % 5]);
  ctx.fillStyle = '#5a4632'; ctx.fillRect(x - 1.6*s, y - 58*s, 3.2*s, 20*s);
}
export function drawTrophy(ctx, x, y, s) {
  ctx.fillStyle = '#ffcf4d';
  poly(ctx, [[x-20*s,y-44*s],[x+20*s,y-44*s],[x+14*s,y-12*s],[x-14*s,y-12*s]], '#ffcf4d');
  ctx.strokeStyle = '#e0a32e'; ctx.lineWidth = 5*s;
  ctx.beginPath(); ctx.arc(x-24*s, y-34*s, 10*s, Math.PI*0.5, Math.PI*1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(x+24*s, y-34*s, 10*s, -Math.PI*0.5, Math.PI*0.5); ctx.stroke();
  ctx.fillRect(x-4*s, y-12*s, 8*s, 10*s); ctx.fillRect(x-14*s, y-3*s, 28*s, 5*s);
  ctx.fillStyle = '#fff3c4'; ctx.font = `bold ${20*s}px Georgia`; ctx.textAlign = 'center';
  ctx.fillText('★', x, y - 20*s);
}
