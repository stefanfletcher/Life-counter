// Character sounds, synthesised on the fly with the Web Audio API.
// No sound files: everything here is generated, so it works offline.

let ctx = null;
let master = null;
let enabled = true;

export function setSoundEnabled(on) {
  enabled = on;
}

// Must be called from a user gesture at least once (mobile autoplay rules).
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.7;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

let noiseBuf = null;
function noise() {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      // a little brown-ish tint for grit
      b = (b + 0.08 * (Math.random() * 2 - 1)) / 1.08;
      d[i] = (Math.random() * 2 - 1) * 0.6 + b * 2.4;
    }
  }
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  return s;
}

function env(gain, t, a, peak, d, end = 0.0001) {
  gain.gain.cancelScheduledValues(t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + a);
  gain.gain.exponentialRampToValueAtTime(end, t + a + d);
}

function noiseHit(t, { type = 'bandpass', freq = 1000, q = 1, a = 0.005, d = 0.2, peak = 0.6, sweepTo = null }) {
  const src = noise();
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + a + d);
  f.Q.value = q;
  const g = ctx.createGain();
  env(g, t, a, peak, d);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random() * 1.5);
  src.stop(t + a + d + 0.05);
}

function tone(t, { type = 'sine', freq = 200, to = null, a = 0.005, d = 0.3, peak = 0.5, lp = null }) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
  const g = ctx.createGain();
  env(g, t, a, peak, d);
  let node = o;
  if (lp) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lp;
    node = o.connect(f);
  }
  node.connect(g).connect(master);
  o.start(t);
  o.stop(t + a + d + 0.05);
}

