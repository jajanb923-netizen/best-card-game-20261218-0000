// TIDEBAZAAR — procedural WebAudio: plucked strings for card play, a
// watery splash for hits, chimes for combos and a little bazaar arpeggio
// on victory. No audio files, created on first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function pluck(freq, delay = 0, dur = 0.35, gain = 0.16, type = 'triangle') {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.98, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function splash(delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = ac.sampleRate * 0.22;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1800, t);
  filter.frequency.exponentialRampToValueAtTime(300, t + 0.22);
  const amp = ac.createGain();
  amp.gain.setValueAtTime(0.22, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];

export const sounds = {
  select() { pluck(520, 0, 0.15, 0.08); },
  play() { pluck(330, 0, 0.3, 0.14); pluck(495, 0.07, 0.3, 0.12); splash(0.05); },
  hit() { splash(); pluck(147, 0, 0.4, 0.2, 'sawtooth'); },
  hurt() { pluck(196, 0, 0.45, 0.18, 'sawtooth'); pluck(185, 0.12, 0.45, 0.14, 'sawtooth'); },
  combo(chain) { for (let i = 0; i < Math.min(chain, 5); i++) pluck(SCALE[3 + i], i * 0.07, 0.3, 0.13); },
  coin() { pluck(880, 0, 0.18, 0.1, 'square'); pluck(1318, 0.06, 0.24, 0.08, 'square'); },
  draft() { SCALE.slice(0, 5).forEach((f, i) => pluck(f, i * 0.09, 0.4, 0.13)); },
  victory() { [0, 2, 4, 5, 7, 4, 7].forEach((n, i) => pluck(SCALE[n], i * 0.14, 0.55, 0.15)); },
  defeat() { [4, 3, 2, 0].forEach((n, i) => pluck(SCALE[n] / 1.5, i * 0.2, 0.6, 0.14)); },
};
