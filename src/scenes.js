// ===================== SAHNELER =====================
// Her sahne: beats (replik / bekleme / soru / efekt) + draw(ctx, t, S)
function camShots(t, shots) {
  let cur = { x: shots[0][1], y: shots[0][2], z: shots[0][3] };
  for (let i = 1; i < shots.length; i++) {
    const [t0, x, y, z, d = 1.2] = shots[i];
    if (!(t >= t0)) break;
    const p = d > 0 ? ease((t - t0) / d) : 1;
    cur = { x: lerp(cur.x, x, p), y: lerp(cur.y, y, p), z: lerp(cur.z, z, p) };
  }
  return cur;
}
function walkPath(t, segs, run = false) {
  let x = segs[0][1], walk = null, face = segs[0][2] >= segs[0][1] ? 1 : -1;
  for (const [t0, x0, x1, sp = 150] of segs) {
    if (!(t >= t0)) break;
    const d = Math.abs(x1 - x0), dur = Math.max(0.01, d / sp), p = clamp((t - t0) / dur);
    x = lerp(x0, x1, p); face = x1 >= x0 ? 1 : -1;
    walk = p < 1 && d > 0 ? (t - t0) * sp / (run ? 52 : 36) * Math.PI : null;
  }
  return { x, walk, face };
}
// Karakter çizimi: ağız ve ifade replik zamanlamasından otomatik gelir
function K(ctx, S, t, id, o) {
  const ex = S.exOf(id, t, o.expr || 'happy');
  drawPerson(ctx, id, Object.assign({ t, mouth: S.talk(id, t) }, o, { expr: ex }));
}
function numPop(ctx, x, y, n, p, col = '#ffd23f') {
  if (p <= 0) return; const s = backOut(p);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circ(ctx, 0, 0, 26, col, INK, 4); outlineText(ctx, String(n), 0, 2, { size: 30, fill: INK, stroke: '#fff', lw: 0 }); ctx.restore();
}
function noteCard(ctx, x, y, w, title, lines, p) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(backOut(p), backOut(p)); ctx.rotate(-0.03);
  rr(ctx, -w / 2, -60, w, 120 + lines.length * 34, 18); fs(ctx, '#fffaf0', INK, 5);
  outlineText(ctx, title, 0, -26, { size: 36, fill: '#e63946', stroke: '#fff', lw: 6 });
  ctx.font = `800 26px ${FONT}`; ctx.fillStyle = INK; ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, 0, 22 + i * 34));
  ctx.restore();
}
const TILES = {
  salim: { id: 'salim', bg: ['#ffe8b0', '#f3c27a'], headset: true, deco: (c, x, y, w, h) => { plantPot(c, x + w - 50, y + h - 40, 0.6, 0); } },
  sinem: { id: 'sinem', bg: ['#d6f5d0', '#a8e09c'], deco: (c, x, y, w, h) => { c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(x + hash(i) * w, y + hash(i + 5) * h * 0.6, 14, 0, TAU); c.fill(); } } },
  mustafa: { id: 'mustafa', bg: ['#e7d6ff', '#b9a2f0'], headset: true, deco: (c, x, y, w, h) => { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 12; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + i * 70, y); c.lineTo(x + i * 70 - 60, y + h); c.stroke(); } } },
  kazim: { id: 'kazim', bg: ['#cdeafe', '#86c5f0'], deco: (c, x, y, w, h, t) => { c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.2; c.beginPath(); c.moveTo(x + w / 2, y + h * 0.4); c.arc(x + w / 2, y + h * 0.4, 400, a, a + 0.25); c.fill(); } } },
  hikmet: { id: 'hikmet', bg: ['#ffe0e9', '#f6a5c0'], headset: true, deco: (c, x, y, w, h) => { rr(c, x + 20, y + 20, 70, 90, 6); fs(c, '#fff', INK, 3); c.fillStyle = '#6cc24a'; c.fillRect(x + 28, y + 70, 54, 32); } },
  serhat: { id: 'serhat', bg: ['#fff3c4', '#ffd166'], headset: true, deco: (c, x, y, w, h) => { for (let i = 0; i < 5; i++) { rr(c, x + w - 40, y + 20 + i * 22, 28, 18, 3); fs(c, ['#e63946', '#457b9d', '#2a9d8f', '#f4a261', '#9b5de5'][i], INK, 2); } } },
};
const GRID6 = ['salim', 'sinem', 'mustafa', 'kazim', 'hikmet', 'serhat'].map(k => TILES[k]);
function drawBedroom(ctx, t, S, p) {
  ctx.save(); ctx.globalAlpha = p;
  skyGrad(ctx, '#1b2550', '#2e3c78');
  windowBox(ctx, 120, 90, 220, 220, t, true, '#5a4fa0');
  ctx.fillStyle = '#26305e'; ctx.fillRect(0, 560, W, 200);
  rr(ctx, 560, 420, 520, 160, 20); fs(ctx, '#8b5a3c');
  rr(ctx, 520, 340, 60, 240, 14); fs(ctx, '#7a4a2e');
  rr(ctx, 600, 400, 180, 60, 26); fs(ctx, '#ffffff');
  ctx.save(); ctx.translate(660, 440); ctx.rotate(-Math.PI / 2 + 0.1);
  drawPerson(ctx, 'salim', { x: 0, y: 0, s: 1, t, expr: 'sleep', noShadow: true, socks: true });
  ctx.restore();
  rr(ctx, 700, 420, 380, 110, 30); fs(ctx, '#5c7cfa');
  ctx.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(740 + i * 60, 470, 14, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 3; i++) { const z = (t * 0.6 + i / 3) % 1; outlineText(ctx, 'Z', 720 + z * 120 + i * 10, 340 - z * 160, { size: 30 + z * 30, fill: '#fff', stroke: '#3b2470', lw: 6 }); }
  bubble(ctx, 900, 250, 'Yarın körebe!', { size: 30, think: true, tx: -150 });
  ctx.restore();
}

const SCENES = [
// ------------------------------------------------------------------ 0
{ id: 'intro', title: 'Açılış', mood: 'happy', amb: 'park', surface: 'grass',
  beats: [
    { wait: 2.6, id: 'logo' },
    { who: 'narr', id: 'i1', text: 'Merhaba! Ben Bilge Baykuş. Hadi “Bu İşte Bir Oyun Var” kitabının hikâyesini izleyelim!' },
    { who: 'narr', id: 'i2', text: 'Kahramanımız Salim, arkadaşlarıyla oyun oynamayı çok seviyor.' },
    { who: 'narr', id: 'i3', text: 'Dikkatle izle! Sorulara doğru cevap verirsen yıldız kazanacaksın.' },
  ],
  cues: S => [{ t: 0.4, name: 'whoosh' }, { t: 1.6, name: 'sparkle' }],
  draw(ctx, t, S) {
    const cam = camShots(t, [[0, 900, 300, 1], [S.at('i1') + 1, 900, 430, 1.05, 3], [S.at('i2'), 860, 470, 1.25, 1.6], [S.at('i3'), 900, 440, 1.05, 1.6]]);
    drawPark(ctx, t, cam, { picnic: true });
    layer(ctx, cam, 1, () => {
      const runners = [['kazim', 0], ['sinem', 150], ['hikmet', 290], ['mustafa', 430], ['turgut', 620], ['gonca', 760], ['serhat', 900]];
      runners.forEach(([id, off], i) => {
        const sp = id === 'mustafa' ? 230 : 300; const x = ((t * sp + off * 3) % 2900) - 700;
        K(ctx, S, t, id, { x, y: 600 + (i % 2) * 14, s: 0.95, walk: t * sp / 52 * Math.PI, run: true, face: 1, key: 'i', hold: id === 'mustafa' ? 'borek' : null, expr: 'laugh', silent: i > 1 });
      });
      const sIn = S.at('i2');
      const sx = t < sIn ? ((t * 300 + 2000) % 2900) - 700 : lerp(300, 880, easeOut((t - sIn) / 1.6));
      const arrived = t > sIn + 1.6;
      K(ctx, S, t, 'salim', { x: t < sIn ? sx : sx, y: 680, s: 1.15, walk: !arrived ? t * 300 / 52 * Math.PI : null, run: !arrived, face: 1, armR: arrived ? 'wave' : null, look: 0.5, expr: arrived ? 'laugh' : 'happy' });
      if (arrived) bubble(ctx, 900, 430, 'Merhaba!', { size: 30, alpha: clamp((t - sIn - 1.6) * 3) * (1 - prog(t, S.at('i3'), 0.5)) });
    });
    // logo
    const lp = prog(t, 0.2, 2.2), out = prog(t, S.at('i2') - 0.6, 0.8);
    if (lp > 0 && out < 1) {
      ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W / 2, 190 - out * 200);
      const title = 'BU İŞTE BİR OYUN VAR'; const cols = ['#e63946', '#ffd23f', '#5ccf6a', '#4fa3ff', '#b66cff', '#ff7b54'];
      ctx.font = `900 74px ${FONT}`; let total = ctx.measureText(title).width; let x = -total / 2;
      [...title].forEach((ch, i) => {
        const w = ctx.measureText(ch).width; const p = prog(t, 0.2 + i * 0.06, 0.6);
        if (p > 0) { const y = (1 - backOut(p)) * -260 + Math.sin(t * 3 + i * 0.5) * 4; outlineText(ctx, ch, x + w / 2, y, { size: 74, fill: cols[i % cols.length], lw: 12, align: 'center' }); }
        x += w;
      });
      const rp = backOut(prog(t, 1.6, 0.6));
      ctx.save(); ctx.scale(rp, rp); rr(ctx, -300, 52, 600, 56, 28); fs(ctx, '#2a9d8f', INK, 5);
      outlineText(ctx, 'Tablet Sadece Oyun İçin Değil', 0, 81, { size: 32, fill: '#fff', lw: 6 }); ctx.restore();
      ctx.restore();
    }
  } },