// ---------- building blocks ----------
const sfx = {
  // mage
  chant(t, n) {
    // whispered, breathy vowel: band-passed noise with a wobbling formant
    for (let i = 0; i < 2; i++) {
      const src = noise();
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 9;
      f.frequency.setValueAtTime(i ? 1200 : 650, t);
      f.frequency.linearRampToValueAtTime(i ? 900 : 500, t + 0.35);
      const g = ctx.createGain();
      env(g, t, 0.08, 0.5 + n * 0.05, 0.3);
      src.connect(f).connect(g).connect(master);
      src.start(t, Math.random());
      src.stop(t + 0.5);
    }
  },
  crackle(t, n) {
    const count = 4 + n * 4;
    for (let i = 0; i < count; i++) {
      noiseHit(t + Math.random() * 0.25, { type: 'highpass', freq: 2500 + Math.random() * 3000, d: 0.02 + Math.random() * 0.03, peak: 0.35 });
    }
  },
  boom(t, n) {
    tone(t, { type: 'sine', freq: 120 + n * 6, to: 32, d: 0.4 + n * 0.12, peak: 0.6 + n * 0.08 });
    noiseHit(t, { type: 'lowpass', freq: 600, sweepTo: 80, d: 0.3 + n * 0.1, peak: 0.3 + n * 0.08 });
  },
  zap(t, n) {
    tone(t, { type: 'sawtooth', freq: 900 + n * 200, to: 120, d: 0.18, peak: 0.18, lp: 3000 });
  },
  // warrior
  boots(t, n) {
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.11;
      tone(tt, { type: 'sine', freq: 95, to: 50, d: 0.08, peak: 0.45 });
      noiseHit(tt, { type: 'bandpass', freq: 400, q: 2, d: 0.05, peak: 0.25 });
    }
  },
  clash(t, n) {
    // inharmonic metal partials
    const base = 520 + Math.random() * 80;
    [1, 2.76, 5.4, 8.93, 13.3].forEach((m, i) => {
      tone(t, { type: 'sine', freq: base * m, d: 0.5 + n * 0.08 - i * 0.07, peak: 0.22 / (i + 1) + 0.04 });
    });
    noiseHit(t, { type: 'highpass', freq: 3000, d: 0.12, peak: 0.5 });
  },
  thud(t, n) {
    tone(t, { type: 'sine', freq: 140, to: 45, d: 0.2, peak: 0.6 });
    noiseHit(t, { type: 'lowpass', freq: 900, d: 0.12, peak: 0.4 });
  },
  grunt(t, n) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(85, t + 0.22);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 520;
    f.Q.value = 2.5;
    const g = ctx.createGain();
    env(g, t, 0.02, 0.45, 0.22);
    o.connect(f).connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.3);
  },
  whoosh(t, n) {
    noiseHit(t, { type: 'bandpass', freq: 300, sweepTo: 2400, q: 1.5, a: 0.08, d: 0.15, peak: 0.35 + n * 0.04 });
  },
  // zombie
  shuffle(t, n) {
    for (let i = 0; i < 3; i++) {
      noiseHit(t + i * 0.13, { type: 'bandpass', freq: 700, q: 0.8, a: 0.03, d: 0.1, peak: 0.25 });
    }
  },
  growl(t, n) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(70 + Math.random() * 15, t);
    o.frequency.linearRampToValueAtTime(55, t + 0.5);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 23;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.5;
    const am = ctx.createGain();
    am.gain.value = 0.6;
    lfo.connect(lfoGain).connect(am.gain);
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i / 128) - 1;
      curve[i] = Math.tanh(x * 4);
    }
    shaper.curve = curve;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    const g = ctx.createGain();
    env(g, t, 0.05, 0.4 + n * 0.04, 0.45 + n * 0.05);
    o.connect(shaper).connect(am).connect(f).connect(g).connect(master);
    o.start(t);
    lfo.start(t);
    o.stop(t + 0.7);
    lfo.stop(t + 0.7);
    // wet layer
    noiseHit(t, { type: 'bandpass', freq: 300, q: 4, a: 0.05, d: 0.4, peak: 0.25 });
  },
  tear(t, n) {
    const count = 6 + n * 3;
    for (let i = 0; i < count; i++) {
      noiseHit(t + i * 0.018 + Math.random() * 0.01, { type: 'bandpass', freq: 1500 + Math.random() * 1500, q: 3, d: 0.03, peak: 0.4 });
    }
    noiseHit(t, { type: 'lowpass', freq: 500, d: 0.2, peak: 0.3 });
  },
  // bean
  slurp(t) {
    noiseHit(t, { type: 'bandpass', freq: 300, sweepTo: 1400, q: 6, a: 0.02, d: 0.25, peak: 0.3 });
  },
  splat(t, n) {
    noiseHit(t, { type: 'lowpass', freq: 1200, sweepTo: 150, a: 0.003, d: 0.18 + n * 0.03, peak: 0.55 + n * 0.05 });
    tone(t, { type: 'sine', freq: 180, to: 60, d: 0.12, peak: 0.35 });
  },
  glorp(t) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(220, t + 0.12);
    o.frequency.exponentialRampToValueAtTime(70, t + 0.3);
    const g = ctx.createGain();
    env(g, t, 0.02, 0.5, 0.3);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.4);
  },
  tin(t) {
    [1, 2.3, 4.1, 6.7].forEach((m, i) => tone(t, { type: 'square', freq: 310 * m, d: 0.25 - i * 0.04, peak: 0.08, lp: 4000 }));
    noiseHit(t, { type: 'highpass', freq: 2000, d: 0.06, peak: 0.4 });
  },
  // sleeper
  snore(t, n) {
    const dur = 0.5 + n * 0.08;
    const src = noise();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 380;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 32;
    const lg = ctx.createGain();
    lg.gain.value = 0.35;
    const am = ctx.createGain();
    am.gain.value = 0.6;
    lfo.connect(lg).connect(am.gain);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.7 + n * 0.05, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(am).connect(g).connect(master);
    src.start(t, Math.random());
    lfo.start(t);
    src.stop(t + dur + 0.05);
    lfo.stop(t + dur + 0.05);
  },
  alarm(t) {
    for (let i = 0; i < 6; i++) tone(t + i * 0.07, { type: 'square', freq: i % 2 ? 1800 : 2100, d: 0.05, peak: 0.08, lp: 5000 });
  },
  pillow(t) {
    noiseHit(t, { type: 'lowpass', freq: 500, a: 0.01, d: 0.15, peak: 0.6 });
  },
  // waiter
  snap(t) {
    noiseHit(t, { type: 'highpass', freq: 2500, a: 0.001, d: 0.04, peak: 0.8 });
  },
  smash(t, n) {
    for (let i = 0; i < 6 + n * 3; i++) {
      const tt = t + Math.random() * 0.15;
      tone(tt, { type: 'sine', freq: 2500 + Math.random() * 3500, d: 0.08 + Math.random() * 0.1, peak: 0.08 });
    }
    noiseHit(t, { type: 'highpass', freq: 3500, d: 0.2, peak: 0.5 });
  },
  pop(t) {
    tone(t, { type: 'sine', freq: 600, to: 150, a: 0.001, d: 0.06, peak: 0.6 });
    noiseHit(t + 0.02, { type: 'highpass', freq: 4000, a: 0.05, d: 0.5, peak: 0.25 });
  },
  bell(t) {
    [1, 2.4, 5.4].forEach((m, i) => tone(t, { type: 'sine', freq: 1760 * m, d: 0.8 - i * 0.2, peak: 0.14 / (i + 1) }));
  },
  // kebab
  sizzle(t, n) {
    noiseHit(t, { type: 'highpass', freq: 5000, a: 0.05, d: 0.4 + n * 0.05, peak: 0.25 });
    for (let i = 0; i < 8; i++) noiseHit(t + Math.random() * 0.4, { type: 'highpass', freq: 6000, d: 0.01, peak: 0.3 });
  },
  shing(t) {
    noiseHit(t, { type: 'bandpass', freq: 4000, q: 8, a: 0.005, d: 0.15, peak: 0.6 });
    tone(t, { type: 'sine', freq: 3200, d: 0.25, peak: 0.08 });
  },
  // wall
  crumble(t, n) {
    for (let i = 0; i < 6 + n * 4; i++) {
      const tt = t + Math.random() * (0.2 + n * 0.06);
      noiseHit(tt, { type: 'bandpass', freq: 300 + Math.random() * 900, q: 1.5, d: 0.05 + Math.random() * 0.06, peak: 0.35 });
    }
  },
  // (chime is used by the sleeper's dream sparkle)
  chime(t, n) {
    const notes = [1318, 1568, 1976, 2349, 2637];
    for (let i = 0; i < 2 + n; i++) tone(t + i * 0.05, { type: 'sine', freq: notes[i % notes.length] * (i >= 5 ? 2 : 1), d: 0.5, peak: 0.12 });
  },
  shimmer(t) {
    noiseHit(t, { type: 'highpass', freq: 6000, a: 0.1, d: 0.35, peak: 0.12 });
  },
  // soldier
  horn(t, n) {
    for (const f of [110, 165]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f * 0.94, t);
      o.frequency.linearRampToValueAtTime(f, t + 0.12);
      const vib = ctx.createOscillator();
      vib.frequency.value = 5;
      const vg = ctx.createGain();
      vg.gain.value = 2;
      vib.connect(vg).connect(o.frequency);
      const fl = ctx.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.1);
      g.gain.setValueAtTime(0.22, t + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      o.connect(fl).connect(g).connect(master);
      o.start(t);
      vib.start(t);
      o.stop(t + 0.75);
      vib.stop(t + 0.75);
    }
  },
  squelch(t) {
    noiseHit(t, { type: 'bandpass', freq: 600, sweepTo: 200, q: 5, a: 0.005, d: 0.12, peak: 0.35 });
  },
  heart(t) {
    tone(t, { type: 'sine', freq: 660, to: 990, d: 0.18, peak: 0.12 });
    tone(t + 0.07, { type: 'sine', freq: 880, to: 1320, d: 0.2, peak: 0.08 });
  },
  victory(t) {
    [196, 247, 294, 392].forEach((f, i) => tone(t + i * 0.12, { type: 'triangle', freq: f, d: 0.9, peak: 0.18 }));
    sfx.boom(t + 0.5, 2);
  },
  // a Diablo-style potion: cork pop from the bottle, then the liquid glugging as the orb changes
  potion(t, n = 1) {
    const k = Math.min(1, 0.6 + n * 0.1);
    // pop: a sharp click with a quick pitch drop, ringing in the bottle's neck
    noiseHit(t, { type: 'bandpass', freq: 2600, q: 1.5, a: 0.001, d: 0.025, peak: 0.5 * k });
    tone(t, { type: 'sine', freq: 1400, to: 420, a: 0.001, d: 0.05, peak: 0.6 * k });
    noiseHit(t + 0.004, { type: 'bandpass', freq: 520, q: 24, a: 0.002, d: 0.12, peak: 0.45 * k });
    tone(t + 0.004, { type: 'sine', freq: 560, to: 500, a: 0.002, d: 0.14, peak: 0.12 * k });
    // glugs: rising bubbles, more for a bigger change
    const glugs = 2 + Math.min(3, Math.floor(n / 2));
    for (let i = 0; i < glugs; i++) {
      const g = t + 0.16 + i * (0.085 + Math.random() * 0.03);
      const base = 220 + Math.random() * 80 - i * 10;
      tone(g, { type: 'sine', freq: base, to: base * 2.4, a: 0.004, d: 0.05, peak: 0.32 * k });
      noiseHit(g, { type: 'bandpass', freq: base * 2, sweepTo: base * 4, q: 14, a: 0.004, d: 0.05, peak: 0.12 * k });
    }
  },
  fall(t) {
    tone(t, { type: 'sawtooth', freq: 200, to: 40, d: 0.9, peak: 0.2, lp: 600 });
  },
};

