// ===================== ARKA PLANLAR =====================
function applyCam(ctx, cam, f = 1) {
  const zf = 1 + (cam.z - 1) * f;
  ctx.translate(W / 2, H / 2); ctx.scale(zf, zf);
  ctx.translate(-(W / 2 + (cam.x - W / 2) * f), -(H / 2 + (cam.y - H / 2) * f));
}
function layer(ctx, cam, f, fn) { ctx.save(); applyCam(ctx, cam, f); fn(); ctx.restore(); }

function skyGrad(ctx, top, bot) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-10, -10, W + 20, H + 20); }
function cloud(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#ffffff';
  [[0, 0, 40], [38, -14, 34], [70, 2, 30], [-34, 6, 28], [30, 12, 34]].forEach(([cx, cy, r]) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); });
  ctx.fillStyle = 'rgba(160,190,230,.35)'; ctx.beginPath(); ctx.ellipse(18, 30, 70, 10, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function tree(ctx, x, y, s, seed = 1, col = '#5cb85c', t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-8, -80, -14, -150); ctx.lineTo(14, -150); ctx.quadraticCurveTo(8, -80, 18, 0); ctx.closePath(); fs(ctx, '#8b5a3c');
  ctx.beginPath(); ctx.moveTo(0, -110); ctx.quadraticCurveTo(30, -130, 52, -150); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = '#8b5a3c'; ctx.lineWidth = 8; ctx.stroke();
  const sway = Math.sin(t * 0.9 + seed) * 3;
  const blobs = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; blobs.push([Math.cos(a) * 70 + sway, -200 + Math.sin(a) * 55, 48 + hash(seed + i) * 18]); }
  blobs.push([sway, -210, 70]);
  ctx.strokeStyle = INK; ctx.lineWidth = 6; blobs.forEach(b => { ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, TAU); ctx.stroke(); });
  ctx.fillStyle = col; blobs.forEach(b => { ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, TAU); ctx.fill(); });
  ctx.fillStyle = mixCol(col, '#ffffff', 0.25); blobs.slice(0, 5).forEach(b => { ctx.beginPath(); ctx.arc(b[0] - 12, b[1] - 14, b[2] * 0.35, 0, TAU); ctx.fill(); });
  ctx.fillStyle = mixCol(col, '#000000', 0.18); for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-50 + hash(seed * 3 + i) * 100 + sway, -230 + hash(seed * 7 + i) * 80, 6, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function bush(ctx, x, y, s, col = '#4caf50', flowers = false, seed = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = [[-40, -20, 30], [0, -34, 38], [40, -20, 30], [-18, -12, 26], [22, -10, 26]];
  ctx.strokeStyle = INK; ctx.lineWidth = 5; b.forEach(c => { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, TAU); ctx.stroke(); });
  ctx.fillStyle = col; b.forEach(c => { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, TAU); ctx.fill(); });
  if (flowers) for (let i = 0; i < 6; i++) circ(ctx, -45 + hash(seed + i) * 90, -50 + hash(seed * 2 + i) * 40, 5, ['#ff5d8f', '#ffd23f', '#ffffff'][i % 3], INK, 1.5);
  ctx.restore();
}
function flower(ctx, x, y, col, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + x) * 0.08); ctx.scale(s, s);
  ctx.strokeStyle = '#2f8f3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.stroke();
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circ(ctx, Math.cos(a) * 6, -22 + Math.sin(a) * 6, 5, col, INK, 1.5); }
  circ(ctx, 0, -22, 4, '#ffd23f', INK, 1.5); ctx.restore();
}
function grassTuft(ctx, x, y, s = 1, col = '#3e9b3a') {
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8 * s, y); ctx.quadraticCurveTo(x - 9 * s, y - 10 * s, x - 14 * s, y - 16 * s); ctx.moveTo(x, y); ctx.lineTo(x + 1 * s, y - 20 * s); ctx.moveTo(x + 8 * s, y); ctx.quadraticCurveTo(x + 9 * s, y - 10 * s, x + 15 * s, y - 14 * s); ctx.stroke();
}
function bird(ctx, x, y, s, t) {
  const f = Math.sin(t * 12) * 0.6;
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 14 * s, y - 8 * s * f); ctx.quadraticCurveTo(x - 6 * s, y - 6 * s, x, y); ctx.quadraticCurveTo(x + 6 * s, y - 6 * s, x + 14 * s, y - 8 * s * f); ctx.stroke();
}
function butterfly(ctx, x, y, s, t, col) {
  const f = Math.abs(Math.sin(t * 14));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(ctx, -8 * f - 2, -4, 9 * f + 1, 8, col, INK, 2); ell(ctx, 8 * f + 2, -4, 9 * f + 1, 8, col, INK, 2);
  ell(ctx, 0, 0, 2.5, 9, INK, null); ctx.restore();
}
function sapling(ctx, x, y, s = 1, t = 0, shake = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(t * 1.5) * 0.03 + Math.sin(t * 30) * shake * 0.08;
  ctx.strokeStyle = '#c9a26b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-12, -120); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-13, -60); ctx.lineTo(0, -62); ctx.stroke();
  ell(ctx, 0, 0, 26, 7, '#7b4b2a', null);
  ctx.rotate(sw);
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -80, 0, -170); ctx.stroke();
  ctx.strokeStyle = '#8b5a3c'; ctx.lineWidth = 5; ctx.stroke();
  const leaves = [[0, -170, 0], [-22, -150, -0.8], [22, -140, 0.8], [-20, -115, -0.9], [24, -100, 0.9], [-16, -78, -0.8], [18, -60, 0.7]];
  leaves.forEach(([lx, ly, r], i) => {
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(lx * 0.2, ly + 6); ctx.lineTo(lx, ly); ctx.stroke();
    ell(ctx, lx, ly, 14, 7, i % 2 ? '#6cc24a' : '#4caf50', INK, 2.5, r);
  });
  ctx.restore();
}
function bench(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const lx of [-90, 80]) { rr(ctx, lx, -50, 12, 50, 3); fs(ctx, '#4a4e69'); }
  rr(ctx, -110, -60, 220, 16, 5); fs(ctx, '#c98a4b');
  rr(ctx, -110, -112, 220, 16, 5); fs(ctx, '#c98a4b'); rr(ctx, -110, -90, 220, 16, 5); fs(ctx, '#d69b5d');
  ctx.restore();
}