// ------------------------------------------------------------------ 1
{ id: 'oda', title: '1. Akşam: Tablet Başında', mood: 'home', amb: 'home', surface: 'floor',
  beats: [
    { wait: 0.6 },
    { who: 'narr', id: 'a1', text: 'Akşam oldu. Salim tabletini alıp koltuğuna kuruldu.' },
    { wait: 0.9, id: 'kick', sfx: 'slide' },
    { who: 'narr', id: 'a2', card: ['Salim\'in terlikleri', 'MAVİ renkli'], text: 'Bak! Salim\'in terlikleri koltuğun önünde duruyor. Terlikleri mavi renkli. Bunu unutma!' },
    { quiz: 'q_terlik' },
    { who: 'narr', id: 'a3', sfx: 'ding', text: 'Bütün arkadaşları tablette, görüntülü sohbette!' },
    { wait: 0.5, id: 'grid' },
    { who: 'sinem', ex: 'sad', text: 'Dün mendil kapmacada saniye farkıyla kaybettim arkadaşlar!' },
    { who: 'salim', text: 'Üzülme Sinem, rövanşı alırız!' },
    { who: 'kazim', ex: 'angry', text: 'Kimse bize “yenildiler” diyemez!' },
    { who: 'mustafa', ex: 'laugh', text: 'Hemen rövanş yapalım! Bol börekli!' },
    { who: 'salim', text: 'Zaten yenilmedik ki! Oyun berabere bitti.' },
  ],
  draw(ctx, t, S) {
    const sitT = 4.45, kick = S.at('kick'), grid = S.at('grid') - 0.6;
    if (t < grid + 0.5) {
      const cam = camShots(t, [[0, 1150, 380, 0.92], [0.8, 1020, 400, 1.0, 3.5], [S.at('a2'), 930, 600, 2.3, 1.4], [S.end('a2') + 0.3, 930, 430, 1.1, 1.2], [S.at('a3'), 965, 440, 2.6, 2.2]]);
      const slipP = prog(t, kick, 0.6);
      drawLiving(ctx, t, cam, { slippersOnFloor: slipP >= 1 });
      layer(ctx, cam, 1, () => {
        if (t < sitT) {
          const w = walkPath(t, [[0.6, 1520, 930, 150]]);
          K(ctx, S, t, 'salim', { x: w.x, y: 560, s: 1.1, walk: w.walk, face: w.face, hold: 'tablet', armL: 'hold', armR: 'hold', slippers: true, look: -0.4 });
        } else {
          const lean = -0.12;
          K(ctx, S, t, 'salim', { x: 930, y: 476, s: 1.1, sit: true, noShadow: true, hold: 'tablet', armL: 'hold', armR: 'hold', slippers: t < kick, socks: t >= kick, lean, look: slipP < 1 && t > kick ? 0.4 : 0.1, lookY: t > kick && t < S.end('a2') ? 1 : 0.6, screenCol: t > S.at('a3') ? '#a5ffb0' : '#7fd3ff', expr: 'happy' });
          if (t >= kick && slipP < 1) {
            for (let i = 0; i < 2; i++) { const p = easeOut(slipP); const x = lerp(990 + i * 8, 905 + i * 62, p), y = lerp(512, 640 + i * 8, p) - Math.sin(p * Math.PI) * 60; drawSlipper(ctx, x, y, 1, CH.salim.slip, p * 6 + i); }
          }
        }
        if (t > S.at('a2') && t < S.end('a2') + 0.3) {
          const p = prog(t, S.at('a2') + 0.8, 0.5);
          ctx.save(); ctx.globalAlpha = p; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 30;
          ctx.beginPath(); ctx.ellipse(966, 646, 110 + Math.sin(t * 6) * 4, 40, 0, 0, TAU); ctx.stroke(); ctx.restore();
        }
      });
    }
    if (t > grid - 0.3) {
      const p = easeOut(prog(t, grid - 0.3, 0.8));
      ctx.save(); ctx.globalAlpha = clamp(p * 1.5); drawCallGrid(ctx, t, S, GRID6, { scale: lerp(0.25, 1, p) }); ctx.restore();
    }
  } },