function play(fn) {
  if (!enabled) return;
  unlockAudio();
  if (!ctx) return;
  fn(ctx.currentTime + 0.01);
}

// Sounds for an attack: walk-in plays now, the hit lands after `hitDelay` seconds.
export function attackSound(cls, amount, hitDelay) {
  play((t) => {
    const h = t + hitDelay;
    if (cls === 'mage') {
      sfx.chant(t, amount);
      if (amount >= 2) sfx.zap(h - 0.05, amount);
      sfx.crackle(h, amount);
      if (amount >= 3) sfx.boom(h + 0.02, amount);
    } else if (cls === 'warrior') {
      sfx.boots(t, amount);
      sfx.whoosh(h - 0.12, amount);
      if (amount === 1) sfx.thud(h, amount);
      else sfx.clash(h, amount);
      if (amount === 4) sfx.clash(h + 0.25, amount);
      sfx.grunt(h - 0.05, amount);
    } else if (cls === 'bean') {
      sfx.slurp(t);
      if (amount === 4) sfx.tin(h);
      sfx.splat(h, amount);
      if (amount >= 3) sfx.glorp(h + 0.08);
    } else if (cls === 'sleeper') {
      sfx.snore(t, amount);
      if (amount === 2) sfx.pillow(h);
      else if (amount === 4) sfx.alarm(h);
      else if (amount === 5) {
        sfx.snore(h - 0.3, 5);
        sfx.boom(h + 0.1, 2);
      } else sfx.thud(h, 1);
    } else if (cls === 'waiter') {
      sfx.bell(t);
      if (amount === 1) sfx.snap(h);
      else if (amount === 2) sfx.thud(h, 2);
      else if (amount === 3) {
        sfx.smash(h, 1);
        sfx.smash(h + 0.12, 1);
      } else if (amount === 4) {
        sfx.clash(h, 2);
        sfx.smash(h + 0.05, 2);
      } else {
        sfx.pop(h - 0.18);
        sfx.smash(h, 3);
      }
    } else if (cls === 'kebab') {
      sfx.sizzle(t, amount);
      if (amount === 3) [0, 0.07, 0.14].forEach((d) => sfx.shing(h - 0.12 + d));
      else if (amount === 4) sfx.shing(h - 0.1);
      sfx.splat(h, amount);
      if (amount === 5) sfx.glorp(h + 0.1);
    } else if (cls === 'wall') {
      sfx.boots(t, 1);
      sfx.thud(h, amount);
      sfx.crumble(h, amount);
      if (amount >= 4) sfx.boom(h, amount);
    } else if (cls === 'soldier') {
      sfx.boots(t, amount);
      if (amount === 4) sfx.horn(t + 0.05, amount);
      sfx.whoosh(h - 0.12, amount);
      if (amount === 1) sfx.thud(h, amount);
      else sfx.clash(h, amount);
      sfx.grunt(h - 0.05, amount);
    } else {
      sfx.shuffle(t, amount);
      sfx.growl(h - 0.2, amount);
      sfx.tear(h, amount);
    }
  });
}

export const bloodSound = () => play((t) => sfx.squelch(t));
export const heartSound = () => play((t) => sfx.heart(t));
export const victorySound = () => play((t) => sfx.victory(t));
export const potionSound = (amount = 1) => play((t) => sfx.potion(t, amount));
export const fallSound = () => play((t) => sfx.fall(t));
