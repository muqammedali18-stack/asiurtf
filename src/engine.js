// ===================== ZAMAN ÇİZELGESİ & OYNATICI =====================
const $ = id => document.getElementById(id);
const estDur = (txt, rate = 1) => 0.45 + txt.length / (15.5 * rate);
let TOTAL = 0; const EVENTS = []; const LINES = [];

function buildTimeline() {
  let g = 0;
  SCENES.forEach((sc, si) => {
    sc.start = g; sc.marks = {}; sc.lines = []; sc.idx = si;
    let t = sc.lead ?? 0.7;
    for (const b of sc.beats) {
      if (b.pre) t += b.pre;
      b.t = t; if (b.id) sc.marks[b.id] = t;
      if (b.sfx) EVENTS.push({ gT: g + t + 0.0005, type: 'sfx', name: b.sfx });
      if (b.text) {
        const p = CH[b.who] || CH.narr;
        b.d = (window.__DURS && window.__DURS[LINES.length]) || b.dur || estDur(b.say || b.text, (p.rate || 1) * (b.rate || 1));
        b.gT = g + t; b.gEnd = g + t + b.d; b.scene = sc;
        sc.lines.push(b); LINES.push(b);
        EVENTS.push({ gT: b.gT, type: 'line', line: b });
        if (b.id) sc.marks[b.id + '_end'] = t + b.d;
        t += b.d + (b.post ?? 0.3);
      } else if (b.wait) t += b.wait;
      else if (b.quiz) { EVENTS.push({ gT: g + t, type: 'quiz', q: b.quiz }); t += 0.05; }
    }
    sc.dur = t + (sc.tail ?? 1.0);
    if (sc.cues) sc.cues(sc.S = makeS(sc)).forEach(c => EVENTS.push({ gT: g + c.t, type: 'sfx', name: c.name }));
    sc.S = makeS(sc);
    g += sc.dur;
  });
  TOTAL = g;
  EVENTS.sort((a, b) => a.gT - b.gT);
}

function makeS(sc) {
  const S = {
    at: id => sc.marks[id] ?? 1e9,
    end: id => sc.marks[id + '_end'] ?? 1e9,
    cur(t) {
      let l = null; for (const x of sc.lines) { if (x.t <= t + 1e-6) l = x; else break; }
      if (!l) return null;
      if (t <= l.t + l.d + 0.05) return l;
      if (Speech.lineRef === l && Speech.busy) return l;
      return null;
    },
    talk(who, t) {
      const l = S.cur(t); if (!l || l.who !== who) return 0;
      if (!Player.playing || Player.quiz) return 0;
      if (Speech.ok && Speech.enabled && Speech.lineRef !== l) return 0;
      const n = performance.now() / 1000;
      return 0.25 + 0.75 * Math.abs(Math.sin(n * 15.7 + hstr(who))) * (0.55 + 0.45 * Math.sin(n * 5.3));
    },
    exOf(who, t, def) { const l = S.cur(t); return l && l.who === who && l.ex ? l.ex : def; },
    lineIs(t, id) { const l = S.cur(t); return !!l && l.id === id; },
    speakerCam(t, map, def) {
      let i = -1; for (let k = 0; k < sc.lines.length; k++) if (sc.lines[k].t <= t) i = k;
      const tgt = l => { const m = l && map[l.who]; return m || def; };
      if (i < 0) return { x: def[0], y: def[1], z: def[2] };
      const a = tgt(sc.lines[i - 1]), b = tgt(sc.lines[i]); const p = ease((t - sc.lines[i].t) / 0.9);
      return { x: lerp(a[0], b[0], p) + Math.sin(t * 0.4) * 4, y: lerp(a[1], b[1], p), z: lerp(a[2], b[2], p) };
    },
  };
  return S;
}

