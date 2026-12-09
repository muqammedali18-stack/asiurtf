const { chromium } = require('playwright'); const fs = require('fs');
const P = JSON.parse(fs.readFileSync('plan.json')); const VO = JSON.parse(fs.readFileSync('vo.json'));
const logs = [0, 1, 2, 3].flatMap(w => JSON.parse(fs.readFileSync(`log_${w}.json`)));
const ev = [];
P.scenes.forEach(s => ev.push([s.o, 'scene', s.mood, s.amb]));
P.sfx.forEach(s => ev.push([s.o, 'sfx', s.name]));
logs.forEach(l => ev.push([l[1], l[0], l[2]]));
const talk = [];
P.lines.forEach(l => talk.push([l.o, l.o + VO.lines[l.i].dur]));
P.quizzes.forEach(q => { const v = VO.quiz[q.q]; talk.push([q.o0 + 0.5, q.o0 + 0.5 + v.q.dur]); talk.push([q.o0 + q.ans + 0.5, q.o0 + q.ans + 0.5 + v.fb.dur]); });
talk.forEach(([a, b]) => { ev.push([a, 'duck', true]); ev.push([b + 0.2, 'duck', false]); });
ev.sort((a, b) => a[0] - b[0]);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/asiurtf/bu-iste-bir-oyun-var.html');
  const SEG = 60, OV = 3, SR = 44100; const total = P.total + 1;
  const outN = Math.ceil(total * SR); const mix = new Float32Array(outN + (SEG + OV) * SR);
  await p.evaluate(() => { window.__st = { nextNote: 0.1, step16: 0, ambTimer: 0, mood: null, amb: null, duckN: 0 }; });
  for (let s0 = 0; s0 < total; s0 += SEG) {
    const evs = ev.filter(e => e[0] >= s0 && e[0] < s0 + SEG);
    const n = await p.evaluate(async ([evs, s0, SEG, OV, SR]) => {
      const real = new OfflineAudioContext(1, (SEG + OV) * SR, SR); let VT = 0;
      const proxy = new Proxy(real, { get(t, k) { if (k === 'currentTime') return VT; if (k === 'state') return 'running'; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; } });
      window.AudioContext = function () { return proxy; };
      const st = window.__st;
      Snd.ctx = null; Snd.init(); Snd.running = true; Snd.nextNote = st.nextNote; Snd.step16 = st.step16; Snd.ambTimer = st.ambTimer;
      Snd.setScene(st.mood, st.amb); if (st.duckN > 0) Snd.music.gain.value = 0.055;
      let i = 0;
      for (VT = 0; VT < SEG; VT += 0.02) {
        while (i < evs.length && evs[i][0] - s0 <= VT) {
          const e = evs[i++];
          if (e[1] === 'scene') Snd.setScene(e[2], e[3]);
          else if (e[1] === 'sfx') Snd.play(e[2]);
          else if (e[1] === 'step') Snd.step(e[2]);
          else if (e[1] === 'duck') { st.duckN += e[2] ? 1 : -1; Snd.setDuck(st.duckN > 0); }
        }
        Snd.schedule();
      }
      st.nextNote = Snd.nextNote - SEG; st.step16 = Snd.step16; st.ambTimer = Snd.ambTimer - SEG; st.mood = Snd.mood; st.amb = Snd.ambType;
      const buf = await real.startRendering(); const d = buf.getChannelData(0);
      const i16 = new Int16Array(d.length); for (let k = 0; k < d.length; k++) i16[k] = Math.max(-32767, Math.min(32767, d[k] * 32767));
      const a = new Uint8Array(i16.buffer); let bin = ''; for (let k = 0; k < a.length; k += 0x8000) bin += String.fromCharCode.apply(null, a.subarray(k, k + 0x8000));
      return btoa(bin);
    }, [evs, s0, SEG, OV, SR]);
    const pcm = new Int16Array(new Uint8Array(Buffer.from(n, 'base64')).buffer);
    const off = Math.round(s0 * SR); for (let k = 0; k < pcm.length; k++) mix[off + k] += pcm[k] / 32767;
    console.log('seg', s0, 'done');
  }
  const o16 = new Int16Array(outN); for (let k = 0; k < outN; k++) o16[k] = Math.max(-32767, Math.min(32767, mix[k] * 32767));
  fs.writeFileSync('bg2.raw', Buffer.from(o16.buffer)); console.log('bg bytes', o16.length * 2); await b.close();
})();
