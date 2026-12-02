// Every sound is synthesized here at runtime. No audio files.
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
const LOW = [130.81, 196.0];

export class Sound {
  constructor() {
    this.ctx = null;
    this.sfx = true;
    this.bgm = true;
    this.plucks = new Map();
    this.nextNote = 0;
    this.melody = 4;
    this.noteCount = 0;
    this.lastPop = 0;
    this.lastCrack = 0;
  }

  get state() {
    return this.ctx ? this.ctx.state : "none";
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
      } catch {
        return;
      }
      this.build();
    }
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
  }

  suspend() {
    this.scrubOff();
    this.pourOff();
    if (this.ctx && this.ctx.state === "running") this.ctx.suspend().catch(() => {});
  }

  noiseBuffer(seconds, smooth) {
    const c = this.ctx,
      b = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate),
      d = b.getChannelData(0);
    let v = 0;
    for (let i = 0; i < d.length; i++) {
      v = smooth * v + (1 - smooth) * (Math.random() * 2 - 1);
      d[i] = v;
    }
    let peak = 0;
    for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
    for (let i = 0; i < d.length; i++) d[i] /= peak || 1;
    return b;
  }

  gritBuffer() {
    // Sparse, tiny crackles: the "grain" of a towel dragging on skin.
    const c = this.ctx,
      b = c.createBuffer(1, Math.floor(c.sampleRate * 1.7), c.sampleRate),
      d = b.getChannelData(0);
    let i = 0;
    while (i < d.length) {
      i += Math.floor(c.sampleRate * (0.004 + Math.random() * 0.03));
      const len = Math.floor(c.sampleRate * (0.0006 + Math.random() * 0.0025)),
        amp = 0.25 + Math.random() * 0.75;
      for (let k = 0; k < len && i + k < d.length; k++)
        d[i + k] += amp * (Math.random() * 2 - 1) * (1 - k / len);
    }
    return b;
  }

  build() {
    const c = this.ctx;
    this.master = c.createGain();
    this.master.gain.value = 0.9;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(c.destination);
    this.sfxBus = c.createGain();
    this.sfxBus.gain.value = this.sfx ? 1 : 0;
    this.sfxBus.connect(this.master);
    this.bgmBus = c.createGain();
    this.bgmBus.gain.value = this.bgm ? 1 : 0;
    this.bgmBus.connect(this.master);
    // A soft room echo for the music and drips only.
    const delay = c.createDelay(1);
    delay.delayTime.value = 0.23;
    const fb = c.createGain();
    fb.gain.value = 0.32;
    const wet = c.createGain();
    wet.gain.value = 0.35;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2400;
    this.echoIn = c.createGain();
    this.echoIn.connect(delay);
    delay.connect(lp).connect(fb).connect(delay);
    lp.connect(wet).connect(this.bgmBus);

    this.pink = this.noiseBuffer(2.2, 0.72);
    const scrubSrc = c.createBufferSource();
    scrubSrc.buffer = this.pink;
    scrubSrc.loop = true;
    this.scrubBp = c.createBiquadFilter();
    this.scrubBp.type = "bandpass";
    this.scrubBp.frequency.value = 900;
    this.scrubBp.Q.value = 0.8;
    this.scrubGain = c.createGain();
    this.scrubGain.gain.value = 0;
    scrubSrc.connect(this.scrubBp).connect(this.scrubGain).connect(this.sfxBus);
    scrubSrc.start();

    const gritSrc = c.createBufferSource();
    gritSrc.buffer = this.gritBuffer();
    gritSrc.loop = true;
    this.gritHp = c.createBiquadFilter();
    this.gritHp.type = "highpass";
    this.gritHp.frequency.value = 2200;
    this.gritGain = c.createGain();
    this.gritGain.gain.value = 0;
    gritSrc.connect(this.gritHp).connect(this.gritGain).connect(this.sfxBus);
    gritSrc.start();

    const pourSrc = c.createBufferSource();
    pourSrc.buffer = this.noiseBuffer(2, 0.45);
    pourSrc.loop = true;
    this.pourBp = c.createBiquadFilter();
    this.pourBp.type = "bandpass";
    this.pourBp.frequency.value = 600;
    this.pourBp.Q.value = 1.6;
    this.pourGain = c.createGain();
    this.pourGain.gain.value = 0;
    pourSrc.connect(this.pourBp).connect(this.pourGain).connect(this.sfxBus);
    pourSrc.start();

    // Quiet bathhouse room tone, part of the music bus.
    const room = c.createBufferSource();
    room.buffer = this.noiseBuffer(3, 0.97);
    room.loop = true;
    const roomLp = c.createBiquadFilter();
    roomLp.type = "lowpass";
    roomLp.frequency.value = 320;
    const roomGain = c.createGain();
    roomGain.gain.value = 0.05;
    room.connect(roomLp).connect(roomGain).connect(this.bgmBus);
    room.start();

    for (const f of [...PENTA, ...LOW]) this.plucks.set(f, this.makePluck(f));
    this.nextNote = c.currentTime + 0.6;
    this.timer = setInterval(() => this.schedule(), 200);
  }

  makePluck(freq) {
    // Karplus-Strong string, a soft gayageum-like pluck.
    const c = this.ctx,
      sr = c.sampleRate,
      len = Math.floor(sr * 1.8),
      b = c.createBuffer(1, len, sr),
      d = b.getChannelData(0),
      n = Math.max(2, Math.round(sr / freq));
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
    for (let i = n; i < len; i++) d[i] = 0.497 * (d[i - n] + d[i - n + 1]);
    for (let i = 1; i < len; i++) d[i] = 0.6 * d[i] + 0.4 * d[i - 1];
    return b;
  }

  pluck(freq, when, vol, bus) {
    const c = this.ctx;
    if (!c) return;
    const s = c.createBufferSource(),
      g = c.createGain();
    if (!this.plucks.has(freq)) this.plucks.set(freq, this.makePluck(freq));
    s.buffer = this.plucks.get(freq);
    g.gain.value = vol;
    s.connect(g).connect(bus);
    if (bus === this.bgmBus) g.connect(this.echoIn);
    s.start(when);
  }

  schedule() {
    const c = this.ctx;
    if (!c || c.state !== "running") return;
    while (this.nextNote < c.currentTime + 0.5) {
      const t = this.nextNote;
      this.noteCount++;
      if (this.noteCount % 8 === 1) this.pluck(LOW[(this.noteCount >> 3) % 2], t, 0.07, this.bgmBus);
      if (Math.random() < 0.78) {
        this.melody = Math.max(0, Math.min(PENTA.length - 1, this.melody + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
        this.pluck(PENTA[this.melody], t, 0.045, this.bgmBus);
      }
      if (Math.random() < 0.06) this.drip(t + 0.3);
      this.nextNote += [0.6, 0.6, 0.9, 1.2][Math.floor(Math.random() * 4)];
    }
  }

  drip(when) {
    const c = this.ctx,
      o = c.createOscillator(),
      g = c.createGain(),
      t = when ?? c.currentTime;
    o.type = "sine";
    o.frequency.setValueAtTime(1500 + Math.random() * 500, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.09);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(this.bgmBus);
    g.connect(this.echoIn);
    o.start(t);
    o.stop(t + 0.16);
  }

  setSfx(on) {
    this.sfx = on;
    if (this.sfxBus) this.sfxBus.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.03);
  }

  setBgm(on) {
    this.bgm = on;
    if (this.bgmBus) this.bgmBus.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.08);
  }

  // intensity 0..1 from finger speed. layer: 1 = outer grime, 2 = fine film, 3 = egg shell.
  setScrub(intensity, layer) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime,
      k = Math.max(0, Math.min(1, intensity));
    const base = layer === 3 ? 2300 : layer === 2 ? 1700 : 720;
    this.scrubBp.frequency.setTargetAtTime(base + k * (layer === 1 ? 700 : 900), t, 0.04);
    this.scrubBp.Q.value = layer === 2 ? 1.1 : 0.8;
    this.scrubGain.gain.setTargetAtTime(k * (layer === 2 ? 0.16 : 0.24), t, 0.03);
    this.gritHp.frequency.setTargetAtTime(layer === 2 ? 3600 : 2200, t, 0.05);
    this.gritGain.gain.setTargetAtTime(k * (layer === 3 ? 0.55 : layer === 2 ? 0.18 : 0.42), t, 0.03);
  }

  scrubOff() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.scrubGain.gain.setTargetAtTime(0, t, 0.035);
    this.gritGain.gain.setTargetAtTime(0, t, 0.035);
  }

  burst(freq, q, dur, vol, type = "bandpass") {
    const c = this.ctx;
    if (!c) return;
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime;
    s.buffer = this.pink;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.sfxBus);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.02);
  }

  pop() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (now - this.lastPop < 0.07) return;
    this.lastPop = now;
    this.burst(1400 + Math.random() * 900, 5, 0.035, 0.22);
  }

  crack() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (now - this.lastCrack < 0.06) return;
    this.lastCrack = now;
    this.burst(3800 + Math.random() * 1500, 3, 0.025, 0.3, "highpass");
  }

  tone(freq, when, dur, vol, type = "sine") {
    const c = this.ctx,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g).connect(this.sfxBus);
    o.start(when);
    o.stop(when + dur + 0.02);
  }

  tick() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(1318.5, t, 0.18, 0.06);
    this.tone(1975.5, t + 0.05, 0.22, 0.035);
  }

  ouch() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.tone(196, t, 0.16, 0.08, "triangle");
  }

  chime() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523.25, 587.33, 659.25, 783.99, 880.0].forEach((f, i) => this.pluck(f, t + i * 0.09, 0.16, this.sfxBus));
  }

  // A guest's relaxed exhale: breathy noise that falls in pitch. big = the "done" sigh.
  sigh(big) {
    const c = this.ctx;
    if (!c) return;
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime,
      dur = big ? 1.25 : 0.95;
    s.buffer = this.pink;
    f.type = "bandpass";
    f.Q.value = 1;
    f.frequency.setValueAtTime(big ? 1100 : 950, t);
    f.frequency.exponentialRampToValueAtTime(380, t + dur);
    // loud enough to sit above a scrub that is still going (0.15 was buried, measured 11/29)
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(big ? 0.5 : 0.42, t + 0.14);
    // hold the breath out, then let it go (a straight exponential fade sounded like a short puff)
    g.gain.linearRampToValueAtTime(big ? 0.3 : 0.25, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.sfxBus);
    s.start(t, Math.random() * 1);
    s.stop(t + dur + 0.02);
    if (big) [783.99, 1046.5].forEach((fr, i) => this.pluck(fr, t + 0.25 + i * 0.12, 0.14, this.sfxBus));
  }

  // The outer grime is off: a short rubber-on-clean-skin squeak ("ppodeuk").
  squeak() {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime;
    // hush the grime pops for a moment: they sit in the same band and buried the squeak in play
    this.lastPop = t + 0.32;
    [0, 0.08, 0.17].forEach((d, i) => {
      const o = c.createOscillator(),
        f = c.createBiquadFilter(),
        g = c.createGain(),
        w = t + d,
        lo = 1150 + i * 180;
      o.type = "triangle";
      o.frequency.setValueAtTime(lo, w);
      o.frequency.exponentialRampToValueAtTime(lo * 1.7, w + 0.055);
      // tonal, so it cuts through the inner-layer scrub noise that sits in the same band
      f.type = "lowpass";
      f.frequency.value = 4200;
      g.gain.setValueAtTime(0.0001, w);
      g.gain.exponentialRampToValueAtTime(0.2, w + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, w + 0.075);
      o.connect(f).connect(g).connect(this.sfxBus);
      o.start(w);
      o.stop(w + 0.09);
    });
    this.pluck(1046.5, t + 0.26, 0.12, this.sfxBus);
  }

  star(i) {
    if (!this.ctx) return;
    this.pluck([659.25, 783.99, 880.0][i] || 880, this.ctx.currentTime, 0.2, this.sfxBus);
  }

  splash() {
    const c = this.ctx;
    if (!c) return;
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime;
    s.buffer = this.pink;
    f.type = "lowpass";
    f.frequency.setValueAtTime(5200, t);
    f.frequency.exponentialRampToValueAtTime(500, t + 1.0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.42, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    s.connect(f).connect(g).connect(this.sfxBus);
    s.start(t);
    s.stop(t + 1.15);
    for (let i = 0; i < 5; i++) {
      const o = c.createOscillator(),
        dg = c.createGain(),
        w = t + 0.25 + Math.random() * 0.6;
      o.frequency.setValueAtTime(900 + Math.random() * 900, w);
      o.frequency.exponentialRampToValueAtTime(350, w + 0.07);
      dg.gain.setValueAtTime(0.0001, w);
      dg.gain.exponentialRampToValueAtTime(0.04, w + 0.004);
      dg.gain.exponentialRampToValueAtTime(0.0001, w + 0.1);
      o.connect(dg).connect(this.sfxBus);
      o.start(w);
      o.stop(w + 0.12);
    }
  }

  pour(level) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.pourBp.frequency.setTargetAtTime(420 + level * 900, t, 0.05);
    this.pourGain.gain.setTargetAtTime(0.2, t, 0.04);
  }

  pourOff() {
    if (!this.ctx) return;
    this.pourGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
  }
}
