// All sound is made here, from noise and a few strings. The line hums; the hum rises as she nears. The rhyme is only
// ever heard from the end of the thread, and the closer it is the more of it there is.
const RHYME = [0, 3, 7, 3, 5, 3, 2, 0, -5, 0, 3, 2, 0]; // our own little tune, in steps from the home note

export class House {
  start() {
    if (this.ctx) return void this.ctx.resume();
    const ctx = (this.ctx = new AudioContext());
    this.out = ctx.createGain();
    this.out.gain.value = 0.7;
    this.room = ctx.createConvolver();
    this.room.buffer = this.emptyRoom(2.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.out.connect(ctx.destination);
    this.room.connect(wet).connect(ctx.destination);
    this.hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.hum = this.string(73.4, 'sawtooth');
    this.air = this.wind();
    this.nextNote = 0;
    this.note = 0;
  }

  emptyRoom(secs) {
    const n = this.ctx.sampleRate * secs, b = this.ctx.createBuffer(2, n, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) for (let i = 0, d = b.getChannelData(c); i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2;
    return b;
  }

  string(pitch, type) {
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = pitch;
    f.frequency.value = 220;
    g.gain.value = 0;
    o.connect(f).connect(g).connect(this.out);
    o.start();
    return { o, f, g };
  }

  wind() {
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.hiss;
    s.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 180;
    g.gain.value = 0.05;
    s.connect(f).connect(g).connect(this.out);
    s.start();
    return { f, g };
  }

  tone(pitch, secs, loud, { type = 'triangle', to = pitch, wait = 0, pan = 0 } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + wait, o = this.ctx.createOscillator(), g = this.ctx.createGain(), p = this.ctx.createStereoPanner();
    o.type = type;
    o.frequency.setValueAtTime(pitch, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + secs);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(loud, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
    p.pan.value = pan;
    o.connect(g).connect(p);
    p.connect(this.out);
    p.connect(this.room);
    o.start(t);
    o.stop(t + secs + 0.05);
  }

  knock(cut, secs, loud, { type = 'lowpass', wait = 0, pan = 0 } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + wait, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(), p = this.ctx.createStereoPanner();
    s.buffer = this.hiss;
    f.type = type;
    f.frequency.value = cut;
    g.gain.setValueAtTime(loud, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
    p.pan.value = pan;
    s.connect(f).connect(g).connect(p);
    p.connect(this.out);
    p.connect(this.room);
    s.start(t, Math.random() * 0.5);
    s.stop(t + secs);
  }

  // called every frame: hum, footsteps, heart, and her humming down the line
  listen(night, dt) {
    if (!this.ctx) return;
    const { girl } = night, nan = night.nearestNan(), now = this.ctx.currentTime, gap = night.gap(nan), d = nan ? Math.hypot(nan.x - girl.x, nan.z - girl.z) : 40;
    const near = gap === null ? 0 : Math.max(0, 1 - gap / 22);
    this.hum.o.frequency.setTargetAtTime(73.4 * (1 + near * near * 1.1), now, 0.2);
    this.hum.f.frequency.setTargetAtTime(180 + near * 900, now, 0.2);
    this.hum.g.gain.setTargetAtTime(night.line && gap !== null ? 0.012 + near * near * 0.09 : 0, now, 0.25);
    this.air.g.gain.setTargetAtTime(night.line ? 0.05 : 0.015, now, 0.6);
    if (Math.floor(girl.walked / 0.72) !== this.steps) {
      this.steps = Math.floor(girl.walked / 0.72);
      this.knock(girl.gait === 'running' ? 520 : 300, 0.11, girl.gait === 'running' ? 0.3 : 0.14);
      if (Math.random() < 0.13) this.tone(190 + Math.random() * 90, 0.28, 0.035, { type: 'sawtooth', to: 150 });
    }
    this.beat = (this.beat || 0) + dt * (0.9 + near * 1.5);
    if (this.beat > 1 && near > 0.35) {
      this.beat = 0;
      this.tone(58, 0.16, 0.3 * near, { type: 'sine', to: 38 });
      this.tone(52, 0.16, 0.2 * near, { type: 'sine', to: 36, wait: 0.17 });
    }
    if (!nan || nan.mode === 'waiting' || now < this.nextNote) return;
    const pan = Math.max(-1, Math.min(1, (nan.x - girl.x) / 8)), loud = 0.09 * Math.max(0, 1 - d / 13), step = RHYME[this.note++ % RHYME.length];
    this.nextNote = now + (nan.mode === 'sewn' ? 0.9 : 0.52);
    if (loud > 0.004) this.tone(329.6 * 2 ** (step / 12), 0.7, loud, { type: 'sine', pan });
  }

  hear(news) {
    const say = {
      plucked: () => { this.tone(392, 1.6, 0.2); this.tone(196, 1.8, 0.12, { type: 'sawtooth' }); this.tone(370, 1.1, 0.06, { wait: 0.5 }); },
      'takes-the-end': () => { this.knock(160, 0.8, 0.5); this.tone(98, 2.6, 0.16, { type: 'sawtooth', to: 73 }); },
      'sewn-in': () => { [0, 0.07, 0.14, 0.21, 0.28].forEach((w, i) => this.knock(2600 + i * 300, 0.05, 0.3, { type: 'bandpass', wait: w })); this.tone(147, 1.6, 0.2, { to: 110, wait: 0.3 }); },
      snipped: () => { this.knock(4200, 0.07, 0.5, { type: 'highpass' }); this.tone(1200, 0.5, 0.12, { to: 90 }); },
      'tied-on': () => this.tone(262, 0.5, 0.12),
      pinned: () => this.knock(3200, 0.05, 0.35, { type: 'bandpass' }),
      pricked: () => this.tone(880, 0.25, 0.09, { to: 620 }),
      found: () => { this.tone(523, 0.5, 0.1); this.tone(659, 0.7, 0.1, { wait: 0.12 }); },
      reaching: () => { this.knock(900, 0.75, 0.35, { type: 'bandpass' }); this.tone(620, 0.75, 0.12, { type: 'sawtooth', to: 980 }); },
      missed: () => this.knock(240, 0.3, 0.5),
      'black-thread': () => { this.tone(740, 0.9, 0.2, { type: 'sawtooth', to: 720 }); this.knock(3000, 0.2, 0.3, { type: 'bandpass' }); },
      'wound-in': () => { for (let i = 0; i < 6; i++) this.knock(1400, 0.04, 0.3, { type: 'bandpass', wait: i * 0.07 }); },
      'covers-her-face': () => this.tone(520, 1.2, 0.08, { type: 'sawtooth', to: 240 }),
      'she-has-you': () => { this.out.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.01); this.knock(420, 1.4, 0.9); [55, 58.3, 82].forEach((p) => this.tone(p, 3, 0.25, { type: 'sawtooth', to: p * 0.8 })); },
      'walked-out': () => [262, 330, 392, 523].forEach((p, i) => this.tone(p, 1.8, 0.1, { wait: i * 0.18 })),
      thimble: () => this.tone(1568, 0.9, 0.2, { type: 'sine' }),
      'torch-dead': () => this.knock(1800, 0.05, 0.4, { type: 'bandpass' }),
    }[news.what];
    if (this.ctx) say?.();
  }

  hush() {
    if (!this.ctx) return;
    this.hum.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
  }

  mute() {
    this.quiet = !this.quiet;
    this.out?.gain.setTargetAtTime(this.quiet ? 0 : 0.7, this.ctx.currentTime, 0.02);
    return this.quiet;
  }
}
