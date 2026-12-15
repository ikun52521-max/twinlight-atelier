// Twinlight Atelier — all sound is synthesized with WebAudio, no audio files.
// A soft music-box arpeggio loops under play; finds chime up a pentatonic
// ladder as the streak grows, mistakes thud, and winning plays a fanfare.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, at, dur, type = 'sine', vol = 0.16, slideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export const sfx = {
  unlock() { ensure(); },
  get muted() { return muted; },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.9;
    return muted;
  },
  click() { if (ensure()) tone(740, 0, 0.07, 'triangle', 0.08); },
  found(streak = 0) {
    if (!ensure()) return;
    const base = PENTA[Math.min(streak, PENTA.length - 2)];
    tone(base, 0, 0.34, 'sine', 0.2);
    tone(base * 1.5, 0.07, 0.4, 'sine', 0.16);
    tone(base * 2, 0.14, 0.5, 'triangle', 0.1);
  },
  wrong() {
    if (!ensure()) return;
    tone(196, 0, 0.22, 'square', 0.05, 130);
    tone(98, 0, 0.26, 'sine', 0.14, 72);
  },
  hint() {
    if (!ensure()) return;
    tone(1318.51, 0, 0.3, 'sine', 0.1);
    tone(1760, 0.12, 0.36, 'sine', 0.08);
  },
  tick() { if (ctx) tone(1174.66, 0, 0.05, 'square', 0.035); },
  win() {
    if (!ensure()) return;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      tone(f, i * 0.13, 0.55, 'triangle', 0.17));
    tone(261.63, 0, 1.1, 'sine', 0.1);
    tone(392, 0.26, 1.0, 'sine', 0.08);
  },
  lose() {
    if (!ensure()) return;
    [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.2, 0.5, 'triangle', 0.13));
  },
  startMusic() {
    if (!ensure() || musicTimer) return;
    const melody = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];
    const bass = [130.81, 98.0, 110.0, 98.0];
    const playStep = () => {
      if (!ctx) return;
      const note = melody[step % melody.length];
      tone(PENTA[note] / 2, 0, 0.62, 'triangle', 0.045);
      if (step % 4 === 0) tone(bass[(step / 4) % bass.length | 0], 0, 1.6, 'sine', 0.05);
      step++;
    };
    playStep();
    musicTimer = setInterval(playStep, 430);
  },
  stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  },
};