// ---------- PARK ----------
function drawPark(ctx, t, cam, o = {}) {
  const sun = o.sunset || 0;
  const top = mixCol('#5bbcf5', '#ff7e5f', sun), bot = mixCol('#d4f1ff', '#ffd7a0', sun);
  skyGrad(ctx, top, bot);
  // güneş
  const sp = o.sunPos ?? 0.25;
  const sx = 200 + sp * 900, sy = 120 + Math.pow((sp - 0.4) * 2, 2) * 120 + sun * 200;
  ctx.save(); const gl = ctx.createRadialGradient(sx, sy, 10, sx, sy, 160); gl.addColorStop(0, sun > 0.5 ? '#fff3c4' : '#fffbe0'); gl.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = gl; ctx.fillRect(sx - 170, sy - 170, 340, 340); ctx.restore();
  circ(ctx, sx, sy, 48, mixCol('#ffd23f', '#ff9f1c', sun), mixCol('#f4a300', '#e05a00', sun), 4);
  // bulutlar
  layer(ctx, cam, 0.12, () => { for (let i = 0; i < 6; i++) cloud(ctx, ((i * 420 + t * (12 + i * 3)) % 2600) - 500, 80 + (i % 3) * 55, 0.7 + (i % 2) * 0.35, sun > 0 ? 0.85 : 1); });
  // uzak tepeler
  layer(ctx, cam, 0.25, () => {
    ctx.fillStyle = mixCol('#8fcf8a', '#c98a7a', sun * 0.6);
    ctx.beginPath(); ctx.moveTo(-800, 520); for (let x = -800; x <= 2800; x += 100) ctx.lineTo(x, 400 - Math.sin(x * 0.004) * 60 - Math.sin(x * 0.011) * 25); ctx.lineTo(2800, 720); ctx.lineTo(-800, 720); ctx.fill();
    ctx.fillStyle = mixCol('#6fbf6a', '#b0705e', sun * 0.6);
    ctx.beginPath(); ctx.moveTo(-800, 540); for (let x = -800; x <= 2800; x += 80) ctx.lineTo(x, 450 - Math.sin(x * 0.006 + 1) * 40); ctx.lineTo(2800, 720); ctx.lineTo(-800, 720); ctx.fill();
    // uzak evler
    for (let i = 0; i < 6; i++) { const hx = -300 + i * 520, hy = 455 - Math.sin(hx * 0.006 + 1) * 40; rr(ctx, hx, hy - 50, 60, 50, 3); fs(ctx, ['#f4a261', '#e9c46a', '#90be6d'][i % 3], INK, 2); ctx.beginPath(); ctx.moveTo(hx - 8, hy - 50); ctx.lineTo(hx + 30, hy - 78); ctx.lineTo(hx + 68, hy - 50); ctx.closePath(); fs(ctx, '#c1440e', INK, 2); }
  });
  // kuşlar
  layer(ctx, cam, 0.3, () => { for (let i = 0; i < 4; i++) { const bx = ((t * 60 + i * 140) % 2400) - 300, by = 150 + Math.sin(t + i) * 20 + i * 18; bird(ctx, bx, by, 0.8 + (i % 2) * 0.3, t + i); } });
  // ağaç sırası
  layer(ctx, cam, 0.55, () => { for (let i = 0; i < 12; i++) tree(ctx, -400 + i * 280, 520, 0.6 + hash(i) * 0.2, i, mixCol(['#4caf50', '#66bb6a', '#43a047'][i % 3], '#8a6d3b', sun * 0.4), t); });
  // zemin
  layer(ctx, cam, 1, () => {
    const g = ctx.createLinearGradient(0, 500, 0, 760); g.addColorStop(0, mixCol('#8bd65c', '#c2b45a', sun * 0.5)); g.addColorStop(1, mixCol('#4fae46', '#7d8a3a', sun * 0.5));
    ctx.fillStyle = g; ctx.fillRect(-1200, 500, 4800, 600);
    ctx.fillStyle = mixCol('#ecd9a8', '#e8b98a', sun * 0.5);
    ctx.beginPath(); ctx.moveTo(-1200, 610); ctx.bezierCurveTo(200, 560, 900, 700, 2600, 590); ctx.lineTo(2600, 640); ctx.bezierCurveTo(900, 760, 200, 620, -1200, 680); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 26; i++) bush(ctx, -900 + i * 160 + hash(i) * 40, 520, 0.7 + hash(i * 3) * 0.3, i % 3 ? '#43a047' : '#388e3c', i % 4 === 0, i);
    for (let i = 0; i < 110; i++) grassTuft(ctx, -1100 + hash(i * 1.3) * 3600, 540 + hash(i * 2.1) * 200, 0.8 + hash(i) * 0.6, i % 2 ? '#3e9b3a' : '#2f7d2c');
    for (let i = 0; i < 45; i++) flower(ctx, -1000 + hash(i * 5.7) * 3400, 560 + hash(i * 9.1) * 160, ['#ff5d8f', '#ffd23f', '#ffffff', '#b388ff'][i % 4], 0.8, t);
    if (o.bigTrees !== false) { tree(ctx, -120, 600, 1.25, 7, '#4caf50', t); tree(ctx, 2250, 610, 1.3, 9, '#43a047', t); }
    if (o.bench !== false) bench(ctx, 1950, 620, 1);
    if (o.sapling !== false) sapling(ctx, o.saplingX ?? 1520, 640, 1, t, o.saplingShake || 0);
    if (o.picnic) {
      ctx.save(); ctx.translate(330, 670); ctx.beginPath(); ctx.moveTo(-170, -30); ctx.lineTo(170, -30); ctx.lineTo(200, 40); ctx.lineTo(-200, 40); ctx.closePath(); fs(ctx, '#e63946');
      ctx.clip(); ctx.fillStyle = '#ffffff'; for (let i = -6; i < 6; i++) { ctx.fillRect(i * 40, -40, 20, 90); } for (let j = 0; j < 4; j++) { ctx.globalAlpha = 0.5; ctx.fillRect(-220, -30 + j * 20, 440, 10); } ctx.restore();
      drawPlate(ctx, 250, 660, 'sandwich', 1, t); drawPlate(ctx, 380, 672, 'borek', 1, t); drawPlate(ctx, 470, 650, 'fruit', 0.9, t);
      ctx.save(); ctx.translate(180, 640); rr(ctx, -40, -30, 80, 46, 8); fs(ctx, '#c98a4b'); ctx.beginPath(); ctx.arc(0, -30, 30, Math.PI, TAU); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = '#a0662e'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    }
    for (let i = 0; i < 3; i++) butterfly(ctx, 600 + i * 500 + Math.sin(t * 0.7 + i) * 120, 470 + Math.sin(t * 1.3 + i * 2) * 50, 0.9, t + i, ['#ff9ecf', '#ffd23f', '#a0e7ff'][i]);
  });
}
function parkTint(ctx, sun) { if (sun > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(255,${Math.round(200 - sun * 40)},${Math.round(170 - sun * 60)},${0.35 * sun})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }

// ---------- OTURMA ODASI ----------
function windowBox(ctx, x, y, w, h, t, night, curtainCol = '#d65a5a') {
  rr(ctx, x - 14, y - 14, w + 28, h + 28, 8); fs(ctx, '#fff7e6');
  ctx.save(); rr(ctx, x, y, w, h, 4); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (night) { g.addColorStop(0, '#16224d'); g.addColorStop(1, '#3d4f91'); } else { g.addColorStop(0, '#7cc8ff'); g.addColorStop(1, '#d4f1ff'); }
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (night) {
    circ(ctx, x + w * 0.72, y + h * 0.28, 26, '#fff6c9', '#e8d98a', 2); circ(ctx, x + w * 0.72 + 10, y + h * 0.28 - 6, 22, '#16224d', null);
    for (let i = 0; i < 14; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 1.7)); ctx.fillStyle = `rgba(255,255,220,${a})`; ctx.beginPath(); ctx.arc(x + hash(i) * w, y + hash(i + 9) * h * 0.7, 1.5 + hash(i + 3) * 1.5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#1c2a55'; for (let i = 0; i < 4; i++) { ctx.fillRect(x + i * w / 4, y + h * 0.7 - hash(i) * 40, w / 4 - 6, h); }
    ctx.fillStyle = '#ffd86b'; for (let i = 0; i < 8; i++) ctx.fillRect(x + 8 + (i % 4) * w / 4, y + h * 0.78 + Math.floor(i / 4) * 22, 10, 10);
  } else {
    circ(ctx, x + w * 0.75, y + h * 0.25, 28, '#ffd23f', '#f4a300', 3); cloud(ctx, x + w * 0.3 + Math.sin(t * 0.2) * 20, y + h * 0.35, 0.45);
    tree(ctx, x + w * 0.15, y + h + 140, 0.7, 3, '#5cb85c', t);
  }
  ctx.restore();
  ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45); ctx.stroke();
  rr(ctx, x, y, w, h, 4); fs(ctx, null, INK, 3);
  rr(ctx, x - 24, y + h + 8, w + 48, 16, 4); fs(ctx, '#f1e3c6');
  // perdeler
  const sw = Math.sin(t * 0.8) * 6;
  for (const side of [-1, 1]) {
    const cx = side < 0 ? x - 30 : x + w + 30;
    ctx.beginPath(); ctx.moveTo(cx - 34, y - 30); ctx.lineTo(cx + 34, y - 30);
    ctx.quadraticCurveTo(cx + 30 - side * 20, y + h * 0.5, cx + 38 + sw * side, y + h + 40);
    for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(cx + 28 - i * 18 + sw, y + h + 52, cx + 20 - i * 18 + sw, y + h + 40);
    ctx.quadraticCurveTo(cx - 34 - side * 10, y + h * 0.5, cx - 34, y - 30); fs(ctx, curtainCol);
    ctx.strokeStyle = mixCol(curtainCol, '#000000', 0.2); ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 16, y - 26); ctx.quadraticCurveTo(cx + i * 14, y + h * 0.5, cx + i * 18 + sw, y + h + 36); ctx.stroke(); }
  }
  rr(ctx, x - 80, y - 40, w + 160, 12, 6); fs(ctx, '#8b5a3c');
}
function armchair(ctx, x, y, col = '#f0a830') {
  ctx.save(); ctx.translate(x, y);
  for (const lx of [-90, 80]) { rr(ctx, lx, 70, 12, 30, 3); fs(ctx, '#6b3f26'); }
  rr(ctx, -95, -150, 190, 190, 50); fs(ctx, col);
  ctx.strokeStyle = mixCol(col, '#000000', 0.2); ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 45, -130); ctx.lineTo(i * 45, 0); ctx.stroke(); }
  rr(ctx, -110, -10, 220, 80, 24); fs(ctx, mixCol(col, '#ffffff', 0.1));
  rr(ctx, -125, -60, 50, 120, 22); fs(ctx, mixCol(col, '#000000', 0.06));
  rr(ctx, 75, -60, 50, 120, 22); fs(ctx, mixCol(col, '#000000', 0.06));
  ctx.restore();
}
function plantPot(ctx, x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(t * 1.2 + i) * 0.03; ctx.save(); ctx.rotate(a + Math.PI / 2); ell(ctx, 0, -48, 12, 40, i % 2 ? '#4caf50' : '#66bb6a', INK, 2.5); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-34, -8); ctx.lineTo(34, -8); ctx.lineTo(26, 46); ctx.lineTo(-26, 46); ctx.closePath(); fs(ctx, '#b5445a');
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 8); ctx.lineTo(30, 8); ctx.stroke();
  ctx.restore();
}
function drawLiving(ctx, t, cam, o = {}) {
  const night = o.night !== false;
  layer(ctx, cam, 1, () => {
    const g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, night ? '#f3d9a6' : '#fbeccb'); g.addColorStop(1, night ? '#e9c487' : '#f5ddb0');
    ctx.fillStyle = g; ctx.fillRect(-600, -400, 3000, 960);
    ctx.fillStyle = 'rgba(205,140,80,.12)'; for (let x = -560; x < 2400; x += 60) for (let y = -360; y < 460; y += 60) { ctx.beginPath(); ctx.moveTo(x + 30, y + ((x / 60) % 2 ? 30 : 0)); ctx.lineTo(x + 38, y + 10 + ((x / 60) % 2 ? 30 : 0)); ctx.lineTo(x + 30, y + 20 + ((x / 60) % 2 ? 30 : 0)); ctx.lineTo(x + 22, y + 10 + ((x / 60) % 2 ? 30 : 0)); ctx.fill(); }
    ctx.fillStyle = '#e2ab6d'; ctx.fillRect(-600, 450, 3000, 110);
    ctx.fillStyle = '#c98f52'; ctx.fillRect(-600, 446, 3000, 10);
    ctx.strokeStyle = '#c98f52'; ctx.lineWidth = 3; for (let x = -560; x < 2400; x += 180) { rr(ctx, x, 470, 150, 70, 6); ctx.stroke(); }
    // zemin
    ctx.fillStyle = '#b5743f'; ctx.fillRect(-600, 560, 3000, 400);
    ctx.strokeStyle = '#8f5a2e'; ctx.lineWidth = 2; for (let y = 585; y < 900; y += 28) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(2400, y); ctx.stroke(); for (let x = -600 + ((y / 28) % 2) * 90; x < 2400; x += 180) { ctx.beginPath(); ctx.moveTo(x, y - 28); ctx.lineTo(x, y); ctx.stroke(); } }
    ctx.fillStyle = '#7a4a24'; ctx.fillRect(-600, 556, 3000, 10);
    // kapı
    const dO = o.doorOpen || 0;
    rr(ctx, 30, 180, 190, 380, 6); fs(ctx, '#5a3a22');
    ctx.fillStyle = '#2a1a10'; ctx.fillRect(42, 192, 166, 368);
    ctx.save(); const dw = 166 * (1 - dO * 0.75); rr(ctx, 42, 192, dw, 368, 4); fs(ctx, '#a86b3c');
    if (dw > 60) { ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = 3; rr(ctx, 42 + dw * 0.15, 220, dw * 0.7, 130, 4); ctx.stroke(); rr(ctx, 42 + dw * 0.15, 380, dw * 0.7, 150, 4); ctx.stroke(); circ(ctx, 42 + dw * 0.85, 380, 8, '#ffd23f', INK, 2); }
    ctx.restore();
    windowBox(ctx, 320, 120, 250, 250, t, night);
    // tablo
    ctx.save(); ctx.translate(740, 200); rr(ctx, -80, -60, 160, 120, 6); fs(ctx, '#c98a4b', INK, 4); rr(ctx, -66, -46, 132, 92, 3); fs(ctx, '#bfe6ff', INK, 2);
    ctx.beginPath(); ctx.rect(-66, -46, 132, 92); ctx.save(); ctx.clip(); circ(ctx, 30, -20, 14, '#ffd23f', null); ctx.fillStyle = '#6cc24a'; ctx.beginPath(); ctx.ellipse(-20, 50, 80, 40, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#4caf50'; ctx.beginPath(); ctx.ellipse(50, 56, 70, 36, 0, 0, TAU); ctx.fill(); ctx.restore(); ctx.restore();
    // lamba
    if (night) { const lg = ctx.createRadialGradient(640, 250, 20, 640, 250, 420); lg.addColorStop(0, 'rgba(255,230,150,.45)'); lg.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = lg; ctx.fillRect(200, -170, 880, 840); }
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(640, 280); ctx.lineTo(640, 548); ctx.stroke(); ctx.strokeStyle = '#7a7f8c'; ctx.lineWidth = 4; ctx.stroke();
    ell(ctx, 640, 552, 34, 9, '#4a4e69');
    ctx.beginPath(); ctx.moveTo(600, 280); ctx.lineTo(680, 280); ctx.lineTo(662, 214); ctx.lineTo(618, 214); ctx.closePath(); fs(ctx, night ? '#fff0b3' : '#ffe39a');
    // priz ve kablo
    rr(ctx, 790, 490, 30, 36, 5); fs(ctx, '#ffffff', INK, 2); circ(ctx, 800, 508, 2.5, INK, null); circ(ctx, 810, 508, 2.5, INK, null);
    // halı
    ctx.save(); ctx.translate(930, 650); ell(ctx, 0, 0, 340, 64, '#b5445a'); ell(ctx, 0, 0, 300, 50, null, '#f4a261', 4); ell(ctx, 0, 0, 240, 36, null, '#ffd23f', 3);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; circ(ctx, Math.cos(a) * 270, Math.sin(a) * 43, 5, '#ffd23f', null); } ctx.restore();
    armchair(ctx, 930, 470);
    // yan sehpa
    ctx.save(); ctx.translate(1110, 470); ell(ctx, 0, 0, 56, 14, '#6b3f26'); for (const lx of [-34, 26]) { rr(ctx, lx, 4, 8, 86, 3); fs(ctx, '#6b3f26'); } plantPot(ctx, 0, -44, 0.8, t); ctx.restore();
    // saat
    drawClock(ctx, 1210, 160, 46, o.clockH ?? 8, o.clockM ?? 30);
    // raf
    ctx.save(); ctx.translate(1390, 230); rr(ctx, 0, 0, 280, 14, 3); fs(ctx, '#8b5a3c');
    const bc = ['#e63946', '#457b9d', '#ffd23f', '#2a9d8f', '#9b5de5', '#f4a261'];
    for (let i = 0; i < 9; i++) { rr(ctx, 10 + i * 18, -60 + (i % 3) * 6, 16, 60 - (i % 3) * 6, 2); fs(ctx, bc[i % 6], INK, 2); }
    circ(ctx, 220, -28, 26, '#4fc3f7', INK, 3); ctx.fillStyle = '#6cc24a'; ctx.beginPath(); ctx.ellipse(214, -30, 12, 9, 0.4, 0, TAU); ctx.fill(); rr(ctx, 214, -2, 12, 4, 1); fs(ctx, '#8b5a3c', INK, 1.5);
    ctx.restore();
    // masa + yazıcı
    ctx.save(); ctx.translate(1380, 440); rr(ctx, 0, 0, 320, 20, 4); fs(ctx, '#a86b3c'); for (const lx of [10, 294]) { rr(ctx, lx, 20, 14, 100, 3); fs(ctx, '#7a4a24'); } ctx.restore();
    drawPrinter(ctx, 1580, 404, 0.9, o.print || 0, t);
    ctx.save(); ctx.translate(1430, 420); rr(ctx, -20, -36, 40, 36, 4); fs(ctx, '#3d5a98', INK, 2.5); ctx.restore();
    if (o.slippersOnFloor) { drawSlipper(ctx, o.slipX ?? 905, o.slipY ?? 640, 1, CH.salim.slip, -0.1); drawSlipper(ctx, (o.slipX ?? 905) + 62, (o.slipY ?? 640) + 8, 1, CH.salim.slip, 0.15); }
  });
}