const Player = { T: 0, playing: false, quiz: null, surface: 'floor', sceneIdx: -1, started: false, stars: 0, answered: new Set(), cc: true, holdT: 0 };
const cv = $('cv'), ctx = cv.getContext('2d');
let scale = 1;
function resize() {
  const r = cv.getBoundingClientRect(); const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.max(320, Math.round(r.width * dpr)); cv.height = Math.max(180, Math.round(r.height * dpr));
  scale = cv.width / W;
}
function sceneAt(T) { for (let i = SCENES.length - 1; i >= 0; i--) if (T >= SCENES[i].start) return SCENES[i]; return SCENES[0]; }
function lineContaining(T) { for (const l of LINES) if (T >= l.gT - 1e-6 && T < l.gEnd) return l; return null; }

// ---------- çizim döngüsü ----------
let owlVis = 0, cardState = { line: null, v: 0 }, lastNow = performance.now(), drawErr = 0, subLine = undefined;
function render(dtReal) {
  const T = Player.T, sc = sceneAt(T), t = T - sc.start;
  if (sc.idx !== Player.sceneIdx) onSceneChange(sc);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  try { sc.draw(ctx, t, sc.S); } catch (e) { if (drawErr++ < 5) console.error('Sahne çizim hatası:', sc.id, e); }
  ctx.restore();
  // perde geçişi (iris)
  const irisIn = clamp(t / 0.55), irisOut = clamp((sc.dur - t) / 0.5);
  const ir = Math.min(irisIn, irisOut);
  if (ir < 1) {
    ctx.save(); ctx.fillStyle = '#1d1236'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, ease(ir) * 780, 0, TAU, true); ctx.fill('evenodd');
    if (ir > 0.02) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(W / 2, H / 2, ease(ir) * 780, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  // anlatıcı baykuş
  const l = sc.S.cur(t);
  const owlOn = l && l.who === 'narr' && !Player.quiz;
  owlVis = clamp(owlVis + (owlOn ? 1 : -1) * dtReal * 4);
  if (owlVis > 0) {
    const s = backOut(owlVis) * 0.95;
    ctx.save(); ctx.translate(92, 515 + (1 - owlVis) * 60); ctx.globalAlpha = owlVis;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(0, 0, 76 * s, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5; ctx.stroke();
    drawOwl(ctx, 0, 6, s * 0.95, sc.S.talk('narr', t), performance.now() / 1000);
    ctx.restore();
  }
  // sınav notu kartı
  let cardLine = null;
  for (const x of sc.lines) if (x.card && t >= x.t + 0.3 && t < x.t + x.d + 1.0) cardLine = x;
  if (Speech.lineRef && Speech.lineRef.card && Speech.lineRef.scene === sc && Speech.busy) cardLine = Speech.lineRef;
  if (cardLine) cardState.line = cardLine;
  cardState.v = clamp(cardState.v + (cardLine ? 1 : -1) * dtReal * 3.5);
  if (cardState.v > 0 && cardState.line) drawFactCard(cardState.line.card, cardState.v);
  // altyazı
  updateSubs(Player.quiz ? null : l);
  updateUI();
}
function drawFactCard(card, v) {
  const p = backOut(v);
  ctx.save(); ctx.translate(1080 + (1 - p) * 420, 200); ctx.rotate(0.03 + Math.sin(performance.now() / 600) * 0.01);
  const lines = card.slice(1);
  const h = 96 + lines.length * 40;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(ctx, -160, -h / 2 + 8, 330, h, 14); ctx.fill();
  rr(ctx, -170, -h / 2, 330, h, 14); fs(ctx, '#fff3a6', INK, 4);
  circ(ctx, -5, -h / 2 + 4, 11, '#e63946', INK, 3);
  ctx.font = `900 19px ${FONT}`; ctx.fillStyle = '#e63946'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★ SINAV NOTU ★', -5, -h / 2 + 32);
  ctx.font = `900 24px ${FONT}`; ctx.fillStyle = '#3b2470'; ctx.fillText(card[0], -5, -h / 2 + 62);
  ctx.font = `900 27px ${FONT}`;
  lines.forEach((s, i) => { ctx.fillStyle = INK; ctx.fillText(s, -5, -h / 2 + 100 + i * 38); });
  ctx.restore();
}
function updateSubs(l) {
  if (l === subLine) return; subLine = l;
  const box = $('subs');
  if (!l || !Player.cc) { box.classList.remove('show'); return; }
  const p = CH[l.who] || CH.narr;
  $('subWho').textContent = p.name + ':'; $('subWho').style.background = p.col; $('subTxt').textContent = l.text;
  box.classList.add('show');
}
function onSceneChange(sc) {
  Player.sceneIdx = sc.idx; Player.surface = sc.surface || 'floor';
  Snd.setScene(sc.mood, sc.amb);
  $('chapSel').value = String(sc.idx);
  if (Player.playing && sc.idx > 0) { const ct = $('chapterToast'); ct.textContent = sc.title; ct.classList.add('show'); clearTimeout(ct._t); ct._t = setTimeout(() => ct.classList.remove('show'), 2600); }
}

function advance(dt) {
  const a = Player.T, b = Math.min(TOTAL, a + dt);
  for (const ev of EVENTS) {
    if (ev.gT <= a) continue; if (ev.gT > b) break;
    if (ev.type === 'quiz') { if (!Player.answered.has(ev.q)) { Player.T = ev.gT; openQuiz(ev); return; } }
    else if (ev.type === 'line') Speech.sayLine(ev.line);
    else if (ev.type === 'sfx') Snd.play(ev.name);
  }
  Player.T = b;
  if (b >= TOTAL - 1e-3) finish();
}
let lastDuck = null;
function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
  Speech.watchdog();
  if (Player.playing && !Player.quiz) {
    const L = Speech.lineRef;
    const hold = Speech.ok && Speech.enabled && Speech.busy && L && Player.T >= L.gEnd - 1e-3;
    if (hold) { Player.holdT += dt; if (Player.holdT > 12) { Speech.busy = false; } }
    else { Player.holdT = 0; advance(dt); }
  }
  const duck = Speech.busy; if (duck !== lastDuck) { Snd.setDuck(duck); lastDuck = duck; }
  render(dt);
  requestAnimationFrame(frame);
}

// ---------- oynatma kontrolleri ----------
function play() {
  if (Player.quiz) return;
  if (Player.T >= TOTAL - 0.05) seek(0);
  Snd.init();
  const l = lineContaining(Player.T); if (l) Player.T = l.gT - 0.001;
  Player.playing = true; Snd.start(); setPlayIcon();
}
function pause() { Player.playing = false; Speech.cancel(); Snd.stop(); setPlayIcon(); }
function togglePlay() { Player.playing ? pause() : play(); }
function seek(T, snap = true) {
  Speech.cancel();
  T = clamp(T, 0, TOTAL - 0.02);
  if (snap) { const l = lineContaining(T); if (l) T = l.gT; }
  Player.T = Math.max(0, T - 0.001);
  $('endLayer').classList.add('hidden');
}
function setPlayIcon() { $('icoPlay').innerHTML = Player.playing ? '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>' : '<path d="M7 4l13 8-13 8z"/>'; $('bPlay').setAttribute('aria-label', Player.playing ? 'Duraklat' : 'Oynat'); }
function finish() { Player.playing = false; Speech.cancel(); Snd.stop(); setPlayIcon(); $('endStars').textContent = Player.stars; $('endLayer').classList.remove('hidden'); }
const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
let lastUI = -1;
function updateUI() {
  const k = Math.round(Player.T * 10); if (k === lastUI) return; lastUI = k;
  const p = Player.T / TOTAL * 100;
  $('barFill').style.width = p + '%'; $('barKnob').style.left = p + '%'; $('tCur').textContent = fmt(Player.T);
}
function buildBar() {
  const m = $('barMarks'); m.innerHTML = '';
  SCENES.forEach((sc, i) => { if (i === 0) return; const d = document.createElement('div'); d.className = 'mk'; d.style.left = (sc.start / TOTAL * 100) + '%'; m.appendChild(d); });
  EVENTS.filter(e => e.type === 'quiz').forEach(e => { const d = document.createElement('div'); d.className = 'qm'; d.dataset.q = e.q; d.style.left = (e.gT / TOTAL * 100) + '%'; d.title = 'Soru'; m.appendChild(d); });
  $('tTot').textContent = fmt(TOTAL);
  const sel = $('chapSel'); SCENES.forEach((sc, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = sc.title; sel.appendChild(o); });
}
function chapterJump(dir) {
  const sc = sceneAt(Player.T); let i = sc.idx;
  if (dir < 0) { if (Player.T - sc.start < 2.5) i = Math.max(0, i - 1); } else i = Math.min(SCENES.length - 1, i + 1);
  seek(SCENES[i].start + 0.01, false); Player.T = SCENES[i].start; if (Player.playing) play();
}

// ---------- ara soru ----------
let curQuizEv = null;
function openQuiz(ev) {
  const q = QUIZ[ev.q]; if (!q) return;
  Player.quiz = ev; curQuizEv = ev; Speech.cancel();
  $('quizQ').textContent = q.q;
  const box = $('quizOpts'); box.innerHTML = '';
  q.o.forEach((o, i) => { const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = `<span class="let">${'ABC'[i]}</span><span></span>`; b.lastChild.textContent = o; b.onclick = () => answerQuiz(i); box.appendChild(b); });
  $('quizFeedback').className = 'quiz-fb hidden'; $('quizNext').classList.add('hidden');
  $('quizLayer').classList.remove('hidden');
  setTimeout(() => readQuiz(), 350);
}
function readQuiz() { const q = QUIZ[curQuizEv.q]; Speech.say(q.q + ' ' + q.o.map((o, i) => 'ABC'[i] + ': ' + o).join('. ') + '.', 'narr'); }
function answerQuiz(i) {
  const q = QUIZ[curQuizEv.q]; const btns = [...$('quizOpts').children];
  btns.forEach(b => b.disabled = true);
  const fb = $('quizFeedback');
  if (i === q.a) {
    btns[i].classList.add('right'); Player.stars++; Snd.play('chime'); Snd.play('star'); starBurst();
    const st = $('starCount'); $('starNum').textContent = Player.stars; st.classList.remove('bump'); void st.offsetWidth; st.classList.add('bump');
    fb.className = 'quiz-fb ok'; fb.textContent = '⭐ Aferin! Doğru cevap! ' + q.exp;
    Speech.say('Aferin! Doğru cevap! ' + q.exp, 'narr');
  } else {
    btns[i].classList.add('wrong'); btns[q.a].classList.add('right'); Snd.play('wrong');
    fb.className = 'quiz-fb no'; fb.textContent = 'Olsun, birlikte öğrenelim! Doğru cevap: “' + q.o[q.a] + '”. ' + q.exp;
    Speech.say('Olsun, birlikte öğrenelim! Doğru cevap: ' + q.o[q.a] + '. ' + q.exp, 'narr');
  }
  Player.answered.add(curQuizEv.q);
  const mk = document.querySelector(`.qm[data-q="${curQuizEv.q}"]`); if (mk) mk.classList.add('done');
  $('quizNext').classList.remove('hidden'); $('quizNext').focus();
}
function closeQuiz() {
  Speech.cancel(); $('quizLayer').classList.add('hidden');
  const ev = Player.quiz; Player.quiz = null; if (ev) Player.T = ev.gT + 0.0001;
  if (!Player.playing) play();
}
function starBurst() {
  const sb = $('starBurst'); sb.innerHTML = '';
  const star = '<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.2l7.1-.6z"/>';
  const big = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); big.setAttribute('viewBox', '0 0 24 24'); big.setAttribute('class', 'big-star'); big.innerHTML = star; sb.appendChild(big);
  for (let i = 0; i < 18; i++) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'burst-star'); s.innerHTML = star;
    const a = i / 18 * TAU, r = 180 + Math.random() * 160;
    s.style.left = 'calc(50% - 20px)'; s.style.top = 'calc(50% - 20px)';
    s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r + 'px'); s.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
    s.style.animationDelay = (Math.random() * 0.15) + 's'; s.style.fill = ['#ffd23f', '#ff7b54', '#5ccf6a', '#4fa3ff', '#ff9ecf'][i % 5];
    sb.appendChild(s);
  }
  setTimeout(() => { sb.innerHTML = ''; }, 1700);
}

