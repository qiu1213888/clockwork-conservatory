// WebAudio sound for The Clockwork Conservatory.
// Every sound is synthesised here: no audio files, no network requests.
// The context is created lazily on the first user gesture, as browsers require.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return true;
}

// One shaped oscillator note; `slide` bends the pitch for creaks and clunks.
function tone(freq, { type = 'sine', dur = 0.18, gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Short filtered noise burst: paper, leaves, a drawer sliding on wood.
function noise({ dur = 0.14, gain = 0.08, freq = 1400, delay = 0 } = {}) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const env = ctx.createGain();
  env.gain.value = gain;
  src.connect(filter).connect(env).connect(master);
  src.start(t0);
}

export const sound = {
  get muted() { return muted; },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  },
  click() { tone(660, { type: 'triangle', dur: 0.07, gain: 0.07 }); },
  hover() { tone(880, { type: 'sine', dur: 0.05, gain: 0.025 }); },
  pickup() { tone(740, { type: 'triangle', dur: 0.12, gain: 0.12 }); tone(1108, { dur: 0.16, gain: 0.1, delay: 0.07 }); },
  paper() { noise({ dur: 0.22, gain: 0.07, freq: 2200 }); },
  leaves() { noise({ dur: 0.3, gain: 0.09, freq: 900 }); },
  keyTurn() {
    tone(320, { type: 'square', dur: 0.08, gain: 0.05 });
    tone(210, { type: 'square', dur: 0.1, gain: 0.06, delay: 0.09 });
    tone(523, { type: 'triangle', dur: 0.2, gain: 0.1, delay: 0.18 });
  },
  drawer() { noise({ dur: 0.4, gain: 0.1, freq: 420 }); tone(140, { dur: 0.3, gain: 0.06, slide: -40 }); },
  keypad(digit) { tone(520 + digit * 45, { type: 'square', dur: 0.09, gain: 0.045 }); },
  dialStep() { tone(240, { type: 'triangle', dur: 0.09, gain: 0.09, slide: 60 }); noise({ dur: 0.05, gain: 0.04, freq: 3000 }); },
  error() { tone(185, { type: 'sawtooth', dur: 0.22, gain: 0.07 }); tone(164, { type: 'sawtooth', dur: 0.26, gain: 0.07, delay: 0.13 }); },
  unlock() {
    [392, 523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.34, gain: 0.11, delay: i * 0.09 }));
    noise({ dur: 0.18, gain: 0.06, freq: 2600, delay: 0.05 });
  },
  creak() { tone(96, { type: 'sawtooth', dur: 0.7, gain: 0.045, slide: 70 }); noise({ dur: 0.6, gain: 0.035, freq: 600 }); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.55, gain: 0.12, delay: i * 0.13 }));
    tone(262, { dur: 1.1, gain: 0.07, delay: 0.1 });
  },
  tick() { tone(1500, { type: 'square', dur: 0.03, gain: 0.018 }); },
};