// ---------- ANTRE / KAPI ----------
function drawHall(ctx, t, cam, o = {}) {
  layer(ctx, cam, 1, () => {
    ctx.fillStyle = '#cfe8d8'; ctx.fillRect(-600, -400, 3000, 960);
    ctx.fillStyle = 'rgba(80,140,110,.12)'; for (let x = -600; x < 2400; x += 40) ctx.fillRect(x, -400, 18, 950);
    ctx.fillStyle = '#9fc9b0'; ctx.fillRect(-600, 470, 3000, 90); ctx.fillStyle = '#6f9f85'; ctx.fillRect(-600, 466, 3000, 8);
    // fayans zemin
    for (let y = 560; y < 900; y += 50) for (let x = -600; x < 2400; x += 50) { ctx.fillStyle = ((x + y) / 50) % 2 ? '#e8e0d2' : '#c9bca5'; ctx.fillRect(x, y, 50, 50); }
    // kapı
    const dO = o.doorOpen || 0, dx = 560, dy = 170, dw = 200, dh = 390;
    rr(ctx, dx - 20, dy - 20, dw + 40, dh + 20, 8); fs(ctx, '#8b5a3c');
    const og = ctx.createLinearGradient(0, dy, 0, dy + dh); og.addColorStop(0, '#fff4c9'); og.addColorStop(1, '#f2d08a');
    ctx.fillStyle = og; ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = '#d9b77a'; ctx.fillRect(dx, dy + dh - 60, dw, 60);
    if (o.outside) o.outside(ctx);
    const pw = dw * (1 - dO * 0.82);
    rr(ctx, dx, dy, pw, dh, 4); fs(ctx, '#3f6e9c');
    if (pw > 50) { ctx.strokeStyle = '#2b4f74'; ctx.lineWidth = 4; rr(ctx, dx + pw * 0.14, dy + 30, pw * 0.72, 140, 4); ctx.stroke(); rr(ctx, dx + pw * 0.14, dy + 200, pw * 0.72, 160, 4); ctx.stroke(); circ(ctx, dx + pw * 0.85, dy + 210, 9, '#ffd23f', INK, 2); ell(ctx, dx + pw * 0.5, dy + 90, 8 * (pw / dw), 8, '#222', '#999', 2); }
    // paspas
    ell(ctx, dx + dw / 2, 600, 120, 18, '#b5445a');
    // askılık
    ctx.save(); ctx.translate(330, 260); rr(ctx, -80, -10, 160, 18, 4); fs(ctx, '#8b5a3c'); for (let i = 0; i < 3; i++) circ(ctx, -50 + i * 50, 8, 7, '#ffd23f', INK, 2);
    ctx.beginPath(); ctx.moveTo(-60, 10); ctx.lineTo(-90, 40); ctx.lineTo(-84, 220); ctx.lineTo(-20, 220); ctx.lineTo(-30, 40); ctx.closePath(); fs(ctx, '#2e7d32');
    ctx.beginPath(); ctx.moveTo(50, 10); ctx.lineTo(24, 40); ctx.lineTo(30, 170); ctx.lineTo(84, 170); ctx.lineTo(76, 40); ctx.closePath(); fs(ctx, '#c0392b'); ctx.restore();
    // ayakkabılık
    ctx.save(); ctx.translate(250, 470); rr(ctx, 0, 0, 180, 90, 6); fs(ctx, '#a86b3c'); ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(90, 6); ctx.lineTo(90, 84); ctx.stroke(); circ(ctx, 80, 45, 4, '#ffd23f', INK, 1.5); circ(ctx, 100, 45, 4, '#ffd23f', INK, 1.5); ctx.restore();
    // ayna
    ctx.save(); ctx.translate(340, 120); ell(ctx, 0, 0, 50, 60, '#d9f0ff', '#c98a4b', 8); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, -20); ctx.lineTo(0, -40); ctx.stroke(); ctx.restore();
    // büyük saat
    drawClock(ctx, o.clockX ?? 1000, 190, 64, o.clockH ?? 10, o.clockM ?? 0, { rim: '#2a9d8f' });
    // mutfak masası
    if (o.table !== false) {
      ctx.save(); ctx.translate(1150, 470); rr(ctx, -160, 0, 320, 22, 6); fs(ctx, '#f4f1de'); ctx.fillStyle = '#e63946'; for (let i = -150; i < 150; i += 30) ctx.fillRect(i, 2, 15, 18);
      for (const lx of [-140, 126]) { rr(ctx, lx, 22, 14, 70, 3); fs(ctx, '#8b5a3c'); } ctx.restore();
      const eaten = o.eaten || 0;
      if (eaten < 0.9) drawPlate(ctx, 1060, 462, 'sandwich', 0.9, t);
      if (eaten < 0.6) drawPlate(ctx, 1160, 458, 'cookie', 0.9, t);
      if (eaten < 0.3) drawPlate(ctx, 1250, 462, 'fruit', 0.9, t);
      ctx.save(); ctx.translate(1200, 430); rr(ctx, -14, -30, 28, 34, 5); fs(ctx, '#ffffff', INK, 2.5); ctx.fillStyle = '#ffb703'; ctx.fillRect(-11, -18, 22, 18); ctx.restore();
    }
  });
}