// ------------------------------------------------------------------ 2
{ id: 'dun', title: 'Dün: Mendil Kapmaca', mood: 'happy', amb: 'park', surface: 'grass',
  beats: [
    { wait: 0.5 },
    { who: 'narr', id: 'f1', text: 'Dün parkta, aşağıdaki mahallenin çocuklarıyla mendil kapmaca oynamışlardı.' },
    { who: 'narr', id: 'f2', text: 'Mendili kapan, yakalanmadan kendi tarafına kaçmaya çalışır.' },
    { who: 'narr', id: 'f3', card: ['Dünkü oyun', 'Mendil kapmaca: BERABERE'], text: 'Sinem saniye farkıyla yakalandı ama oyun berabere bitti.' },
  ],
  cues: S => [{ t: S.at('f2') + 1.5, name: 'whoosh' }, { t: S.at('f3') + 2.6, name: 'pop' }],
  draw(ctx, t, S) {
    const cam = camShots(t, [[0, 1100, 470, 0.95], [S.at('f2'), 1060, 500, 1.1, 2], [S.at('f3'), 980, 520, 1.25, 2]]);
    drawPark(ctx, t, cam, { sapling: false, bench: false });
    layer(ctx, cam, 1, () => {
      ['nazim', 'kazim', 'hikmet', 'serhat'].forEach((id, i) => K(ctx, S, t, id, { x: 420 + i * 70, y: 640 + (i % 2) * 10, s: 0.9, face: 1, expr: 'laugh', armR: i % 2 ? 'up' : null, bounce: 1.2 }));
      ['turgut', 'arzu', 'hasan', 'gonca'].forEach((id, i) => K(ctx, S, t, id, { x: 1650 + i * 70, y: 640 + (i % 2) * 10, s: 0.9, face: -1, expr: 'happy', armL: i % 2 ? 'up' : null }));
      const g = S.at('f2') + 1.2;
      // mendil direği
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(1100, 660); ctx.lineTo(1100, 560); ctx.stroke();
      if (t < g + 0.9) { ctx.save(); ctx.translate(1100, 560); ctx.rotate(Math.sin(t * 5) * 0.2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(20, 10, 34, 4 + Math.sin(t * 9) * 5); ctx.lineTo(28, 36); ctx.quadraticCurveTo(14, 28, 0, 34); ctx.closePath(); fs(ctx, '#e63946', INK, 3); ctx.restore(); }
      const sn = walkPath(t, [[g, 700, 1080, 380], [g + 1.2, 1080, 760, 300]], true);
      K(ctx, S, t, 'sinem', { x: sn.x, y: 670, s: 1, walk: sn.walk, run: true, face: sn.face, hold: t > g + 0.9 ? 'mendil' : null, expr: t > S.at('f3') + 2.4 ? 'surprised' : 'laugh' });
      const az = walkPath(t, [[g + 1.4, 1500, 800, 300]], true);
      K(ctx, S, t, 'mustafa2', { x: az.x, y: 690, s: 1, walk: az.walk, run: true, face: -1, armR: 'point', armAbs: true, expr: 'laugh' });
    });
    // eski film efekti
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(240,205,150,.55)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const vg = ctx.createRadialGradient(W / 2, H / 2, 250, W / 2, H / 2, 780); vg.addColorStop(0, 'rgba(60,30,10,0)'); vg.addColorStop(1, 'rgba(60,30,10,.55)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 4; i++) { const x = hash(Math.floor(t * 12) + i) * W; ctx.fillRect(x, 0, 2, H); }
    ctx.save(); ctx.translate(140, 70); ctx.rotate(-0.06); rr(ctx, -90, -32, 180, 64, 14); fs(ctx, '#ffd23f', INK, 4); outlineText(ctx, 'DÜN', 0, 2, { size: 40, fill: INK, stroke: '#ffd23f', lw: 0 }); ctx.restore();
  } },
// ------------------------------------------------------------------ 3
{ id: 'borek', title: '2. Mustafa ve Börek', mood: 'home', amb: 'home', surface: 'floor',
  beats: [
    { wait: 0.4 },
    { who: 'salim', text: 'Sakin olun! Önemli olan eğlenmek, değil mi?' },
    { who: 'narr', id: 'b0', text: 'Şimdi Mustafa\'nın her zamanki sözü geliyor!' },
    { who: 'mustafa', id: 'bor', ex: 'laugh', text: 'Ben her şekilde eğlenirim. Ispanaklı börek olsun yeter! Patatesli de olur, peynirli de! Hepsi olur!' },
    { who: 'narr', id: 'b2', card: ['Mustafa', 'BÖREK çok sever'], text: 'Mustafa\'nın aklı hep börekte! Börek çeşitlerinin hepsine bayılır.' },
    { quiz: 'q_borek' },
  ],
  draw(ctx, t, S) {
    skyGrad(ctx, '#2d1b4e', '#1d1236');
    drawCallGrid(ctx, t, S, GRID6, { scale: 1 });
    const zp = ease(prog(t, S.at('bor') - 0.8, 1.0)) * (1 - ease(prog(t, S.end('b2') + 0.3, 0.8)));
    if (zp > 0) {
      ctx.save(); ctx.globalAlpha = clamp(zp * 2);
      ctx.fillStyle = 'rgba(29,18,54,.6)'; ctx.fillRect(0, 0, W, H);
      const s = lerp(0.35, 1, zp);
      ctx.translate(lerp(640, 640, zp), lerp(200, 360, zp)); ctx.scale(s, s);
      rr(ctx, -420, -300, 840, 600, 30); fs(ctx, '#b9a2f0', INK, 6); ctx.save(); rr(ctx, -420, -300, 840, 600, 30); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.4; ctx.beginPath(); ctx.moveTo(0, -40); ctx.arc(0, -40, 900, a, a + 0.22); ctx.fill(); }
      K(ctx, S, t, 'mustafa', { x: 0, y: 470, s: 2.3, noShadow: true, headset: true, armL: 'cheek', armR: 'cheek', look: 0, lookY: -0.5, expr: 'laugh' });
      const kinds = [['Ispanaklı', '#5bb85b'], ['Patatesli', '#f2c14e'], ['Peynirli', '#fff3c4']];
      kinds.forEach(([name, col], i) => {
        const appear = prog(t, S.at('bor') + 1.6 + i * 1.6, 0.5); if (appear <= 0) return;
        const a = -Math.PI / 2 + (i - 1) * 0.95 + Math.sin(t * 1.5 + i) * 0.05; const R = 300;
        const x = Math.cos(a) * R * 1.15, y = Math.sin(a) * R * 0.75 - 40 + Math.sin(t * 3 + i) * 8;
        ctx.save(); ctx.translate(x, y); ctx.scale(backOut(appear), backOut(appear));
        circ(ctx, 0, 0, 74, col, INK, 4); drawBorek(ctx, 0, 6, 1.3);
        rr(ctx, -80, 62, 160, 40, 14); fs(ctx, '#fff', INK, 3); outlineText(ctx, name, 0, 82, { size: 24, fill: INK, lw: 0 });
        ctx.restore();
      });
      ctx.restore(); ctx.restore();
      for (let i = 0; i < 6; i++) { const yy = ((t * 50 + i * 130) % 820) - 60; drawHeart(ctx, 80 + i * 220 + Math.sin(t + i) * 20, H - yy, 1.2, '#ff7b9c'); }
    }
  } },
// ------------------------------------------------------------------ 4
{ id: 'anne', title: '3. Annenin Telaşı', mood: 'calm', amb: 'home', surface: 'floor',
  beats: [
    { wait: 0.5 },
    { who: 'narr', id: 'm1', text: 'Ama annesi bir o yana bir bu yana yürüyüp duruyordu.' },
    { who: 'salim', ex: 'worried', id: 'm2', text: 'Ne oldu anneciğim?' },
    { who: 'anne', ex: 'worried', text: 'Acilen bir yere gitmem lazım oğlum!' },
    { who: 'anne', ex: 'worried', text: 'Babanın evrağı gerekiyor. Daireler kapanmak üzere!' },
    { who: 'narr', id: 'lean', text: 'Salim arkasına yaslanıp gülümsedi. Bu sefer öğretme sırası ondaydı!' },
    { who: 'salim', text: 'Dışarı çıkmana gerek yok anneciğim. Ne lazım, söyle bana.' },
    { who: 'anne', id: 'ika', text: 'Baban ikametgâh belgesi istedi. Nüfus müdürlüğüne gitmeliyim.' },
    { who: 'narr', id: 'm9', card: ['İkametgâh belgesi', 'Adresimizi gösterir', 'Nüfus müdürlüğünden alınır'], text: 'İkametgâh belgesi adresimizi gösteren resmî bir belgedir. Annesi onu nüfus müdürlüğünden alacaktı.' },
    { who: 'salim', ex: 'laugh', text: 'O iş bende! Teknolojiyle neler yapacağımı gör bak!' },
    { quiz: 'q_belge' },
  ],
  draw(ctx, t, S) {
    const stop = S.at('m2') + 0.3;
    let mx, mw = null, mf = 1;
    if (t < stop) { const per = 900 / 170 * 2; const ph = ((t + 1.2) % per) / per; mx = ph < 0.5 ? lerp(420, 1320, ph * 2) : lerp(1320, 420, (ph - 0.5) * 2); mf = ph < 0.5 ? 1 : -1; mw = t * 170 / 36 * Math.PI; }
    else { const w = walkPath(t, [[stop, (() => { const per = 900 / 170 * 2; const ph = ((stop + 1.2) % per) / per; return ph < 0.5 ? lerp(420, 1320, ph * 2) : lerp(1320, 420, (ph - 0.5) * 2); })(), 740, 200]]); mx = w.x; mw = w.walk; mf = w.walk ? w.face : 1; }
    const cam = S.speakerCam(t, { salim: [900, 400, 1.45], anne: [780, 360, 1.35], narr: [880, 390, 1.1] }, [880, 390, 1.0]);
    drawLiving(ctx, t, cam, { slippersOnFloor: true });
    layer(ctx, cam, 1, () => {
      const leaned = prog(t, S.at('lean') + 0.6, 0.6);
      K(ctx, S, t, 'salim', { x: 930, y: 476, s: 1.1, sit: true, noShadow: true, hold: 'tablet', armL: leaned > 0 && t < S.end('lean') + 1 ? 'cheek' : 'hold', armR: leaned > 0 && t < S.end('lean') + 1 ? 'cheek' : 'hold', socks: true, lean: -0.12 - leaned * 0.15, look: clamp((mx - 930) / 300, -1, 1), expr: t > S.at('lean') ? 'happy' : 'neutral' });
      K(ctx, S, t, 'anne', { x: mx, y: 590, s: 1, walk: mw, face: mf, expr: 'worried', armL: !mw && S.talk('anne', t) ? 'talk' : null, armR: !mw && S.talk('anne', t) ? 'talk' : (t > S.at('ika') ? 'think' : null), look: 0.5 });
      if (t > S.at('m9') && t < S.end('m9') + 0.6) {
        const p = prog(t, S.at('m9') + 0.5, 0.6);
        ctx.save(); ctx.translate(440, 330); ctx.scale(backOut(p), backOut(p));
        rr(ctx, -110, -140, 220, 280, 10); fs(ctx, '#ffffff', INK, 5);
        outlineText(ctx, 'İKAMETGÂH', 0, -100, { size: 26, fill: '#e63946', lw: 0 }); outlineText(ctx, 'BELGESİ', 0, -70, { size: 26, fill: '#e63946', lw: 0 });
        ctx.font = `700 18px ${FONT}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ['Ad:', 'Soyad:', 'Adres:'].forEach((l, i) => { ctx.fillText(l, -90, -24 + i * 36); ctx.strokeStyle = '#aab'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-20 + (i === 0 ? -20 : 0), -20 + i * 36); ctx.lineTo(90, -20 + i * 36); ctx.stroke(); });
        circ(ctx, 50, 100, 28, null, '#2a9d8f', 4); outlineText(ctx, 'MÜHÜR', 50, 100, { size: 12, fill: '#2a9d8f', lw: 0 });
        ctx.restore();
      }
    });
  } },
// ------------------------------------------------------------------ 5
{ id: 'yazici', title: '4. Tablet ve Yazıcı', mood: 'home', amb: 'home', surface: 'floor',
  beats: [
    { wait: 0.4 },
    { who: 'salim', id: 'p1', sfx: 'typing', text: 'Bilgileri buraya yazıyoruz anne.' },
    { who: 'anne', ex: 'surprised', text: 'Böyle çabucak olur mu?' },
    { who: 'salim', ex: 'laugh', text: 'Tabii, hem de en hızlısından!' },
    { who: 'narr', id: 'p4', sfx: 'typing', text: 'Salim bilgileri annesinden öğrenip yazdı ve ikametgâh belgesini buldu.' },
    { who: 'salim', id: 'p5', text: 'İşte belge! Dışarı çıkmana gerek kalmadı.' },
    { who: 'anne', ex: 'worried', text: 'Ama baban bunu kâğıt olarak istedi!' },
    { who: 'salim', id: 'print', ex: 'laugh', sfx: 'beep', text: 'O da hazır!' },
    { wait: 2.8, id: 'printing', sfx: 'printer' },
    { who: 'narr', id: 'p8', card: ['Belgeyi nasıl aldı?', 'Tabletten buldu,', 'YAZICIDAN çıktı aldı'], text: 'Salim belgeyi yazıcıdan çıktı aldı. Annesi çok sevindi.' },
    { who: 'anne', id: 'kiss', ex: 'laugh', sfx: 'kiss', text: 'Beni büyük dertten kurtardın. Teşekkürler Salim!' },
    { who: 'anne', text: 'Bu tablet çok da kötü değilmiş.' },
    { who: 'salim', text: 'Tablet sadece oyun için değil anneciğim!' },
    { quiz: 'q_yazici' },
  ],
  cues: S => [{ t: S.end('p4') - 0.5, name: 'ding' }],
  draw(ctx, t, S) {
    const formEnd = S.at('p5') + 1.2;
    if (t < formEnd) {
      // tablet ekranı yakın çekim
      skyGrad(ctx, '#f3d9a6', '#e9c487');
      ctx.save(); ctx.translate(W / 2, H / 2 + 20); const sc = lerp(0.85, 1, easeOut(prog(t, 0, 0.8))); ctx.scale(sc, sc); ctx.rotate(-0.02);
      rr(ctx, -470, -300, 940, 620, 40); fs(ctx, '#2d3142', INK, 6); rr(ctx, -430, -262, 860, 544, 14); fs(ctx, '#f4f9ff', null);
      rr(ctx, -430, -262, 860, 70, 14); fs(ctx, '#3b6fd6', null); ctx.fillStyle = '#3b6fd6'; ctx.fillRect(-430, -222, 860, 30);
      outlineText(ctx, 'ADRES BELGESİ SORGULAMA', 0, -224, { size: 32, fill: '#fff', lw: 0 });
      const fields = [['Ad', 'Anne'], ['Soyad', 'Ailemizin soyadı'], ['Adres', 'Evimizin adresi']];
      const tp = prog(t, S.at('p1') + 0.3, Math.max(1, S.end('p4') - S.at('p1') - 1.0)), tp2 = 0;
      fields.forEach(([lab, val], i) => {
        const y = -130 + i * 86; ctx.font = `900 28px ${FONT}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lab + ':', -380, y);
        rr(ctx, -220, y - 28, 560, 56, 10); fs(ctx, '#ffffff', '#9aa7c7', 3);
        const fill = clamp(tp * 3 - i);
        const n = Math.floor(val.length * fill); ctx.fillStyle = '#3b2470'; ctx.font = `800 26px ${FONT}`; ctx.fillText('•'.repeat(Math.min(n, 18)), -200, y + 2);
        if (fill > 0 && fill < 1 && Math.sin(t * 12) > 0) { ctx.fillRect(-200 + ctx.measureText('•'.repeat(Math.min(n, 18))).width + 2, y - 14, 3, 28); }
      });
      const done = prog(t, S.end('p4') - 0.5, 0.5);
      rr(ctx, 120, 150, 220, 64, 32); fs(ctx, done > 0 ? '#2fa84f' : '#9aa7c7', INK, 3); outlineText(ctx, done > 0 ? 'BELGE HAZIR' : 'SORGULA', 230, 183, { size: 26, fill: '#fff', lw: 0 });
      if (done > 0) { ctx.save(); ctx.translate(-120, 180); ctx.scale(backOut(done), backOut(done)); circ(ctx, 0, 0, 44, '#2fa84f', INK, 4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-4, 14); ctx.lineTo(20, -14); ctx.stroke(); ctx.restore(); }
      ctx.restore();
      // parmak
      const fx = 640 + Math.sin(t * 5) * 200 * (1 - done), fy = 420 + Math.cos(t * 3.7) * 80 * (1 - done) + (done > 0 ? 0 : Math.abs(Math.sin(t * 14)) * 10);
      ctx.save(); ctx.translate(fx, fy + 260); rr(ctx, -28, -200, 56, 260, 28); fs(ctx, CH.salim.skin, INK, 4); ell(ctx, 0, -182, 16, 12, '#ffe3e3', INK, 2); ctx.restore();
      ell(ctx, 1080, 160, 26, 26, null);
      // annenin kafası sol altta
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      K(ctx, S, t, 'anne', { x: 120, y: 900, s: 1.5, look: 0.8, noShadow: true, expr: 'surprised' });
      ctx.restore();
      return;
    }
    const pAt = S.at('print'), pr = S.at('printing');
    const cam = camShots(t, [[formEnd, 900, 400, 1.15], [pAt, 1250, 400, 1.15, 2.2], [pr + 0.4, 1520, 400, 1.8, 1.2], [S.at('p8'), 1050, 410, 1.2, 1.6], [S.at('kiss'), 900, 360, 1.6, 1.2], [S.at('kiss') + 6, 900, 400, 1.15, 1.2]]);
    const printP = prog(t, pr + 0.2, 2.3);
    drawLiving(ctx, t, cam, { slippersOnFloor: true, print: printP >= 1 && t > S.at('p8') + 0.8 ? 0 : printP });
    layer(ctx, cam, 1, () => {
      let sp;
      if (t < pAt + 0.6) sp = { x: 930, sit: true };
      else { const w = walkPath(t, [[pAt + 0.4, 930, 1420, 220], [S.at('p8') + 0.3, 1420, 970, 190]]); sp = w; }
      const hasPaper = t > S.at('p8') + 0.2;
      if (sp.sit) K(ctx, S, t, 'salim', { x: 930, y: 476, s: 1.1, sit: true, noShadow: true, hold: 'tablet', armL: 'hold', armR: 'hold', socks: true, lean: -0.12, look: -0.6 });
      else K(ctx, S, t, 'salim', { x: sp.x, y: 590, s: 1.1, walk: sp.walk, face: sp.walk ? sp.face : -1, socks: true, hold: hasPaper ? 'paper' : null, armR: hasPaper && !sp.walk ? [0.5, 1.7] : null, armAbs: hasPaper && !sp.walk, look: 0.6 });
      const kissP = prog(t, S.at('kiss'), 0.8);
      K(ctx, S, t, 'anne', { x: 790 + kissP * 40, y: 600, s: 1, face: 1, lean: kissP > 0 && kissP < 1 ? 0.25 * Math.sin(kissP * Math.PI) : 0, armL: kissP > 0 && t < S.at('kiss') + 3 ? 'cheek' : (S.talk('anne', t) ? 'talk' : null), armR: kissP > 0 && t < S.at('kiss') + 3 ? 'cheek' : (S.talk('anne', t) ? 'talk' : null), look: 0.8, expr: 'surprised' });
      if (t > pr + 0.3 && t < pr + 2.8) { bubble(ctx, 1690, 330, 'TRRRRR!', { size: 30, shout: true, col: '#ffd23f' }); }
      if (kissP > 0) for (let i = 0; i < 6; i++) { const hp = prog(t, S.at('kiss') + 0.3 + i * 0.25, 2.2); if (hp > 0 && hp < 1) drawHeart(ctx, 900 + Math.sin(i * 2 + hp * 6) * 40 + i * 8, 360 - hp * 220, 1.3 * (1 - hp * 0.4), '#ff4d6d'); }
    });
  } },
