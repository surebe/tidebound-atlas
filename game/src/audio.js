// audio.js — tiny WebAudio synth: tide bell, pickup, delivery, splash. No files.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
export const sfx = {
  bell: () => { tone(659, 0.9, 'sine', 0.16); tone(988, 0.7, 'sine', 0.08); },
  pickup: () => { tone(880, 0.16, 'triangle', 0.14); setTimeout(() => tone(1318, 0.2, 'triangle', 0.12), 90); },
  deliver: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.14), i * 110)),
  splash: () => tone(220, 0.4, 'sine', 0.1, -140),
  hurt: () => tone(140, 0.3, 'sawtooth', 0.08, -60),
};