// ---------- SOKAK / APARTMAN ----------
function drawStreet(ctx, t, cam, o = {}) {
  skyGrad(ctx, '#6ec6ff', '#e0f6ff');
  circ(ctx, 1080, 110, 46, '#ffd23f', '#f4a300', 4);
  layer(ctx, cam, 0.15, () => { for (let i = 0; i < 4; i++) cloud(ctx, ((i * 400 + t * 15) % 2000) - 300, 90 + (i % 2) * 60, 0.8); });
  layer(ctx, cam, 0.5, () => {
    const cols = ['#f4a261', '#90be6d', '#e9c46a', '#f28482', '#84a59d'];
    for (let i = 0; i < 9; i++) { const hx = -300 + i * 230, hh = 180 + hash(i) * 120; rr(ctx, hx, 520 - hh, 190, hh, 4); fs(ctx, cols[i % 5], INK, 3); ctx.beginPath(); ctx.moveTo(hx - 12, 520 - hh); ctx.lineTo(hx + 95, 520 - hh - 60); ctx.lineTo(hx + 202, 520 - hh); ctx.closePath(); fs(ctx, '#c1440e', INK, 3); for (let w = 0; w < 4; w++) { rr(ctx, hx + 25 + (w % 2) * 90, 520 - hh + 30 + Math.floor(w / 2) * 70, 50, 44, 3); fs(ctx, '#bde0fe', INK, 2); } }
  });
  layer(ctx, cam, 1, () => {
    ctx.fillStyle = '#9aa5b1'; ctx.fillRect(-600, 560, 3000, 60); ctx.fillStyle = '#c3ccd6'; for (let x = -600; x < 2400; x += 70) { ctx.fillRect(x, 562, 66, 56); }
    ctx.fillStyle = '#5c6670'; ctx.fillRect(-600, 620, 3000, 300); ctx.fillStyle = '#fff'; for (let x = -600; x < 2400; x += 120) ctx.fillRect(x, 690, 60, 8);
    // apartman
    rr(ctx, 440, -60, 520, 640, 6); fs(ctx, '#c9b6e4', INK, 4);
    ctx.beginPath(); ctx.moveTo(420, -60); ctx.lineTo(700, -160); ctx.lineTo(980, -60); ctx.closePath(); fs(ctx, '#b5445a', INK, 4);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { if (r === 1 && c === 1) continue; const wx = 480 + c * 160, wy = 0 + r * 180; rr(ctx, wx, wy, 120, 120, 4); fs(ctx, '#bde0fe', INK, 3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(wx + 60, wy + 4); ctx.lineTo(wx + 60, wy + 116); ctx.stroke(); rr(ctx, wx - 8, wy + 118, 136, 12, 3); fs(ctx, '#f1e3c6', INK, 2); }
    // Salim'in penceresi (açık)
    const wx = 640, wy = 180;
    rr(ctx, wx, wy, 120, 120, 4); fs(ctx, '#ffe8a3', INK, 3);
    if (o.inWindow) { ctx.save(); rr(ctx, wx, wy, 120, 120, 4); ctx.clip(); o.inWindow(ctx); ctx.restore(); }
    rr(ctx, wx - 26, wy, 26, 120, 3); fs(ctx, '#bde0fe', INK, 3); rr(ctx, wx + 120, wy, 26, 120, 3); fs(ctx, '#bde0fe', INK, 3);
    rr(ctx, wx - 8, wy + 118, 136, 14, 3); fs(ctx, '#f1e3c6', INK, 2);
    // giriş kapısı
    rr(ctx, 650, 420, 100, 140, 6); fs(ctx, '#3f6e9c', INK, 4); circ(ctx, 735, 495, 6, '#ffd23f', INK, 2);
    tree(ctx, 250, 580, 1.2, 4, '#5cb85c', t); tree(ctx, 1180, 590, 1.1, 8, '#66bb6a', t);
    bush(ctx, 470, 580, 0.8, '#43a047', true, 3); bush(ctx, 930, 580, 0.8, '#43a047', true, 5);
  });
}

// ---------- GÖRÜNTÜLÜ GÖRÜŞME EKRANI ----------
function drawCallGrid(ctx, t, S, tiles, o = {}) {
  const k = o.scale ?? 1;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2);
  rr(ctx, 40, 22, 1200, 676, 46); fs(ctx, '#23263a', INK, 5);
  circ(ctx, 1218, 360, 7, '#444', null);
  rr(ctx, 74, 52, 1132, 616, 18); fs(ctx, '#151726', null);
  const cols = 3, rows = 2, gw = 1132 / cols, gh = 616 / rows;
  tiles.forEach((tile, i) => {
    const c = i % cols, r = Math.floor(i / cols); const x = 74 + c * gw + 6, y = 52 + r * gh + 6, w = gw - 12, h = gh - 12;
    const talking = S.talk(tile.id, t) > 0;
    ctx.save(); rr(ctx, x, y, w, h, 14); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, tile.bg[0]); g.addColorStop(1, tile.bg[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    if (tile.deco) tile.deco(ctx, x, y, w, h, t);
    drawPerson(ctx, tile.id, Object.assign({ x: x + w / 2, y: y + h + 62, s: 1.3, t, noShadow: true, look: 0.1, mouth: S.talk(tile.id, t), expr: S.exOf(tile.id, t, tile.expr || 'happy'), headset: tile.headset }, tile.o ? tile.o(t) : {}));
    ctx.restore();
    rr(ctx, x, y, w, h, 14); fs(ctx, null, talking ? '#5ccf6a' : '#3a3d55', talking ? 7 : 3);
    ctx.font = `900 22px ${FONT}`; const nw = ctx.measureText(CH[tile.id].name).width + 44;
    rr(ctx, x + 10, y + h - 42, nw, 32, 12); fs(ctx, 'rgba(0,0,0,.55)', null);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(CH[tile.id].name, x + 38, y + h - 26);
    circ(ctx, x + 24, y + h - 26, 7, talking ? '#5ccf6a' : '#999', null);
  });
  ctx.restore();
}