// ------------------------------------------------------------------ 6
{ id: 'plan', title: '5. Yarının Planı', mood: 'home', amb: 'home', surface: 'floor',
  beats: [
    { wait: 0.4 },
    { who: 'salim', text: 'Geldim arkadaşlar!' },
    { who: 'kazim', text: 'Biz planı yaptık bile Salim!' },
    { who: 'salim', ex: 'surprised', text: 'Yarın ne oynuyoruz? Söyleyin hadi!' },
    { who: 'kazim', ex: 'laugh', text: 'Hani sabretmek gerekirdi Salim?' },
    { who: 'sinem', id: 'kb', ex: 'laugh', sfx: 'tada', text: 'Peki söylüyorum: Yarın körebe oynayacağız!' },
    { who: 'salim', ex: 'laugh', text: 'Harika! Körebe en sevdiğim oyun.' },
    { who: 'salim', text: 'Tabletle oynaya oynaya kulaklarımız çok hassas oldu!' },
    { who: 'narr', id: 'kbx', card: ['Yarınki oyun', 'KÖREBE'], text: 'Körebede ebenin gözleri bağlanır. Ebe sesleri dinleyip arkadaşlarını yakalamaya çalışır.' },
    { quiz: 'q_korebe' },
  ],
  draw(ctx, t, S) {
    skyGrad(ctx, '#2d1b4e', '#1d1236');
    drawCallGrid(ctx, t, S, GRID6, { scale: 1 });
    const kb = prog(t, S.at('kb') + 1.6, 0.6), kbOut = prog(t, S.at('kbx') - 0.2, 0.4);
    if (kb > 0 && kbOut < 1) {
      ctx.save(); ctx.globalAlpha = 1 - kbOut; ctx.translate(W / 2, H / 2); ctx.scale(backOut(kb), backOut(kb)); ctx.rotate(Math.sin(t * 3) * 0.04);
      for (let i = 0; i < 8; i++) drawStar(ctx, Math.cos(i / 8 * TAU + t) * 300, Math.sin(i / 8 * TAU + t) * 150, 22, ['#ffd23f', '#ff7b54', '#5ccf6a', '#4fa3ff'][i % 4], t * 2);
      outlineText(ctx, 'KÖREBE!', 0, 0, { size: 140, fill: '#ffd23f', lw: 16 });
      ctx.restore();
    }
    const ip = prog(t, S.at('kbx'), 0.6) * (1 - prog(t, S.end('kbx') + 0.5, 0.5));
    if (ip > 0) {
      ctx.save(); ctx.fillStyle = `rgba(29,18,54,${0.6 * ip})`; ctx.fillRect(0, 0, W, H);
      ctx.translate(W / 2, H / 2); ctx.scale(backOut(ip), backOut(ip));
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 290, 0, TAU); ctx.clip(); ctx.translate(-W / 2, -H / 2 - 60);
      drawPark(ctx, t, { x: 640, y: 450, z: 1 }, { sapling: false, bench: false, bigTrees: false });
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 290, 0, TAU); ctx.clip();
      const wx = Math.sin(t * 1.2) * 60;
      drawPerson(ctx, 'salim', { x: wx, y: 220, s: 1.3, t, blind: true, armL: 'forward', armR: 'forward', armAbs: true, walk: t * 4, face: Math.cos(t * 1.2) > 0 ? 1 : -1, expr: 'happy', silent: true });
      [['sinem', -190, 'laugh'], ['kazim', 190, 'laugh'], ['mustafa', -90, 'laugh'], ['hikmet', 120, 'laugh']].forEach(([id, x, e], i) => drawPerson(ctx, id, { x: x + Math.sin(t * 2 + i) * 20, y: 150 + (i % 2) * 40, s: 0.75, t, expr: e, armR: 'wave', face: x < 0 ? 1 : -1 }));
      ctx.restore();
      circ(ctx, 0, 0, 290, null, '#ffd23f', 10);
      bubble(ctx, -200, -170, 'Buradayım!', { size: 26, tx: 30 });
      bubble(ctx, 210, -190, 'Bu taraf!', { size: 26, tx: -30 });
      ctx.restore();
    }
  } },
// ------------------------------------------------------------------ 7
{ id: 'baba', title: '6. Babanın Övgüsü', mood: 'calm', amb: 'home', surface: 'floor',
  beats: [
    { wait: 0.5, sfx: 'door' },
    { who: 'narr', id: 'd0', text: 'O sırada babası eve geldi. Annesi ona heyecanla bir şeyler anlattı.' },
    { who: 'baba', ex: 'laugh', text: 'Gel bakalım akıllı bıdığım! Annen seni anlata anlata bitiremedi.' },
    { who: 'baba', text: 'Tabletten evrakımı çıkarmışsın. Bana da göster!' },
    { who: 'salim', ex: 'laugh', text: 'Tabii babacığım!' },
    { who: 'salim', id: 'ask', text: 'Anneciğim, yarın bize ne hazırlayacaksın?' },
    { who: 'anne', text: 'Yarın çok işim var. Ziyafete biraz ara verelim.' },
    { who: 'salim', ex: 'surprised', text: 'Olmaz! Mustafa\'yı nasıl sakinleştireceğiz?' },
    { who: 'anne', ex: 'laugh', text: 'Sen yat uyu, ben bir şey düşünürüm.' },
    { who: 'narr', id: 'sleep', text: 'Salim oyunu düşünerek uykuya daldı.' },
  ],
  draw(ctx, t, S) {
    const sl = prog(t, S.at('sleep') - 0.3, 0.9);
    if (sl < 1) {
      const cam = S.speakerCam(t, { baba: [560, 360, 1.35], salim: [800, 400, 1.45], anne: [700, 380, 1.4], narr: [700, 400, 1.0] }, [700, 400, 1.0]);
      drawLiving(ctx, t, cam, { slippersOnFloor: true, doorOpen: clamp(t * 2) * (1 - prog(t, 3.5, 0.5)), clockH: 9, clockM: 10 });
      layer(ctx, cam, 1, () => {
        const b = walkPath(t, [[0.5, 120, 520, 140]]);
        const lol = t > S.at('lol') && t < S.at('lol') + 2;
        K(ctx, S, t, 'baba', { x: b.x, y: 600, s: 1, walk: b.walk, face: b.walk ? 1 : 1, look: 0.7, expr: lol ? 'laugh' : 'happy', armL: !b.walk && S.talk('baba', t) ? 'talk' : null, armR: !b.walk && S.talk('baba', t) ? 'talk' : null, bounce: lol ? 2 : 0 });
        const anneTalking = t < S.at('d0') + 6;
        K(ctx, S, t, 'anne', { x: 690, y: 595, s: 1, face: -1, mouth: anneTalking && t > 1 ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) : S.talk('anne', t), armL: anneTalking ? 'talk' : null, armR: anneTalking ? 'talk' : null, expr: lol ? 'laugh' : 'happy', look: t > S.at('d0') + 6 ? -0.2 : 0.6, bounce: lol ? 2 : 0 });
        const s = walkPath(t, [[S.at('d0') + 3, 1350, 880, 150]]);
        const face = s.walk ? -1 : (t > S.at('ask') ? -1 : -1);
        K(ctx, S, t, 'salim', { x: s.x, y: 610, s: 1.1, walk: s.walk, face, socks: true, look: 0.5, armR: S.lineIs(t, 'oops') ? 'think' : null, armL: S.talk('salim', t) && !s.walk && !S.lineIs(t, 'oops') ? 'talk' : null });
        if (lol) bubble(ctx, 620, 300, 'Ha ha ha!', { size: 30, alpha: 1 - prog(t, S.at('lol') + 1.5, 0.5) });
      });
    }
    if (sl > 0) drawBedroom(ctx, t, S, sl);
  } },
// ------------------------------------------------------------------ 8
{ id: 'sabah', title: '7. Sabah: Kapıdaki Misafir', mood: 'happy', amb: 'morning', surface: 'floor',
  beats: [
    { wait: 0.4, sfx: 'doorbell' },
    { who: 'narr', id: 's1', text: 'Sabah erkenden kapı çaldı! Salim kapıya koştu.' },
    { who: 'mustafa', id: 's2', text: 'Günaydın! Bugün börek yok mu?' },
    { who: 'anne', text: 'Başka şeyler hazırladım Mustafa.' },
    { who: 'narr', id: 's4', text: 'Mustafa\'nın yüzü asıldı.' },
    { who: 'salim', text: 'Hoş geldin! Git, bizimkileri topla.' },
    { who: 'mustafa', text: 'Herkes zaten burada!' },
    { who: 'salim', ex: 'surprised', text: 'Neden bu kadar erken?' },
    { who: 'mustafa', id: 's10', sfx: 'tick', text: 'Erken mi? Saat 10 oldu Salim!', say: 'Erken mi? Saat on oldu Salim!' },
    { who: 'narr', id: 's11', card: ['Sabah kapıyı çalan', 'MUSTAFA · Saat 10'], text: 'Sabah kapıyı çalan Mustafa\'ydı ve saat 10\'du.', say: 'Sabah kapıyı çalan Mustafaydı ve saat ondu.' },
    { quiz: 'q_saat' },
  ],
  draw(ctx, t, S) {
    const doorP = prog(t, S.end('s1') - 0.5, 0.7);
    const cam = camShots(t, [[0, 640, 380, 1.0], [S.at('s2'), 620, 390, 1.3, 1.2], [S.at('s10') + 1.2, 1000, 200, 2.6, 1.0], [S.end('s11') + 0.2, 700, 380, 1.05, 1.2]]);
    drawHall(ctx, t, cam, { doorOpen: doorP, table: false, outside: c => {
      K(c, S, t, 'mustafa', { x: 670, y: 560, s: 1, face: -1, look: -0.4, expr: t > S.at('s4') && t < S.at('s10') ? 'sad' : 'happy', armR: S.lineIs(t, 's2') ? 'wave' : (S.lineIs(t, 's10') ? 'point' : null), armAbs: S.lineIs(t, 's10') });
    } });
    layer(ctx, cam, 1, () => {
      const s = walkPath(t, [[S.at('s1') + 0.6, -120, 500, 380]], true);
      const jump = S.lineIs(t, 's4') ? Math.max(0, Math.sin(prog(t, S.at('s4') + 0.4, 0.5) * Math.PI)) * 40 : 0;
      K(ctx, S, t, 'salim', { x: s.x + (jump ? 30 : 0), y: 600, s: 1.1, walk: s.walk, run: true, face: 1, socks: true, look: S.lineIs(t, 's10') || S.lineIs(t, 's11') ? 0.6 : 0.5, lookY: t > S.at('s10') + 1 && t < S.end('s11') ? -1 : 0, jump, expr: 'happy' });
      const a = walkPath(t, [[S.at('s2') + 1, 1500, 960, 170]]);
      K(ctx, S, t, 'anne', { x: a.x, y: 600, s: 1, walk: a.walk, face: -1, look: 0.5, armL: S.talk('anne', t) ? 'talk' : null, expr: 'happy' });
    });
  } },
