// Kullanım: node render.js plan | node render.js frames <f0> <f1> <worker>
const { chromium } = require('playwright'); const fs = require('fs');
const VO = JSON.parse(fs.readFileSync('vo.json')); const FPS = 25, THINK = 4.0;
const DURS = VO.lines.map(l => +(l.dur + 0.15).toFixed(3));
const ENV = VO.lines.map(l => l.env);
const INIT = `
  window.__DURS = ${JSON.stringify(DURS)};
  window.__V = 0; performance.now = () => window.__V * 1000; Date.now = () => 1.7e12 + window.__V * 1000;
  window.__Q = []; let __id = 1;
  window.setTimeout = (fn, ms) => { const id = __id++; window.__Q.push({ id, at: window.__V + (ms || 0) / 1000, fn }); return id; };
  window.clearTimeout = id => { window.__Q = window.__Q.filter(x => x.id !== id); };
  window.setInterval = () => 0; window.clearInterval = () => {};
  window.requestAnimationFrame = () => 0;
  window.__tick = () => { const due = window.__Q.filter(x => x.at <= window.__V); window.__Q = window.__Q.filter(x => x.at > window.__V); due.forEach(x => { try { typeof x.fn === 'function' && x.fn(); } catch (e) {} }); };
`;
async function open(b) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  p.on('pageerror', e => console.error('PAGEERR', e.message));
  await p.addInitScript(INIT);
  await p.goto('file:///home/user/asiurtf/bu-iste-bir-oyun-var.html');
  await p.addStyleTag({ content: `#topbar,#controls,#startScreen,#exam{display:none!important} #quizNext,#quizSpeak{visibility:hidden!important} body{margin:0;overflow:hidden;background:#000}
    #stageWrap{position:fixed!important;inset:0!important;width:1280px!important;height:720px!important;padding:0!important;margin:0!important;max-width:none!important}
    #stage{width:1280px!important;height:720px!important;max-width:none!important;border-radius:0!important;margin:0!important;aspect-ratio:auto!important}` });
  await p.evaluate(ENVJ => {
    Speech.ok = false; Speech.enabled = false;
    $('startScreen').classList.add('hidden'); Player.started = true; Player.playing = true; resize();
    window.__LOG = []; Snd.ctx = null;
    Snd.step = s => window.__LOG.push(['step', window.__O, s]);
    Snd.play = n => window.__LOG.push(['sfx', window.__O, n]);
    LINES.forEach((l, i) => l._i = i);
    SCENES.forEach(sc => { const S = sc.S; S.talk = (who, t) => {
      const l = S.cur(t); if (!l || l.who !== who || Player.quiz) return 0;
      const e = ENVJ[l._i], k = Math.floor((t - l.t) * 50); const v = Math.max(e[k] || 0, (e[k + 1] || 0) * 0.7);
      return v > 0.06 ? Math.min(1, 0.15 + v) : 0; }; });
    window.__anim = new WeakMap();
  }, ENV);
  return p;
}
function plan(info) {
  const quizzes = info.quiz.map(q => { const v = VO.quiz[q.q]; const qd = v.q.dur, fd = v.fb.dur;
    return { ...q, qd, fd, ans: 0.5 + qd + THINK, hold: 0.5 + qd + THINK + 0.5 + fd + 1.4 }; });
  let off = 0; quizzes.forEach(q => { q.o0 = q.gT + off; off += q.hold; });
  const outOf = T => { let o = T; for (const q of quizzes) if (q.gT < T - 1e-9 || (q.gT <= T && false)) o += q.hold; return o; };
  return { quizzes, total: info.TOTAL + off, outOf };
}
function stateAt(P, o) {
  let off = 0;
  for (const q of P.quizzes) { if (o < q.o0) return { T: o - off }; if (o < q.o0 + q.hold) return { quiz: q, lt: o - q.o0 }; off += q.hold; }
  return { T: o - off };
}
(async () => {
  const mode = process.argv[2]; const b = await chromium.launch();
  const p = await open(b);
  const info = await p.evaluate(() => ({ TOTAL, quiz: EVENTS.filter(e => e.type === 'quiz').map(e => ({ q: e.q, gT: e.gT })),
    sfx: EVENTS.filter(e => e.type === 'sfx').map(e => ({ gT: e.gT, name: e.name })), lines: LINES.map(l => ({ gT: l.gT, who: l.who })),
    scenes: SCENES.map(s => ({ start: s.start, dur: s.dur, mood: s.mood, amb: s.amb, title: s.title })), answers: Object.fromEntries(Object.entries(QUIZ).map(([k, v]) => [k, v.a])) }));
  const P = plan(info);
  if (mode === 'plan') {
    const o = T => P.outOf(T);
    const out = { FPS, total: P.total, frames: Math.ceil(P.total * FPS),
      lines: info.lines.map((l, i) => ({ i, o: o(l.gT), who: l.who })), sfx: info.sfx.map(s => ({ o: o(s.gT), name: s.name })),
      scenes: info.scenes.map(s => ({ ...s, o: o(s.start) })), quizzes: P.quizzes };
    fs.writeFileSync('plan.json', JSON.stringify(out, null, 1)); console.log('total', P.total, 'frames', out.frames); await b.close(); return;
  }
  const f0 = +process.argv[3], f1 = +process.argv[4], W = process.argv[5];
  fs.mkdirSync('frames', { recursive: true });
  const warm = Math.max(0, f0 - 40); const t0 = Date.now();
  for (let f = warm; f < f1; f++) {
    const o = f / FPS, st = stateAt(P, o);
    await p.evaluate(([o, st, ans, THINK]) => {
      window.__V = o; window.__O = o; window.__tick();
      if (st.quiz) {
        const q = st.quiz;
        if (!Player.quiz || Player.quiz.q !== q.q) { Player.T = q.gT; openQuiz({ type: 'quiz', q: q.q, gT: q.gT }); window.__ans = false; }
        const fb = $('quizFeedback');
        if (st.lt < q.ans) {
          if (st.lt > 0.5 + q.qd) { fb.className = 'quiz-fb'; fb.style.background = '#fff4c2'; fb.style.color = '#5a3e00'; fb.textContent = '🤔 Düşün bakalım... ' + Math.ceil(q.ans - st.lt) + '   (İstersen videoyu durdur!)'; }
        } else if (!window.__ans) { window.__ans = true; fb.style.background = ''; fb.style.color = ''; answerQuiz(ans[q.q]);
          const Q = QUIZ[q.q]; fb.textContent = '⭐ Doğru cevap: ' + Q.o[Q.a] + '! ' + Q.exp; }
      } else {
        if (Player.quiz) { $('quizLayer').classList.add('hidden'); Player.quiz = null; }
        Player.T = st.T;
      }
      render(1 / 25);
      for (const a of document.getAnimations()) { if (!window.__anim.has(a)) window.__anim.set(a, o); a.pause(); a.currentTime = (o - window.__anim.get(a)) * 1000; }
    }, [o, st, info.answers, THINK]);
    if (f >= f0) await p.screenshot({ path: `frames/${String(f).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 90 });
    if (f % 250 === 0) console.log(`W${W} frame ${f}/${f1} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  const log = await p.evaluate(() => window.__LOG);
  fs.writeFileSync(`log_${W}.json`, JSON.stringify(log.filter(x => x[1] >= f0 / FPS && x[1] < f1 / FPS)));
  await b.close();
})();
