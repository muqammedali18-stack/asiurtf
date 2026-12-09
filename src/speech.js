// ===================== TÜRKÇE SESLENDİRME (Web Speech API) =====================
const Speech = {
  ok: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  enabled: true, voices: [], tr: [], female: null, male: null,
  busy: false, started: false, startedAt: 0, lineRef: null, utt: null, pending: null,
  init(cb) {
    if (!this.ok) { cb && cb(); return; }
    const load = () => {
      this.voices = speechSynthesis.getVoices() || [];
      this.tr = this.voices.filter(v => /^tr/i.test(v.lang) || /türk|turk/i.test(v.name));
      const fem = /yelda|emel|seda|filiz|zeynep|female|kadın|google/i, mal = /tolga|cem|ahmet|male|erkek/i;
      this.female = this.tr.find(v => fem.test(v.name) && !/male/i.test(v.name.replace(/female/i, ''))) || this.tr[0] || null;
      this.male = this.tr.find(v => mal.test(v.name) && !/female/i.test(v.name)) || this.tr.find(v => v !== this.female) || this.female;
      cb && cb();
    };
    load();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', load);
    else speechSynthesis.onvoiceschanged = load;
  },
  hasTurkish() { return this.tr.length > 0; },
  clean(s) {
    return s.replace(/["“”«»]/g, '').replace(/\.\.\./g, ', ').replace(/!+/g, '!').replace(/–|—/g, ', ');
  },
  utter(text, { pitch = 1, rate = 1, voice = 'f' } = {}, onEnd) {
    const u = new SpeechSynthesisUtterance(this.clean(text));
    u.lang = 'tr-TR';
    const v = voice === 'm' ? this.male : this.female;
    if (v) u.voice = v;
    u.pitch = Math.max(0, Math.min(2, pitch));
    u.rate = Math.max(0.5, Math.min(1.6, rate));
    u.volume = 1;
    u.onstart = () => { if (this.utt === u) this.started = true; };
    const fin = () => { if (this.utt === u) { this.busy = false; this.lineRef = null; this.utt = null; onEnd && onEnd(); } };
    u.onend = fin; u.onerror = fin;
    return u;
  },
  _go(u) {
    this.utt = u; this.busy = true; this.started = false; this.startedAt = performance.now();
    clearTimeout(this.pending);
    if (speechSynthesis.speaking || speechSynthesis.pending) {
      speechSynthesis.cancel();
      this.pending = setTimeout(() => { if (this.utt === u) speechSynthesis.speak(u); }, 70);
    } else speechSynthesis.speak(u);
  },
  // Animasyondaki bir replik
  sayLine(line) {
    if (!this.ok || !this.enabled) return;
    const p = CH[line.who] || CH.narr;
    const u = this.utter(line.say || line.text, { pitch: p.pitch, rate: (p.rate || 1) * (line.rate || 1), voice: p.voice });
    this.lineRef = line;
    this._go(u);
  },
  // Soru okuma vb. serbest konuşma
  say(text, who = 'narr', onEnd) {
    if (!this.ok || !this.enabled) { onEnd && onEnd(); return; }
    const p = CH[who] || CH.narr;
    const u = this.utter(text, { pitch: p.pitch, rate: p.rate, voice: p.voice }, onEnd);
    this.lineRef = null;
    this._go(u);
  },
  cancel() {
    clearTimeout(this.pending);
    this.utt = null; this.busy = false; this.lineRef = null; this.started = false;
    if (this.ok) speechSynthesis.cancel();
  },
  // Konuşma motoru hiç başlamazsa (izin yok, ses yok) animasyonu bekletme
  watchdog() {
    if (this.busy && !this.started && performance.now() - this.startedAt > 2500) { this.busy = false; }
    // Bazı tarayıcılarda onend gelmez: konuşma bittiyse serbest bırak
    if (this.busy && this.started && this.ok && !speechSynthesis.speaking && !speechSynthesis.pending && performance.now() - this.startedAt > 600) {
      this.busy = false; this.lineRef = null; this.utt = null;
    }
  }
};