// ------------------------------------------------------------------ 9
{ id: 'pencere', title: '8. Arkadaşlar Kapıda', mood: 'happy', amb: 'morning', surface: 'floor',
  beats: [
    { wait: 0.3 },
    { who: 'kazim', id: 'w1', text: 'Haydi, sizi bekliyoruz!' },
    { who: 'serhat', text: 'Ağaç olduk burada yahu!' },
    { who: 'salim', id: 'w5', text: 'Siz gidin, biz Mustafa\'yla geliriz!' },
    { who: 'narr', id: 'w6', sfx: 'munch', text: 'Mustafa ise gördüğü her şeyi yiyordu!' },
    { who: 'mustafa', ex: 'eat', id: 'nam', sfx: 'munch', text: 'Nam nam nam!' },
    { who: 'salim', ex: 'worried', text: 'Haydi Mustafa, gecikmeyelim!' },
  ],
  draw(ctx, t, S) {
    const cut = S.at('w6') + 0.2;
    if (t < cut) {
      const cam = camShots(t, [[0, 700, 300, 0.8], [1, 700, 380, 1.0, 3], [S.at('w5'), 700, 250, 1.5, 1.2]]);
      drawStreet(ctx, t, cam, { inWindow: c => K(c, S, t, 'salim', { x: 700, y: 360, s: 0.9, socks: true, armR: 'wave', armL: S.talk('salim', t) ? 'wave' : null, look: 0, lookY: 1, noShadow: true }) });
      layer(ctx, cam, 1, () => {
        const leave = S.at('w5') + 2.5;
        ['kazim', 'hikmet', 'sinem', 'serhat', 'nazim'].forEach((id, i) => {
          const w = walkPath(t, [[0, 280 + i * 140, 280 + i * 140], [leave + i * 0.15, 280 + i * 140, 1900 + i * 140, 160]]);
          K(ctx, S, t, id, { x: w.x, y: 690 + (i % 2) * 18, s: 1.05, walk: w.walk, face: 1, lookY: w.walk ? 0 : -1, look: 0.2, armR: !w.walk && (S.talk(id, t) || i % 2) ? 'wave' : null, key: 'p' + i, silent: i > 0 });
        });
      });
    } else {
      const cam = camShots(t, [[cut, 1150, 380, 1.35], [S.at('nam') + 2, 1000, 380, 1.15, 1.5]]);
      const eaten = prog(t, cut + 0.5, 4.5);
      drawHall(ctx, t, cam, { table: true, eaten, clockX: 1460 });
      layer(ctx, cam, 1, () => {
        K(ctx, S, t, 'mustafa', { x: 1150, y: 600, s: 1.05, face: -1, hold: 'sandwich', armR: 'eat', expr: S.talk('mustafa', t) ? 'laugh' : 'eat', look: -0.2, bounce: 0.8 });
        const s = walkPath(t, [[cut + 0.3, 500, 820, 170], [cut + 2.4, 820, 640, 170], [cut + 4, 640, 880, 170]]);
        K(ctx, S, t, 'salim', { x: s.x, y: 610, s: 1.1, walk: s.walk, face: s.walk ? s.face : 1, socks: false, armL: !s.walk ? 'hips' : null, armR: !s.walk ? 'hips' : null, expr: 'worried', look: 0.6 });
        if (t > S.at('nam')) bubble(ctx, 1170, 300, 'NAM NAM NAM!', { size: 30, shout: true, col: '#ffe8a3', alpha: 1 - prog(t, S.at('nam') + 2.2, 0.5) });
      });
    }
  } },
// ------------------------------------------------------------------ 10
{ id: 'tartisma', title: '9. Parkta Büyük Tartışma', mood: 'tense', amb: 'park', surface: 'grass',
  beats: [
    { wait: 0.4 },
    { who: 'narr', id: 'k1', text: 'Parkta diğer grup da vardı ama herkes oturuyordu.' },
    { who: 'salim', id: 'k2', text: 'Neden oynamıyorsunuz?' },
    { wait: 2.8, id: 'noise', sfx: 'murmur' },
    { who: 'narr', text: 'Bir anda tartışma başladı. Kimse kimseyi dinlemiyordu!' },
    { who: 'salim', ex: 'worried', text: 'Sakin olun lütfen!' },
    { who: 'turgut', ex: 'angry', text: 'Biz oynuyorduk. Arkadaşların gelip illa körebe dedi!' },
    { who: 'salim', ex: 'think', text: 'Önemli olan ortak karar, değil mi?' },
    { who: 'turgut', text: 'Dün sizin istediğiniz oldu, bugün bizimki olsun.' },
    { who: 'salim', text: 'O zaman oylama yapalım!' },
    { who: 'nazim', ex: 'angry', text: 'Ama bugün neden bizimki olmuyor?' },
    { who: 'salim', text: 'Oylamada çoğunluğun istediği olur Nazım.' },
    { who: 'salim', id: 'aside', ex: 'whisper', text: 'Nazım, gel bakalım.' },
    { who: 'salim', id: 'math', ex: 'think', text: 'Biz 7 kişiyiz, onlar 5. Hepimiz körebe dersek kazanırız!', say: 'Biz yedi kişiyiz, onlar beş. Hepimiz körebe dersek kazanırız!' },
    { who: 'salim', text: 'Dünkü gibi herkes farklı oyuna oy verirse kazanamayız. Ama hepimiz körebeye oy verirsek, körebe oynarız!' },
    { who: 'nazim', ex: 'laugh', text: 'Anladım!' },
    { who: 'narr', id: 'cnt', card: ['Salim\'in grubu: 7 kişi', 'Diğer grup: 5 kişi'], text: 'Hadi sayalım! Salim\'in grubu 7 kişi. Diğer grup ise 5 kişi.', say: 'Hadi sayalım! Salim\'in grubu yedi kişi. Diğer grup ise beş kişi.' },
    { quiz: 'q_kisi' },
  ],
  cues: S => { const c = []; for (let i = 0; i < 7; i++) c.push({ t: S.at('cnt') + 0.9 + i * 0.28, name: 'pop' }); for (let i = 0; i < 5; i++) c.push({ t: S.at('cnt') + 3.1 + i * 0.28, name: 'bubble' }); return c; },
  draw(ctx, t, S) {
    const aside = S.at('aside'), cnt = S.at('cnt');
    const ours = ['sinem', 'kazim', 'hikmet', 'serhat', 'nazim'];
    const theirs = ['turgut', 'arzu', 'gonca', 'hasan', 'mustafa2'];
    const standUp = t > S.at('noise');
    let cam;
    if (t < cnt) cam = camShots(t, [[0, 900, 420, 0.95], [S.at('k2'), 860, 450, 1.15, 1.5], [S.at('noise'), 1000, 430, 1.0, 0.8], [aside, 420, 450, 1.5, 1.6]]);
    else cam = camShots(t, [[cnt, 1000, 430, 0.85]]);
    if (t >= aside && t < cnt) cam = S.speakerCam(t, { salim: [420, 440, 1.55], nazim: [470, 440, 1.55] }, [440, 440, 1.5]);
    else if (t < aside && t > S.at('noise') + 2.8) cam = S.speakerCam(t, { salim: [760, 430, 1.3], turgut: [1260, 430, 1.35], nazim: [980, 440, 1.35], narr: [1000, 430, 1.0] }, [1000, 430, 1.0]);
    drawPark(ctx, t, cam, { picnic: false });
    layer(ctx, cam, 1, () => {
      const noiseOn = t > S.at('noise') && t < S.at('noise') + 2.8;
      const counting = t >= cnt;
      // diğer grup
      theirs.forEach((id, i) => {
        const x = 1180 + i * 105, y = 650 + (i % 2) * 16;
        const talk = noiseOn ? 0.3 + 0.7 * Math.abs(Math.sin(t * 11 + i * 2)) : null;
        K(ctx, S, t, id, { x, y: standUp ? y : y - 30, s: 1, sit: !standUp, shadowY: 30, face: -1, look: 0.4, expr: noiseOn ? 'angry' : (standUp ? 'neutral' : 'bored'), mouth: talk ?? S.talk(id, t), armL: noiseOn ? 'talk' : (S.talk(id, t) ? 'talk' : null), armR: noiseOn && i % 2 ? 'point' : null, armAbs: noiseOn && i % 2 });
        if (counting) numPop(ctx, x, 380, i + 1, prog(t, cnt + 3.1 + i * 0.28, 0.4), '#ff9f68');
      });
      // bizim grup
      ours.forEach((id, i) => {
        let x = 600 + i * 95, y = 655 + (i % 2) * 14;
        if (id === 'nazim' && t >= aside && t < cnt) { const w = walkPath(t, [[aside + 1, 980, 470, 170]]); x = w.x; K(ctx, S, t, id, { x, y: 660, s: 1, walk: w.walk, face: -1, look: -0.5, key: 'n' }); return; }
        if (counting) { x = 330 + i * 92; }
        const talk = noiseOn ? 0.3 + 0.7 * Math.abs(Math.sin(t * 12 + i)) : null;
        K(ctx, S, t, id, { x, y, s: 1, face: 1, look: 0.5, expr: noiseOn ? 'angry' : 'happy', mouth: talk ?? S.talk(id, t), armR: noiseOn ? 'talk' : null, armL: noiseOn && i % 2 ? 'up' : null });
        if (counting) numPop(ctx, x, 380, i + 3, prog(t, cnt + 0.9 + (i + 2) * 0.28, 0.4));
      });
      // Salim ve Mustafa
      if (!counting) {
        const sw = walkPath(t, [[0.3, -150, 500, 150], [aside + 0.6, 500, 380, 150]]);
        K(ctx, S, t, 'salim', { x: sw.x, y: 668, s: 1.08, walk: sw.walk, face: t > aside + 1.5 ? 1 : sw.face, look: 0.6, armL: S.talk('salim', t) && !sw.walk ? (S.exOf('salim', t) === 'worried' ? 'calm' : 'talk') : null, armR: S.talk('salim', t) && !sw.walk ? (S.exOf('salim', t) === 'worried' ? 'calm' : 'talk') : null });
        const mw = walkPath(t, [[0.8, -250, 270, 140]]);
        K(ctx, S, t, 'mustafa', { x: mw.x, y: 680, s: 1.0, walk: mw.walk, face: 1, hold: 'sandwich', armR: !mw.walk ? 'eat' : null, expr: 'eat', key: 'm' });
      } else {
        K(ctx, S, t, 'salim', { x: 150, y: 668, s: 1.05, face: 1, look: 0.6, expr: 'happy' }); numPop(ctx, 150, 380, 1, prog(t, cnt + 0.9, 0.4));
        K(ctx, S, t, 'mustafa', { x: 240, y: 680, s: 1, face: 1, hold: 'sandwich', expr: 'happy' }); numPop(ctx, 240, 380, 2, prog(t, cnt + 1.18, 0.4));
      }
      if (noiseOn) {
        const words = ['Körebe!', 'Hayır!', 'Bizim oyun!', 'Olmaz!', 'Dinle!', 'Ama...'];
        words.forEach((w, i) => { const p = prog(t, S.at('noise') + i * 0.35, 0.3); bubble(ctx, 560 + i * 170, 330 + (i % 2) * 70 + Math.sin(t * 8 + i) * 6, w, { size: 24, shout: i % 2 === 0, alpha: p }); });
      }
      if (t >= aside && t < cnt && t > S.at('math')) {
        const p = prog(t, S.at('math') + 0.5, 0.6);
        ctx.save(); ctx.globalAlpha = p; bubble(ctx, 430, 300, '7 > 5', { size: 40, think: true, col: '#fffbe0', tx: -40 }); ctx.restore();
      }
    });
    if (t >= cnt) {
      const p = prog(t, cnt + 4.6, 0.6);
      if (p > 0) { outlineText(ctx, '7', 220, 150, { size: 110 * backOut(p), fill: '#ffd23f', lw: 12 }); outlineText(ctx, 'ile', 400, 150, { size: 50 * backOut(p), fill: '#fff', lw: 8 }); outlineText(ctx, '5', 580, 150, { size: 110 * backOut(p), fill: '#ff9f68', lw: 12 }); }
    }
  } },
