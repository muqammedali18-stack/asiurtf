// ===================== SES MOTORU (tamamen kodla sentezlenir) =====================
const Snd = {
  ctx: null, on: true, master: null, music: null, sfx: null, amb: null,
  mood: null, ambType: null, running: false, nextNote: 0, step16: 0, timer: null,
  noiseBuf: null, ambTimer: 0, windNode: null, duck: 1,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0.9;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(this.ctx.destination);
    this.music = this.ctx.createGain(); this.music.gain.value = 0.10; this.music.connect(this.master);
    this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.55; this.sfx.connect(this.master);
    this.amb = this.ctx.createGain(); this.amb.gain.value = 0.35; this.amb.connect(this.master);
    const len = this.ctx.sampleRate * 2;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  setOn(v) {
    this.on = v;
    if (this.master) this.master.gain.setTargetAtTime(v ? 0.9 : 0, this.ctx.currentTime, 0.05);
  },
  setDuck(talking) {
    if (!this.music) return;
    const g = talking ? 0.055 : 0.10;
    this.music.gain.setTargetAtTime(g, this.ctx.currentTime, 0.25);
  },
  // ---------- temel yapı taşları ----------
  tone(freq, t, dur, { type = 'sine', vol = 0.3, attack = 0.005, out = null, glide = 0, filter = 0 } = {}) {
    const c = this.ctx; const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (filter) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filter; o.connect(f); node = f; }
    node.connect(g); g.connect(out || this.sfx);
    o.start(t); o.stop(t + dur + 0.05);
  },
  noise(t, dur, { vol = 0.2, type = 'bandpass', freq = 1000, q = 1, out = null, attack = 0.003, sweep = 0 } = {}) {
    const c = this.ctx; const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(freq * sweep, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out || this.sfx);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  // ---------- efektler ----------
  play(name) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime + 0.01;
    const f = this.fx[name];
    if (f) f.call(this, t);
  },
  fx: {
    chime(t) { [1046.5, 1318.5, 1568, 2093].forEach((f, i) => this.tone(f, t + i * 0.09, 0.6, { vol: 0.22, type: 'sine' })); this.tone(2637, t + 0.36, 0.9, { vol: 0.12 }); },
    star(t) { for (let i = 0; i < 8; i++) this.tone(1500 + i * 220, t + i * 0.045, 0.25, { vol: 0.1, type: 'triangle' }); },
    wrong(t) { this.tone(392, t, 0.25, { type: 'triangle', vol: 0.25 }); this.tone(311, t + 0.22, 0.45, { type: 'triangle', vol: 0.25 }); },
    pop(t) { this.tone(500, t, 0.12, { vol: 0.25, glide: 2.4 }); },
    whoosh(t) { this.noise(t, 0.5, { vol: 0.3, freq: 400, sweep: 6, q: 2, attack: 0.15 }); },
    spin(t) { for (let i = 0; i < 3; i++) this.noise(t + i * 0.55, 0.45, { vol: 0.3, freq: 300, sweep: 8, q: 3, attack: 0.15 }); },
    doorbell(t) { this.tone(659, t, 1.2, { vol: 0.3 }); this.tone(1318, t, 0.6, { vol: 0.06 }); this.tone(523, t + 0.45, 1.5, { vol: 0.3 }); this.tone(1046, t + 0.45, 0.7, { vol: 0.06 }); },
    knock(t) { for (let i = 0; i < 3; i++) { this.tone(120, t + i * 0.18, 0.12, { vol: 0.5, glide: 0.6 }); this.noise(t + i * 0.18, 0.06, { vol: 0.3, freq: 700, q: 2 }); } },
    door(t) { this.tone(180, t, 0.5, { type: 'sawtooth', vol: 0.05, glide: 1.6, filter: 900 }); this.tone(90, t + 0.45, 0.2, { vol: 0.35, glide: 0.5 }); },
    printer(t) {
      for (let i = 0; i < 16; i++) this.noise(t + i * 0.13, 0.11, { vol: 0.18, freq: 1800, q: 4 });
      this.tone(110, t, 2.1, { type: 'sawtooth', vol: 0.04, filter: 400, attack: 0.1 });
      this.noise(t + 2.1, 0.3, { vol: 0.15, freq: 3000, q: 1, sweep: 0.5 });
    },
    typing(t) { for (let i = 0; i < 14; i++) this.noise(t + i * 0.09 + Math.random() * 0.03, 0.035, { vol: 0.25, freq: 2500 + Math.random() * 1500, q: 3 }); },
    beep(t) { this.tone(880, t, 0.12, { vol: 0.15, type: 'square', filter: 2500 }); this.tone(1320, t + 0.12, 0.2, { vol: 0.15, type: 'square', filter: 2500 }); },
    ding(t) { this.tone(1760, t, 0.5, { vol: 0.15 }); this.tone(2637, t + 0.08, 0.6, { vol: 0.1 }); },
    kiss(t) { this.noise(t, 0.08, { vol: 0.25, freq: 2500, q: 2 }); this.tone(1400, t + 0.02, 0.15, { vol: 0.12, glide: 1.6 }); },
    tick(t) { for (let i = 0; i < 4; i++) this.noise(t + i * 0.5, 0.03, { vol: 0.3, freq: 3500, q: 6 }); },
    drum(t) { for (let i = 0; i < 18; i++) this.noise(t + i * 0.06, 0.05, { vol: 0.08 + i * 0.012, freq: 600, q: 0.8 }); this.tone(80, t + 1.1, 0.5, { vol: 0.6, glide: 0.5 }); this.noise(t + 1.1, 0.4, { vol: 0.3, freq: 5000, q: 0.5 }); },
    tada(t) { [[523, 659, 784], [659, 784, 1046]].forEach((ch, k) => ch.forEach(f => this.tone(f, t + k * 0.18, 0.8, { type: 'triangle', vol: 0.12 }))); },
    laugh(t) {
      for (let v = 0; v < 4; v++) {
        const base = 330 + v * 70 + Math.random() * 40; const off = v * 0.11;
        for (let i = 0; i < 6; i++) {
          const tt = t + off + i * 0.17;
          this.tone(base * (1 - i * 0.03), tt, 0.13, { type: 'sawtooth', vol: 0.05, filter: 1600, attack: 0.02 });
          this.noise(tt, 0.06, { vol: 0.04, freq: 1500, q: 1 });
        }
      }
    },
    murmur(t) {
      for (let v = 0; v < 6; v++) for (let i = 0; i < 10; i++) {
        const tt = t + i * 0.32 + Math.random() * 0.2 + v * 0.05;
        this.tone(200 + Math.random() * 200, tt, 0.22, { type: 'sawtooth', vol: 0.025, filter: 900, attack: 0.04, glide: 0.8 + Math.random() * 0.5 });
      }
    },
    munch(t) { for (let i = 0; i < 5; i++) this.noise(t + i * 0.2, 0.09, { vol: 0.2, freq: 900 + Math.random() * 400, q: 1.5 }); },
    sparkle(t) { for (let i = 0; i < 6; i++) this.tone(2000 + Math.random() * 2000, t + i * 0.06, 0.3, { vol: 0.06 }); },
    slide(t) { this.tone(300, t, 0.4, { vol: 0.15, glide: 2.5, type: 'triangle' }); },
    boing(t) { this.tone(180, t, 0.5, { vol: 0.25, glide: 2.2, type: 'sine' }); },
    bubble(t) { this.tone(600, t, 0.15, { vol: 0.15, glide: 1.8 }); },
    owl(t) { this.tone(420, t, 0.35, { vol: 0.12, glide: 0.85, attack: 0.05 }); this.tone(400, t + 0.4, 0.5, { vol: 0.12, glide: 0.8, attack: 0.05 }); },
  },
  step(surface) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime;
    if (surface === 'grass') this.noise(t, 0.09, { vol: 0.07, freq: 2200, q: 0.7, type: 'bandpass' });
    else { this.noise(t, 0.06, { vol: 0.12, freq: 500, q: 1.2 }); this.tone(90 + Math.random() * 20, t, 0.06, { vol: 0.08 }); }
  },
  // ---------- fon müziği ----------
  MOODS: {
    home:  { bpm: 92,  prog: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], lead: true,  shaker: false },
    happy: { bpm: 112, prog: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], lead: true,  shaker: true },
    tense: { bpm: 84,  prog: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]], lead: false, shaker: true },
    night: { bpm: 70,  prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], lead: false, shaker: false },
    calm:  { bpm: 80,  prog: [[53, 57, 60], [60, 64, 67], [57, 60, 64], [55, 59, 62]], lead: true,  shaker: false },
  },
  mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); },
  setScene(mood, amb) {
    this.mood = mood; this.ambType = amb;
  },
  start() {
    if (!this.ctx) return;
    if (this.running) return;
    this.running = true;
    this.nextNote = this.ctx.currentTime + 0.1;
    clearInterval(this.timer);
    this.timer = setInterval(() => this.schedule(), 40);
  },
  stop() { this.running = false; clearInterval(this.timer); },
  schedule() {
    if (!this.running || !this.ctx) return;
    const c = this.ctx;
    const M = this.MOODS[this.mood] || this.MOODS.home;
    const sp = 60 / M.bpm / 2; // sekizlik nota
    while (this.nextNote < c.currentTime + 0.25) {
      const t = this.nextNote, s = this.step16;
      const bar = Math.floor(s / 8) % 4, pos = s % 8;
      const ch = M.prog[bar];
      if (this.on) {
        if (pos === 0 || pos === 4) this.tone(this.mtof(ch[0] - 24), t, sp * 3.5, { type: 'sine', vol: 0.5, out: this.music, attack: 0.02 });
        const arp = [0, 1, 2, 1, 0, 2, 1, 2][pos];
        this.tone(this.mtof(ch[arp]), t, sp * 1.8, { type: 'triangle', vol: 0.22, out: this.music, filter: 2200 });
        if (M.lead && (s * 7 + bar) % 5 === 0) {
          const pent = [72, 74, 76, 79, 81, 84];
          const n = pent[(s * 3 + bar * 2) % pent.length];
          this.tone(this.mtof(n), t, sp * 3, { type: 'sine', vol: 0.12, out: this.music });
          this.tone(this.mtof(n + 12), t, sp * 1.5, { type: 'sine', vol: 0.03, out: this.music });
        }
        if (M.shaker && pos % 2 === 1) this.noise(t, 0.05, { vol: 0.05, freq: 7000, q: 0.7, type: 'highpass', out: this.music });
      }
      this.nextNote += sp; this.step16++;
    }
    // ortam sesleri
    const now = c.currentTime;
    if (this.on && now > this.ambTimer) {
      if (this.ambType === 'park') { this.bird(now); this.ambTimer = now + 1.5 + Math.random() * 3; }
      else if (this.ambType === 'night') { this.cricket(now); this.ambTimer = now + 0.9 + Math.random() * 0.8; }
      else if (this.ambType === 'home') { this.noise(now, 0.025, { vol: 0.06, freq: 3500, q: 6, out: this.amb }); this.ambTimer = now + 1; }
      else if (this.ambType === 'morning') { if (Math.random() < 0.5) this.bird(now, 0.5); this.ambTimer = now + 2.5 + Math.random() * 3; }
      else this.ambTimer = now + 1;
    }
  },
  bird(t, v = 1) {
    const base = 2600 + Math.random() * 1600; const n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      const tt = t + i * (0.09 + Math.random() * 0.05);
      o.frequency.setValueAtTime(base, tt);
      o.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * 0.4), tt + 0.05);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, tt + 0.08);
      g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.06 * v, tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.09);
      o.connect(g); g.connect(this.amb); o.start(tt); o.stop(tt + 0.12);
    }
  },
  cricket(t) {
    for (let i = 0; i < 3; i++) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(); const tt = t + i * 0.07;
      o.frequency.value = 4300; g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.025, tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.05);
      o.connect(g); g.connect(this.amb); o.start(tt); o.stop(tt + 0.07);
    }
  }
};