// ---------- final sınavı ----------
const Exam = { order: null, sel: {}, submitted: false, warned: false };
const trLower = s => s.replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
const norm = s => trLower(s || '').replace(/[’'`]/g, '').replace(/[^a-zçğıöşüâîû0-9]/g, '').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
let focusBlank = null;
function buildExam() {
  Exam.sel = {}; Exam.submitted = false; Exam.warned = false; focusBlank = null;
  Exam.order = EXAM.mc.map(q => shuffle(q.o.map((o, i) => i)));
  const body = $('examBody'); body.innerHTML = '';
  let n = 0;
  const sec = txt => { const h = document.createElement('h2'); h.className = 'sec-title'; h.textContent = txt; body.appendChild(h); };
  const card = (id, qt) => {
    const d = document.createElement('div'); d.className = 'eq'; d.id = 'eq_' + id;
    const rd = document.createElement('button'); rd.className = 'rd'; rd.textContent = '🔈'; rd.title = 'Sesli oku'; rd.onclick = () => { Snd.init(); Speech.say(qt.replace(/____/g, 'boşluk'), 'narr'); };
    d.appendChild(rd);
    const qd = document.createElement('div'); qd.className = 'qt'; qd.innerHTML = `<span class="qn">${++n}</span>`; d.appendChild(qd);
    body.appendChild(d); return { d, qd };
  };
  sec('A) Çoktan Seçmeli Sorular (10 soru)');
  EXAM.mc.forEach((q, qi) => {
    const { d, qd } = card('mc' + qi, q.q); qd.append(q.q);
    const row = document.createElement('div'); row.className = 'eopts';
    Exam.order[qi].forEach((oi, k) => { const b = document.createElement('button'); b.className = 'eopt'; b.dataset.oi = oi; b.textContent = 'ABC'[k] + ') ' + q.o[oi]; b.onclick = () => { if (Exam.submitted) return; Exam.sel['mc' + qi] = oi; [...row.children].forEach(c => c.classList.toggle('sel', c === b)); Snd.play('pop'); }; row.appendChild(b); });
    d.appendChild(row);
  });
  sec('B) Doğru mu, Yanlış mı? (5 soru)');
  EXAM.tf.forEach((q, qi) => {
    const { d, qd } = card('tf' + qi, q.q); qd.append(q.q);
    const row = document.createElement('div'); row.className = 'eopts';
    [[true, '✔ Doğru'], [false, '✘ Yanlış']].forEach(([v, lab]) => { const b = document.createElement('button'); b.className = 'eopt'; b.dataset.v = v; b.textContent = lab; b.onclick = () => { if (Exam.submitted) return; Exam.sel['tf' + qi] = v; [...row.children].forEach(c => c.classList.toggle('sel', c === b)); Snd.play('pop'); }; row.appendChild(b); });
    d.appendChild(row);
  });
  sec('C) Boşluk Doldurma (5 soru)');
  const bank = document.createElement('div'); bank.className = 'bank';
  bank.innerHTML = '<b>Kelime kutusu: Önce boşluğa dokun, sonra kelimeyi seç. İstersen klavyeyle de yazabilirsin.</b>';
  EXAM.bank.slice().sort().forEach(w => { const c = document.createElement('button'); c.className = 'chip'; c.textContent = w; c.onclick = () => { if (Exam.submitted) return; const inp = focusBlank || [...document.querySelectorAll('.blank')].find(x => !x.value); if (inp) { inp.value = w; Snd.play('pop'); const all = [...document.querySelectorAll('.blank')]; focusBlank = all.find(x => !x.value) || null; if (focusBlank) focusBlank.focus({ preventScroll: true }); } }; bank.appendChild(c); });
  body.appendChild(bank);
  EXAM.fb.forEach((q, qi) => {
    const { d, qd } = card('fb' + qi, q.q);
    const [a, b] = q.q.split('____');
    const inp = document.createElement('input'); inp.className = 'blank'; inp.type = 'text'; inp.autocomplete = 'off'; inp.autocapitalize = 'off'; inp.spellcheck = false; inp.id = 'blank' + qi; inp.setAttribute('aria-label', 'Boşluk ' + (qi + 1));
    inp.onfocus = () => { focusBlank = inp; };
    qd.append(a); qd.appendChild(inp); qd.append(b);
  });
  $('examResult').classList.add('hidden'); $('examResult').innerHTML = '';
  $('examSubmit').classList.remove('hidden'); $('examWarn').classList.add('hidden');
}
function submitExam() {
  const blanks = EXAM.fb.map((q, i) => $('blank' + i).value.trim());
  const unanswered = EXAM.mc.filter((q, i) => Exam.sel['mc' + i] == null).length + EXAM.tf.filter((q, i) => Exam.sel['tf' + i] == null).length + blanks.filter(b => !b).length;
  if (unanswered && !Exam.warned) { Exam.warned = true; const w = $('examWarn'); w.textContent = `${unanswered} soru boş kaldı. Yine de bitirmek için düğmeye tekrar bas.`; w.classList.remove('hidden'); Snd.play('wrong'); return; }
  Exam.submitted = true; $('examWarn').classList.add('hidden');
  let correct = 0; const wrongs = [];
  const expDiv = (d, ok, txt) => { const e = document.createElement('div'); e.className = 'exp ' + (ok ? 'ok' : 'no'); e.textContent = (ok ? '✔ Doğru! ' : '✘ ') + txt; d.appendChild(e); };
  EXAM.mc.forEach((q, i) => {
    const d = $('eq_mc' + i), s = Exam.sel['mc' + i], ok = s === q.a; if (ok) correct++;
    [...d.querySelectorAll('.eopt')].forEach(b => { const oi = +b.dataset.oi; if (oi === q.a) b.classList.add('right'); else if (oi === s) b.classList.add('wrong'); b.disabled = true; });
    expDiv(d, ok, ok ? '' : (s == null ? 'Boş bıraktın. ' : '') + 'Doğru cevap: ' + q.o[q.a] + '. ' + q.exp); if (!ok) wrongs.push(d);
  });
  EXAM.tf.forEach((q, i) => {
    const d = $('eq_tf' + i), s = Exam.sel['tf' + i], ok = s === q.a; if (ok) correct++;
    [...d.querySelectorAll('.eopt')].forEach(b => { const v = b.dataset.v === 'true'; if (v === q.a) b.classList.add('right'); else if (v === s) b.classList.add('wrong'); b.disabled = true; });
    expDiv(d, ok, ok ? '' : (s == null ? 'Boş bıraktın. ' : '') + q.exp); if (!ok) wrongs.push(d);
  });
  EXAM.fb.forEach((q, i) => {
    const d = $('eq_fb' + i), inp = $('blank' + i), v = norm(inp.value), ok = q.ans.some(a => norm(a) === v); if (ok) correct++;
    inp.classList.add(ok ? 'right' : 'wrong'); inp.readOnly = true;
    expDiv(d, ok, ok ? '' : (v ? '' : 'Boş bıraktın. ') + 'Doğru cevap: “' + q.show + '”. ' + q.exp); if (!ok) wrongs.push(d);
  });
  const score = correct * 5;
  const starsN = score >= 90 ? 5 : score >= 75 ? 4 : score >= 60 ? 3 : score >= 40 ? 2 : 1;
  const msg = score === 100 ? 'Mükemmel! Kitabı çok iyi öğrenmişsin!' : score >= 85 ? 'Harika! Neredeyse hepsini bildin!' : score >= 70 ? 'Çok güzel! Biraz daha tekrar edersen tam puan alırsın.' : score >= 50 ? 'İyi gidiyorsun! Yanlışlarını okuyup tekrar dene.' : 'Hiç sorun değil! Çizgi filmi bir daha izleyip tekrar dene.';
  const res = $('examResult');
  res.innerHTML = `<div class="score-box"><div>Puanın</div><div class="score-num">${score}</div><div class="score-stars">${'★'.repeat(starsN)}${'☆'.repeat(5 - starsN)}</div><div class="score-msg"></div><div class="score-detail">${correct} doğru · ${20 - correct} yanlış/boş · Her soru 5 puan</div></div>`;
  res.querySelector('.score-msg').textContent = msg;
  const again = document.createElement('button'); again.className = 'big-btn'; again.textContent = '🔁 Tekrar Çöz'; again.onclick = () => { buildExam(); $('exam').scrollIntoView({ behavior: 'smooth' }); window.scrollTo({ top: 0, behavior: 'smooth' }); if ($('app').classList.contains('fs')) $('exam').scrollTop = 0; };
  const back = document.createElement('button'); back.className = 'ghost-btn'; back.textContent = '🎬 Çizgi Filme Dön'; back.onclick = () => showExam(false);
  res.appendChild(again); res.appendChild(back);
  if (wrongs.length) { const n = document.createElement('p'); n.className = 'desc'; n.textContent = 'Yanlış cevapların açıklamaları soruların altında turuncu kutularda yazıyor.'; res.appendChild(n); }
  res.classList.remove('hidden'); $('examSubmit').classList.add('hidden');
  Snd.play(score >= 70 ? 'tada' : 'chime'); if (score >= 70) Snd.play('star');
  Speech.say(`Sınav bitti! Puanın ${score}. ${msg}`, 'narr');
  res.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function showExam(on) {
  Snd.init();
  if (on) { pause(); $('quizLayer').classList.add('hidden'); if (Player.quiz) { Player.quiz = null; } $('stageWrap').classList.add('hidden'); $('controls').classList.add('hidden'); $('exam').classList.remove('hidden'); buildExam(); window.scrollTo({ top: 0 }); }
  else { Speech.cancel(); $('exam').classList.add('hidden'); $('stageWrap').classList.remove('hidden'); $('controls').classList.remove('hidden'); resize(); }
}

// ---------- tam ekran ----------
function isFS() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
function toggleFS() {
  const app = $('app');
  if (isFS()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  if (app.classList.contains('fs')) { app.classList.remove('fs'); setTimeout(resize, 50); return; }
  const req = app.requestFullscreen || app.webkitRequestFullscreen;
  if (req) { try { const p = req.call(app); if (p && p.catch) p.catch(() => { app.classList.add('fs'); setTimeout(resize, 50); }); } catch (e) { app.classList.add('fs'); } }
  else app.classList.add('fs');
  setTimeout(resize, 50);
}
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => { $('app').classList.toggle('fs', isFS()); setTimeout(resize, 60); try { if (isFS() && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} }));
let idleT = null;
function poke() { const a = $('app'); a.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (Player.playing && a.classList.contains('fs')) a.classList.add('idle'); }, 3000); }

// ---------- başlatma ----------
function unlockSpeech() { if (Speech.ok) { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'tr-TR'; speechSynthesis.speak(u); } catch (e) {} } }
function init() {
  buildTimeline(); buildBar(); resize();
  window.addEventListener('resize', resize);
  Speech.init(() => {
    const vi = $('voiceInfo');
    if (!Speech.ok) vi.textContent = 'Bu tarayıcı sesli okumayı desteklemiyor. Altyazılarla izleyebilirsin.';
    else if (Speech.hasTurkish()) vi.textContent = '🔊 Türkçe ses bulundu: ' + Speech.female.name;
    else vi.textContent = 'Not: Cihazda Türkçe ses paketi bulunamadı; tarayıcının varsayılan sesi kullanılacak. Altyazılar açık.';
  });
  $('btnStart').onclick = () => { Snd.init(); unlockSpeech(); $('startScreen').classList.add('hidden'); Player.started = true; seek(0); play(); };
  $('btnStartExam').onclick = () => { $('startScreen').classList.add('hidden'); showExam(true); };
  $('btnExamTop').onclick = () => { $('startScreen').classList.add('hidden'); $('endLayer').classList.add('hidden'); showExam(true); };
  $('btnGoExam').onclick = () => { $('endLayer').classList.add('hidden'); showExam(true); };
  $('btnReplay').onclick = () => { $('endLayer').classList.add('hidden'); seek(0); play(); };
  $('examBack').onclick = () => showExam(false);
  $('examSubmit').onclick = submitExam;
  $('quizNext').onclick = closeQuiz;
  $('quizSpeak').onclick = readQuiz;
  $('bPlay').onclick = () => { if (!Player.started) { $('btnStart').click(); return; } togglePlay(); };
  $('bBack').onclick = () => { const was = Player.playing; seek(Player.T - 10); if (was) play(); };
  $('bFwd').onclick = () => { const was = Player.playing; seek(Player.T + 10); if (was) play(); };
  $('bPrev').onclick = () => chapterJump(-1);
  $('bNext').onclick = () => chapterJump(1);
  $('bCC').onclick = () => { Player.cc = !Player.cc; $('bCC').classList.toggle('on', Player.cc); subLine = undefined; };
  $('bVoice').onclick = () => { Speech.enabled = !Speech.enabled; $('bVoice').classList.toggle('on', Speech.enabled); if (!Speech.enabled) Speech.cancel(); else if (Player.playing) { seek(Player.T); play(); } };
  $('bMusic').onclick = () => { Snd.init(); Snd.setOn(!Snd.on); $('bMusic').classList.toggle('on', Snd.on); };
  $('bFull').onclick = toggleFS;
  $('chapSel').onchange = e => { const i = +e.target.value; const was = Player.playing; seek(SCENES[i].start + 0.01, false); Player.T = SCENES[i].start; if (was) play(); };
  // ilerleme çubuğu
  const bar = $('bar'); let drag = false, wasPlaying = false;
  const posT = e => { const r = bar.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * TOTAL; };
  bar.addEventListener('pointerdown', e => { if (Player.quiz) return; drag = true; wasPlaying = Player.playing; if (Player.playing) pause(); bar.setPointerCapture(e.pointerId); Player.T = posT(e); });
  bar.addEventListener('pointermove', e => { if (drag) Player.T = posT(e); });
  const up = e => { if (!drag) return; drag = false; seek(posT(e)); if (wasPlaying || !Player.started) { Player.started = true; $('startScreen').classList.add('hidden'); play(); } };
  bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  bar.addEventListener('keydown', e => { if (e.key === 'ArrowRight') $('bFwd').click(); if (e.key === 'ArrowLeft') $('bBack').click(); });
  // klavye
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || !$('exam').classList.contains('hidden')) return;
    if (e.code === 'Space') { e.preventDefault(); if (Player.quiz) { if (!$('quizNext').classList.contains('hidden')) closeQuiz(); } else $('bPlay').click(); }
    else if (e.key === 'ArrowRight' && !Player.quiz) $('bFwd').click();
    else if (e.key === 'ArrowLeft' && !Player.quiz) $('bBack').click();
    else if (e.key === 'f' || e.key === 'F') toggleFS();
    else if (e.key === 'c' || e.key === 'C') $('bCC').click();
    else if (['1', '2', '3'].includes(e.key) && Player.quiz && $('quizNext').classList.contains('hidden')) answerQuiz(+e.key - 1);
  });
  ['pointermove', 'pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, poke));
  $('stage').addEventListener('click', e => { if (e.target === cv && Player.started && !Player.quiz) togglePlay(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && Player.playing) pause(); });
  requestAnimationFrame(frame);
}
init();