// ------------------------------------------------------------------ 11
{ id: 'oylama', title: '10. Oylama: 6\'ya 6', mood: 'tense', amb: 'park', surface: 'grass',
  beats: [
    { wait: 0.3 },
    { who: 'narr', id: 'v1', text: 'Oylama başladı! Körebe isteyenler el kaldırsın!' },
    { wait: 3.6, id: 'tally', sfx: 'drum' },
    { who: 'narr', id: 'v2', sfx: 'boing', text: 'Sonuç: 6\'ya 6! Berabere!', say: 'Sonuç: altıya altı! Berabere!' },
    { who: 'salim', ex: 'surprised', text: 'Nasıl olur? Biz 7 kişiydik!', say: 'Nasıl olur? Biz yedi kişiydik!' },
    { who: 'narr', id: 'v4', sfx: 'munch', text: 'Bir şey hesaba katılmamıştı: Mustafa kenarda sandviç yiyordu!' },
    { who: 'salim', id: 'v5', ex: 'angry', rate: 0.85, text: 'Mustafaaa!' },
    { who: 'mustafa', ex: 'eat', text: 'Siz başlayın, geliyorum!' },
    { who: 'narr', id: 'v8', card: ['Neden 6\'ya 6?', 'Mustafa oy hakkını', 'diğer Mustafa\'ya verdi'], text: 'Diğer grubun Mustafa\'sı yemeğini bizim Mustafa ile paylaştı. Bizim Mustafa da oy hakkını ona verdi!' },
    { who: 'narr', id: 'v9', text: 'Bizimkiler 7\'den 6\'ya indi, onlar 5\'ten 6\'ya çıktı. Mendil kapmaca da aynı sebepten berabere bitmişti!', say: 'Bizimkiler yediden altıya indi, onlar beşten altıya çıktı. Mendil kapmaca da aynı sebepten berabere bitmişti!' },
    { quiz: 'q_66' },
  ],
  draw(ctx, t, S) {
    const tally = S.at('tally'), v4 = S.at('v4'), v8 = S.at('v8');
    let cam = camShots(t, [[0, 1000, 400, 0.88], [v4 + 0.3, 330, 520, 1.6, 1.6], [v8 + 0.2, 640, 400, 1.0, 1.4]]);
    drawPark(ctx, t, cam, { picnic: true, sapling: false });
    const ours = ['salim', 'sinem', 'kazim', 'hikmet', 'serhat', 'nazim'];
    const theirs = ['turgut', 'arzu', 'gonca', 'hasan', 'mustafa2'];
    const raise = t > S.end('v1') - 0.3;
    layer(ctx, cam, 1, () => {
      ours.forEach((id, i) => { const up = raise && t > S.end('v1') - 0.3 + i * 0.25; K(ctx, S, t, id, { x: 620 + i * 85, y: 650 + (i % 2) * 14, s: 0.95, face: 1, armR: up ? 'raise' : null, look: 0.5, expr: t > S.at('v2') + 1 && t < v4 ? 'surprised' : 'happy' }); });
      theirs.forEach((id, i) => { if (id === 'mustafa2' && t > v4 - 0.2) return; const up = raise && t > tally + i * 0.3; K(ctx, S, t, id, { x: 1220 + i * 90, y: 650 + (i % 2) * 14, s: 0.95, face: -1, armL: up ? 'raise' : null, look: 0.5, expr: 'happy' }); });
      // piknik köşesi: iki Mustafa
      const share = t > v4 - 0.2;
      K(ctx, S, t, 'mustafa', { x: 300, y: 640, s: 1, sit: true, shadowY: 30, face: 1, hold: 'sandwich', armR: 'eat', armL: raise && t > tally + 1.6 && t < v4 ? 'raise' : null, expr: S.talk('mustafa', t) ? 'happy' : 'eat', look: 0.6 });
      if (share) K(ctx, S, t, 'mustafa2', { x: 470, y: 640, s: 1, sit: true, shadowY: 30, face: -1, hold: 'sandwich', armR: [1.2, 1.4], armAbs: true, look: 0.5, expr: 'laugh' });
      if (t > S.at('v5') && t < S.at('v5') + 2) bubble(ctx, 360, 380, 'MUSTAFAAA!', { size: 34, shout: true, col: '#ffe8a3' });
    });
    // skor tabelası
    if (t > S.at('v1') + 1 && t < v8 + 1) {
      const p = backOut(prog(t, S.at('v1') + 1, 0.6)), fade = 1 - prog(t, v4, 0.5);
      ctx.save(); ctx.globalAlpha = Math.max(fade, 0); ctx.translate(W / 2, 130); ctx.scale(p, p);
      rr(ctx, -330, -80, 660, 160, 20); fs(ctx, '#2f5d3a', '#8b5a3c', 12);
      outlineText(ctx, 'KÖREBE', -165, -42, { size: 34, fill: '#ffd23f', lw: 6 }); outlineText(ctx, 'DİĞER OYUN', 165, -42, { size: 34, fill: '#ff9f68', lw: 6 });
      const n = t < tally ? 0 : Math.min(6, Math.floor((t - tally) / 0.5) + 1);
      outlineText(ctx, String(n), -165, 30, { size: 74, fill: '#fff', lw: 8 }); outlineText(ctx, String(n), 165, 30, { size: 74, fill: '#fff', lw: 8 });
      outlineText(ctx, '–', 0, 30, { size: 60, fill: '#fff', lw: 6 });
      ctx.restore();
    }
    // denklem
    if (t > S.at('v9')) {
      const p1 = backOut(prog(t, S.at('v9') + 1.2, 0.5)), p2 = backOut(prog(t, S.at('v9') + 4, 0.5));
      ctx.save(); ctx.translate(W / 2, 150);
      rr(ctx, -440, -100, 880, 210, 26); fs(ctx, 'rgba(255,255,255,.92)', INK, 5);
      ctx.save(); ctx.scale(p1, p1); outlineText(ctx, 'Bizim grup: 7 − 1 = 6', 0, -40, { size: 50, fill: '#2a9d8f', lw: 8 }); ctx.restore();
      ctx.save(); ctx.scale(p2, p2); outlineText(ctx, 'Diğer grup: 5 + 1 = 6', 0, 45, { size: 50, fill: '#e76f51', lw: 8 }); ctx.restore();
      ctx.restore();
    }
  } },
// ------------------------------------------------------------------ 12
{ id: 'turgut', title: '11. Turgut ve Sayışma', mood: 'happy', amb: 'park', surface: 'grass',
  beats: [
    { wait: 0.3 },
    { who: 'salim', id: 't1', ex: 'worried', text: 'Neredeyse iki saattir başlayamadık! Hızlanmazsak oynayamadan evlere dağılacağız.' },
    { who: 'sinem', text: 'Salim haklı. Oyun başlamadan bitecek!' },
    { who: 'narr', text: 'Neyse ki Turgut anlayışlı bir çocuktu.' },
    { who: 'turgut', id: 't4', ex: 'laugh', sfx: 'tada', text: 'Tamam o zaman. Bir oyun, sıfır oyundan iyidir. Körebe oynayalım!' },
    { who: 'narr', id: 't5', card: ['Turgut nasıl davrandı?', 'ANLAYIŞLI davrandı'], text: 'Turgut anlayışlı davrandı ve sorun çözüldü!' },
    { quiz: 'q_turgut' },
    { who: 'salim', id: 'line', text: 'Ebeyi sayışarak seçelim. Herkes sıraya!' },
    { wait: 0.6 },
    { who: 'narr', id: 'say', rate: 0.92, text: 'Elma, armut, kiraz, nar; bu oyunda bir ebe var. Bir, iki, üç, dört, beş; ebe kim, hemen seç!' },
    { who: 'salim', id: 'ebe', ex: 'laugh', sfx: 'tada', text: 'İlk ebe ben oldum!' },
    { who: 'narr', id: 'e2', card: ['Ebe nasıl seçildi?', 'SAYIŞMA ile', 'İlk ebe: SALİM'], text: 'Ebe sayışmayla seçildi. İlk ebe Salim!' },
    { quiz: 'q_ebe' },
  ],
  draw(ctx, t, S) {
    const line = S.at('line'), say = S.at('say');
    const order = ['sinem', 'kazim', 'turgut', 'arzu', 'salim', 'hikmet', 'gonca', 'mustafa', 'hasan', 'serhat', 'nazim', 'mustafa2'];
    const salimIdx = order.indexOf('salim');
    let cam;
    if (t < line) cam = S.speakerCam(t, { salim: [720, 450, 1.4], sinem: [820, 450, 1.4], turgut: [1150, 450, 1.4], narr: [940, 440, 1.05] }, [940, 440, 1.05]);
    else cam = camShots(t, [[line, 760, 430, 0.95], [S.at('ebe'), 160 + salimIdx * 105, 440, 1.5, 1.2], [S.at('e2') + 3, 760, 430, 1.0, 1.2]]);
    drawPark(ctx, t, cam, {});
    layer(ctx, cam, 1, () => {
      const before = { salim: [700, 1], sinem: [800, 1], kazim: [610, 1], hikmet: [520, 1], serhat: [440, 1], nazim: [890, 1], mustafa: [360, 1], turgut: [1150, -1], arzu: [1240, -1], gonca: [1330, -1], hasan: [1420, -1], mustafa2: [1510, -1] };
      const tLine = prog(t, line + 1.5, 2.2);
      const sayP = prog(t, say + 0.3, Math.max(1, S.end('say') - say - 0.8));
      const hops = order.length + salimIdx + 1;
      const hopI = Math.min(hops - 1, Math.floor(sayP * hops));
      order.forEach((id, i) => {
        const [bx, bf] = before[id]; const lx = 160 + i * 105;
        const x = lerp(bx, lx, ease(tLine)); const moving = tLine > 0 && tLine < 1 && Math.abs(lx - bx) > 5;
        const chosen = t > S.at('ebe') - 0.2 && id === 'salim';
        const pointed = t > say && t < S.at('ebe') && (hopI % order.length) === i;
        K(ctx, S, t, id, { x, y: 655 + (i % 2) * 10, s: 0.92, walk: moving ? (t - line) * 6 : null, face: moving ? (lx > bx ? 1 : -1) : (tLine >= 1 ? 1 : bf), look: 0.3, expr: chosen ? 'laugh' : (pointed ? 'surprised' : 'happy'), armR: chosen ? 'up' : null, armL: chosen ? 'up' : null, jump: chosen ? Math.abs(Math.sin(t * 6)) * 14 : 0, key: 'l', silent: i > 2 });
        if (pointed) { ctx.save(); ctx.translate(x, 440 + Math.sin(t * 20) * 6); ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(-22, 0); ctx.lineTo(-9, 0); ctx.lineTo(-9, -30); ctx.lineTo(9, -30); ctx.lineTo(9, 0); ctx.lineTo(22, 0); ctx.closePath(); fs(ctx, '#ffd23f', INK, 4); ctx.restore(); }
        if (chosen) { for (let k = 0; k < 6; k++) drawStar(ctx, x + Math.cos(t * 2 + k) * 90, 470 + Math.sin(t * 2 + k) * 40, 14, '#ffd23f', t * 3); }
      });
      if (t > S.at('t4') && t < line) { const p = prog(t, S.at('t4') + 0.3, 0.4); bubble(ctx, 1150, 330, '1 oyun > 0 oyun', { size: 28, alpha: p, col: '#e3fbe7' }); }
    });
    if (t > S.at('ebe')) { const p = backOut(prog(t, S.at('ebe') + 0.3, 0.6)); ctx.save(); ctx.translate(W / 2, 110); ctx.scale(p, p); outlineText(ctx, 'İLK EBE: SALİM', 0, 0, { size: 70, fill: '#ffd23f', lw: 12 }); ctx.restore(); }
  } },
// ------------------------------------------------------------------ 13
{ id: 'korebe', title: '12. Körebe Başlıyor', mood: 'happy', amb: 'park', surface: 'grass',
  beats: [
    { wait: 0.3 },
    { who: 'narr', id: 'b1', card: ['Gözlerini kim bağladı?', 'TURGUT'], text: 'Salim\'in gözlerini Turgut bağladı.' },
    { wait: 1.6, id: 'tied', sfx: 'pop' },
    { who: 'narr', id: 'b2', card: ['Kaç tur döndürüldü?', '3 TUR'], text: 'Sonra onu üç tur döndürdüler. Bir! İki! Üç!' },
    { who: 'narr', id: 'b3', text: 'Herkes dağıldı. Salim hiçbir şey göremiyordu!' },
    { who: 'sinem', id: 'b4', ex: 'laugh', text: 'Salim, buradayım!' },
    { who: 'hasan', ex: 'laugh', text: 'Bu tarafa gel!' },
    { who: 'arzu', id: 'b6', ex: 'laugh', text: 'Bu gidişle ebe hiç değişmeyecek!' },
    { quiz: 'q_goz' },
    { quiz: 'q_tur' },
  ],
  cues: S => [{ t: S.at('b2') + 1.4, name: 'spin' }],
  draw(ctx, t, S) {
    const b1 = S.at('b1'), tied = S.at('tied'), b2 = S.at('b2'), b3 = S.at('b3');
    const spinS = b2 + 1.4, spinE = spinS + 1.8;
    const cam = camShots(t, [[0, 800, 470, 1.4], [b1 + 0.5, 800, 450, 2.1, 2], [b2, 800, 440, 1.3, 1.2], [b3 + 1, 900, 420, 0.95, 1.4]]);
    drawPark(ctx, t, cam, {});
    layer(ctx, cam, 1, () => {
      const scat = prog(t, b3 + 0.2, 1.4);
      const ring = [['sinem', -1], ['kazim', -1], ['mustafa', -1], ['arzu', 1], ['gonca', 1], ['hasan', 1], ['hikmet', -1], ['serhat', 1], ['nazim', -1], ['mustafa2', 1]];
      ring.forEach(([id, side], i) => {
        const a = i / ring.length * TAU; const x0 = 800 + Math.cos(a) * 260, y0 = 650 + Math.sin(a) * 40;
        const x1 = 800 + side * (360 + (i % 4) * 170), y1 = 640 + (i % 3) * 24;
        const x = lerp(x0, x1, ease(scat)), y = lerp(y0, y1, ease(scat));
        if (y0 > 650 && scat <= 0) return;
        K(ctx, S, t, id, { x, y, s: 0.92, walk: scat > 0 && scat < 1 ? t * 9 : null, run: true, face: scat > 0 && scat < 1 ? Math.sign(x1 - x0) || 1 : (x < 800 ? 1 : -1), expr: 'laugh', armR: scat >= 1 && (S.talk(id, t) || i % 3 === 0) ? 'wave' : null, key: 'r', silent: i > 1, bounce: t > spinS && t < spinE ? 2 : 0 });
      });
      // Salim
      const sp = prog(t, spinS, 1.8); const theta = ease(sp) * 3 * TAU;
      const blind = t > tied;
      const wob = t > b3 + 1.2 ? Math.sin(t * 2.2) * 60 : 0;
      K(ctx, S, t, 'salim', { x: 800 + wob, y: 660, s: 1.15, sx: sp > 0 && sp < 1 ? Math.cos(theta) : 1, face: 1, blind, expr: blind ? 'happy' : 'laugh', armL: t > b3 + 1.2 ? 'forward' : null, armR: t > b3 + 1.2 ? 'forward' : null, armAbs: t > b3 + 1.2, walk: t > b3 + 1.2 ? t * 2.2 : null, look: 0.2, silent: true });
      // Turgut bağlıyor
      if (t < b2 + 2) {
        const tp = prog(t, b1 + 0.5, Math.max(0.5, tied - b1 - 0.5));
        K(ctx, S, t, 'turgut', { x: 715, y: 650, s: 1, face: 1, armL: [lerp(0.2, 2.1, tp), lerp(0.2, 2.7, tp)], armR: [lerp(0.2, 1.9, tp), lerp(0.2, 2.4, tp)], armAbs: true, look: 0.8, expr: 'laugh' });
        if (!blind) { const cx = lerp(740, 800, tp), cy = lerp(570, 470, tp); ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.moveTo(-34, -4); ctx.quadraticCurveTo(0, 8 + Math.sin(t * 6) * 4, 34, -4); ctx.lineTo(34, 8); ctx.quadraticCurveTo(0, 18, -34, 8); ctx.closePath(); fs(ctx, '#fff', INK, 3); ctx.restore(); }
      }
      if (sp > 0 && sp < 1) { for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(800, 560 - k * 40, 80 + k * 10, 18, 0, theta + k, theta + k + 2.2); ctx.stroke(); } }
      // bağırış balonları (karanlıkta görünür)
    });
    if (t > spinS - 0.2 && t < spinE + 1.5) {
      const n = Math.min(3, Math.floor(ease(prog(t, spinS, 1.8)) * 3 + 0.999));
      if (n > 0) { const p = backOut(((t - spinS) / 0.6) % 1); outlineText(ctx, n + '. TUR', W / 2, 120, { size: 80 * (0.8 + 0.2 * p), fill: '#ffd23f', lw: 12 }); }
    }
    // Salim'in gözünden: karanlık
    const dark = prog(t, S.end('b3') - 0.2, 0.5) * (1 - prog(t, S.at('b6'), 0.6));
    if (dark > 0) {
      ctx.save(); ctx.fillStyle = `rgba(10,6,25,${0.93 * dark})`; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = dark; outlineText(ctx, 'Salim hiçbir şey göremiyor...', W / 2, 90, { size: 34, fill: '#fff', lw: 6 });
      if (t > S.at('b4')) bubble(ctx, 300, 360, 'Salim, buradayım!', { size: 32, shout: true, col: '#ffd6ec' });
      if (S.at('b6') && t > S.at('b4') + (S.end('b4') - S.at('b4')) + 0.3) bubble(ctx, 980, 300, 'Bu tarafa gel!', { size: 32, shout: true, col: '#d8f0ff' });
      for (let i = 0; i < 5; i++) { const qa = (t * 0.6 + i / 5) % 1; outlineText(ctx, '?', 200 + i * 220, 600 - qa * 200, { size: 50, fill: '#ffd23f', lw: 6 }); }
      ctx.restore();
    }
  } },
// ------------------------------------------------------------------ 14
{ id: 'gonca', title: '13. Yakaladım Seni Gonca!', mood: 'happy', amb: 'park', surface: 'grass',
  beats: [
    { wait: 0.3 },
    { who: 'salim', id: 'g1', ex: 'laugh', text: 'Yakaladım seni Gonca!' },
    { wait: 1.6, id: 'reveal', sfx: 'laugh' },
    { who: 'narr', id: 'g2', text: 'Meğer Gonca sandığı şey küçük bir ağaçmış!' },
    { who: 'gonca', ex: 'laugh', text: 'Beni ağaçla nasıl karıştırdın Salim?' },
    { who: 'kids', id: 'g4', sfx: 'laugh', text: 'Ha ha ha! Gonca, kilo mu verdin?' },
    { who: 'narr', id: 'g5', card: ['Salim neyi Gonca sandı?', 'KÜÇÜK BİR AĞACI'], text: 'Salim, küçük ağacı Gonca sanmıştı!' },
    { quiz: 'q_gonca' },
  ],
  draw(ctx, t, S) {
    const g1 = S.at('g1'), rv = S.at('reveal');
    const cam = camShots(t, [[0, 1300, 450, 1.2], [g1 + 1, 1470, 440, 1.6, 2.4], [rv + 0.2, 1500, 400, 2.0, 0.6], [S.end('g2') + 0.3, 1450, 430, 1.1, 1.4]]);
    drawPark(ctx, t, cam, { saplingShake: t > S.at('g1') + 1.3 && t < rv + 1 ? 1 : 0 });
    layer(ctx, cam, 1, () => {
      const laughing = t > rv;
      [['gonca', 1250, 1], ['sinem', 1170, 1], ['arzu', 1700, -1], ['kazim', 1790, -1], ['hasan', 1880, -1], ['turgut', 1090, 1]].forEach(([id, x, f], i) => {
        K(ctx, S, t, id, { x: x + (laughing ? 0 : Math.sin(t * 2 + i) * 10), y: 640 + (i % 2) * 18, s: 0.95, face: f, expr: laughing ? 'laugh' : 'happy', bounce: laughing ? 2.2 : 0, armL: laughing && i % 2 ? 'cheek' : null, armR: laughing ? (i % 2 ? 'cheek' : 'point') : null, armAbs: laughing && !(i % 2) ? false : false, look: 0.4 });
      });
      const w = walkPath(t, [[0, 1330, 1330], [g1 + 0.1, 1330, 1462, 110]]);
      const blind = t < rv + 0.2;
      K(ctx, S, t, 'salim', { x: w.x, y: 660, s: 1.1, walk: w.walk, face: 1, blind, bandUp: !blind, armL: 'forward', armR: 'forward', armAbs: true, expr: blind ? 'laugh' : 'surprised', look: 0.3, lookY: blind ? 0 : -0.6, silent: false });
      if (t > rv) bubble(ctx, 1700, 360, 'HA HA HA!', { size: 34, shout: true, col: '#fff3c4', alpha: 1 - prog(t, S.end('g2') + 0.5, 0.5) });
    });
    if (t > S.at('g2') + 1 && t < S.at('g5')) { const p = backOut(prog(t, S.at('g2') + 1, 0.5)); ctx.save(); ctx.translate(W / 2, 110); ctx.scale(p, p); outlineText(ctx, 'Bu Gonca değil, AĞAÇ!', 0, 0, { size: 56, fill: '#5ccf6a', lw: 10 }); ctx.restore(); }
  } },
// ------------------------------------------------------------------ 15
{ id: 'gunboyu', title: '14. Gün Boyu Ebe', mood: 'happy', amb: 'park', surface: 'grass',
  beats: [
    { wait: 0.3 },
    { who: 'narr', id: 'h1', text: 'Salim bu sefer gerçekten birini yakaladı ve tahmin etmeye çalıştı.' },
    { who: 'salim', ex: 'think', text: 'Hasan!' },
    { who: 'kids', text: 'Değil!' },
    { who: 'salim', ex: 'think', text: 'Turgut!' },
    { who: 'kids', text: 'O da değil!' },
    { who: 'salim', ex: 'worried', id: 'h6', text: 'Nazım! Kâzım!' },
    { who: 'narr', id: 'h7', sfx: 'laugh', text: 'Neredeyse herkesi saydı ama bilemedi!' },
    { who: 'narr', id: 'h8', card: ['Gün boyunca ebe kim?', 'SALİM', 'Günün tek ebesi!'], text: 'Oyun akşama kadar sürdü. Salim kimseyi bilemedi ve gün boyu ebe kaldı!' },
    { quiz: 'q_gun' },
  ],
  draw(ctx, t, S) {
    const h8 = S.at('h8');
    const tl = prog(t, h8, S.end('h8') - h8);
    const cam = t < h8 ? camShots(t, [[0, 800, 450, 1.5], [S.at('h7'), 800, 440, 1.2, 1.2]]) : camShots(t, [[h8, 900, 420, 0.9]]);
    drawPark(ctx, t, cam, { sunPos: lerp(0.35, 0.95, tl), sunset: tl * 0.85 });
    layer(ctx, cam, 1, () => {
      if (t < h8) {
        K(ctx, S, t, 'salim', { x: 760, y: 660, s: 1.2, blind: true, armL: [1.5, 2.1], armR: [1.4, 2.0], armAbs: true, face: 1, look: 0.2, tilt: Math.sin(t * 2) * 0.05 });
        // yakalanan kişi: kim olduğu bilinmiyor
        ctx.save(); ctx.translate(900, 660);
        ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 9, 0, 0, TAU); ctx.fill();
        rr(ctx, -24, -120, 48, 80, 18); fs(ctx, '#7d6b9e'); limb(ctx, -8, -56, 0, 28, 0, 28, 13, '#5a4b8a'); limb(ctx, 8, -56, 0, 28, 0, 28, 13, '#5a4b8a');
        circ(ctx, 0, -158, 40, '#7d6b9e'); outlineText(ctx, '?', 0, -156, { size: 60, fill: '#ffd23f', lw: 8 });
        ctx.restore();
        if (S.cur(t) && S.cur(t).who === 'kids') bubble(ctx, 960, 400, S.cur(t).text, { size: 32, tx: -30 });
      } else {
        const kids = ['sinem', 'kazim', 'turgut', 'gonca', 'arzu', 'hasan', 'mustafa', 'hikmet'];
        kids.forEach((id, i) => {
          const x = 300 + ((i * 230 + t * 130) % 1800), sp = 130;
          K(ctx, S, t, id, { x, y: 630 + (i % 3) * 24, s: 0.9, walk: t * sp / 52 * Math.PI, run: true, face: 1, expr: 'laugh', key: 'g', silent: true });
        });
        const sx = 300 + ((t * 120) % 1600);
        K(ctx, S, t, 'salim', { x: sx, y: 680, s: 1.05, blind: true, walk: t * 2.4 * Math.PI, face: 1, armL: 'forward', armR: 'forward', armAbs: true, expr: 'happy', silent: true });
      }
    });
    if (t >= h8) {
      ctx.save(); ctx.translate(90, 100); circ(ctx, 0, 0, 62, '#fffdf5', INK, 5);
      const ang = tl * 10 * TAU; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * 44, Math.sin(ang) * 44); ctx.stroke();
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang / 12 - 1) * 28, Math.sin(ang / 12 - 1) * 28); ctx.stroke(); ctx.restore();
      outlineText(ctx, 'Sabahtan akşama...', 330, 100, { size: 34, fill: '#fff', lw: 7 });
      const p = backOut(prog(t, h8 + 2.5, 0.6)); if (p > 0) { ctx.save(); ctx.translate(W / 2, 190); ctx.scale(p, p); outlineText(ctx, 'EBE HEP SALİM!', 0, 0, { size: 72, fill: '#ffd23f', lw: 12 }); ctx.restore(); }
    }
    parkTint(ctx, t >= h8 ? tl * 0.85 : 0);
  } },
// ------------------------------------------------------------------ 16
{ id: 'final', title: '15. Ana Fikir', mood: 'calm', amb: 'park', surface: 'grass',
  beats: [
    { wait: 0.5 },
    { who: 'salim', id: 'e1', text: 'Bugün çok eğlendik. Aklımda iki şey var.' },
    { who: 'salim', id: 'e2', ex: 'think', text: 'Bir: Arkadaşlarımı yüzlerinden tanımıyormuşum!' },
    { who: 'salim', id: 'e3', ex: 'laugh', text: 'İki: Büyüklerin yardımı olmadan oyun kurduk, sorunları kendimiz çözdük!' },
    { who: 'narr', id: 'e5', sfx: 'owl', text: 'Peki hikâyenin ana fikri ne?' },
    { who: 'narr', id: 'e6', text: 'Tablet sadece oyun için değildir. Teknolojiyi doğru kullanırsak işe yarar.' },
    { who: 'narr', id: 'e7', text: 'Birlikte oynamak, ortak karar vermek ve sorunları birlikte çözmek çok değerlidir.' },
    { who: 'narr', id: 'e8', text: 'Önemli olan kazanmak değil, birlikte eğlenmektir!' },
    { quiz: 'q_ana' },
    { who: 'narr', id: 'e9', sfx: 'tada', text: 'Harika! Şimdi final sınavına hazırsın!' },
  ],
  draw(ctx, t, S) {
    const e5 = S.at('e5');
    const cam = camShots(t, [[0, 1900, 470, 1.5], [S.at('e2'), 1880, 420, 1.35, 1.5], [e5, 1500, 420, 0.95, 2]]);
    drawPark(ctx, t, cam, { sunPos: 0.95, sunset: 0.9 });
    layer(ctx, cam, 1, () => {
      ['sinem', 'kazim', 'turgut', 'gonca', 'mustafa'].forEach((id, i) => { const w = walkPath(t, [[2 + i * 0.6, 1500 - i * 90, 600 - i * 90, 70]]); K(ctx, S, t, id, { x: w.x, y: 600, s: 0.75, walk: w.walk, face: -1, armR: i % 2 ? 'wave' : null, expr: 'happy', key: 'f', silent: true }); });
      K(ctx, S, t, 'salim', { x: 1950, y: 560, s: 1.1, sit: true, shadowY: 60, face: -1, look: -0.3, lookY: -0.4, expr: 'happy', armL: S.talk('salim', t) ? 'talk' : null });
      if (t > S.at('e2') && t < e5) {
        const p = prog(t, S.at('e2') + 0.4, 0.5);
        ctx.save(); ctx.globalAlpha = p; bubble(ctx, 1700, 300, '', { size: 10, think: true, tx: 160 }); ctx.restore();
        ctx.save(); ctx.globalAlpha = p; ['kazim', 'sinem', 'hikmet'].forEach((id, i) => { ctx.save(); ctx.beginPath(); ctx.arc(1620 + i * 80, 270, 34, 0, TAU); ctx.clip(); drawPerson(ctx, id, { x: 1620 + i * 80, y: 400, s: 0.75, t, noShadow: true, expr: 'happy' }); ctx.restore(); circ(ctx, 1620 + i * 80, 270, 34, null, INK, 3); outlineText(ctx, '?', 1645 + i * 80, 240, { size: 30, fill: '#ffd23f', lw: 5 }); }); ctx.restore();
      }
      if (t > S.at('e3') && t < e5) {
        const p = prog(t, S.at('e3') + 0.4, 0.5);
        ctx.save(); ctx.globalAlpha = p; ctx.translate(1720, 160); rr(ctx, -150, -50, 300, 100, 20); fs(ctx, '#e3fbe7', INK, 4);
        outlineText(ctx, 'Sorunları', 0, -14, { size: 30, fill: '#2a9d8f', lw: 0 }); outlineText(ctx, 'kendimiz çözdük!', 0, 22, { size: 30, fill: '#2a9d8f', lw: 0 }); ctx.restore();
      }
    });
    parkTint(ctx, 0.9);
    // Ana fikir panosu
    if (t > e5) {
      const p = backOut(prog(t, e5 + 0.3, 0.7));
      ctx.save(); ctx.translate(W / 2, H / 2 - 20); ctx.scale(p, p);
      rr(ctx, -540, -280, 1080, 540, 30); fs(ctx, 'rgba(255,250,240,.96)', INK, 6);
      outlineText(ctx, 'ANA FİKİR', 0, -225, { size: 58, fill: '#e63946', lw: 10 });
      const items = [['e6', '#4fa3ff', 'Tablet sadece oyun için değil:', 'teknolojiyi doğru kullan, yardım et.'], ['e7', '#5ccf6a', 'Birlikte oyna, ortak karar ver,', 'sorunları birlikte çöz.'], ['e8', '#ffb703', 'Önemli olan kazanmak değil,', 'birlikte eğlenmek!']];
      items.forEach(([id, col, l1, l2], i) => {
        const ip = backOut(prog(t, S.at(id) + 0.2, 0.5)); if (ip <= 0) return;
        ctx.save(); ctx.translate(-470, -120 + i * 140); ctx.scale(ip, ip);
        circ(ctx, 40, 0, 46, col, INK, 4); outlineText(ctx, String(i + 1), 40, 2, { size: 50, fill: '#fff', lw: 6 });
        ctx.font = `900 34px ${FONT}`; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(l1, 110, -20); ctx.fillStyle = mixCol(col, '#000000', 0.35); ctx.fillText(l2, 110, 24);
        ctx.restore();
      });
      ctx.restore();
    }
  } },
];
