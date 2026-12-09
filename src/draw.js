// ===================== ÇİZİM ÇEKİRDEĞİ =====================
const W = 1280, H = 720, TAU = Math.PI * 2, INK = '#2b2233';
const FONT = '"Trebuchet MS","Nunito","Segoe UI",Arial,sans-serif';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t = clamp(t), t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const backOut = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const prog = (t, a, d) => clamp((t - a) / d);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hstr = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
function mixCol(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp(pa >> 16, pb >> 16, t)), g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t)), bl = Math.round(lerp(pa & 255, pb & 255, t));
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function fs(ctx, fill, stroke = INK, lw = 3) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function circ(ctx, x, y, r, fill, stroke = INK, lw = 3) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); fs(ctx, fill, stroke, lw); }
function ell(ctx, x, y, rx, ry, fill, stroke = INK, lw = 3, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); fs(ctx, fill, stroke, lw); }
function wrapText(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function outlineText(ctx, txt, x, y, { size = 40, fill = '#fff', stroke = INK, lw = 8, align = 'center', font = FONT, weight = 900 } = {}) {
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}

// ---------------- KARAKTERLER (özgün tasarımlar) ----------------
const CH = {
  narr:    { name: 'Bilge Baykuş', col: '#ffd23f', pitch: 1.0, rate: 0.98, voice: 'f' },
  kids:    { name: 'Çocuklar', col: '#ffb4d0', pitch: 1.6, rate: 1.05, voice: 'f' },
  salim:   { name: 'Salim', col: '#7fd3ff', skin: '#f3c49d', hair: '#7a4a24', hs: 'curly', shirt: '#3fa7d6', stripe: '#e3f4ff', pants: '#2f4f8a', shoes: '#e94f37', slip: '#3567d6', pitch: 1.35, rate: 1.03, voice: 'm' },
  mustafa: { name: 'Mustafa', col: '#ffb15c', skin: '#f6cfaa', hair: '#e8772e', hs: 'spiky', glasses: true, shirt: '#f2b632', stripe: '#e0662a', pants: '#6a3d9a', shoes: '#2d9c5a', pitch: 1.5, rate: 0.96, voice: 'm', size: 1.03, belly: true },
  sinem:   { name: 'Sinem', col: '#ff9ecf', skin: '#e9b48c', hair: '#d9541e', hs: 'long', shirt: '#9b5de5', stripe: '#c9a7ff', pants: '#2f2f45', skirt: '#3a3a5c', shoes: '#ff5c8a', pitch: 1.65, rate: 1.03, voice: 'f', headphones: '#40c9a2' },
  kazim:   { name: 'Kâzım', col: '#ffe066', skin: '#d9a27a', hair: '#2a1d16', hs: 'short', shirt: '#f6d84a', pants: '#384b5f', shoes: '#ffffff', pitch: 1.2, rate: 1.05, voice: 'm' },
  hikmet:  { name: 'Hikmet', col: '#a5d8ff', skin: '#f2c6a0', hair: '#c86b2a', hs: 'messy', glasses: true, shirt: '#3d5a98', stripe: '#8fb3ff', pants: '#c0392b', shoes: '#333', pitch: 1.3, rate: 1.04, voice: 'm' },
  serhat:  { name: 'Serhat', col: '#ff8a80', skin: '#c98d66', hair: '#1b1b1b', hs: 'buzz', shirt: '#c0392b', pants: '#2c3e50', shoes: '#f1c40f', pitch: 1.05, rate: 1.0, voice: 'm' },
  nazim:   { name: 'Nazım', col: '#7ee0c3', skin: '#e8b892', hair: '#4a2f1d', hs: 'side', shirt: '#16a085', pants: '#34495e', shoes: '#e67e22', pitch: 1.22, rate: 1.05, voice: 'm' },
  turgut:  { name: 'Turgut', col: '#ff9f68', skin: '#c58b62', hair: '#222', hs: 'wavy', shirt: '#e85d3a', smiley: true, pants: '#2d2d3a', shoes: '#4fa3ff', pitch: 1.08, rate: 1.0, voice: 'm' },
  arzu:    { name: 'Arzu', col: '#ffc6e0', skin: '#f1c19b', hair: '#a0522d', hs: 'pony', shirt: '#ff8fab', pants: '#5a4b8a', skirt: '#5a4b8a', shoes: '#fff', pitch: 1.6, rate: 1.04, voice: 'f' },
  gonca:   { name: 'Gonca', col: '#ffe9a8', skin: '#e2a982', hair: '#5b3a29', hs: 'braids', shirt: '#ffd166', stripe: '#f4a261', pants: '#457b9d', skirt: '#457b9d', shoes: '#e63946', pitch: 1.7, rate: 1.03, voice: 'f' },
  hasan:   { name: 'Hasan', col: '#cfd8dc', skin: '#efc29c', hair: '#3a2a1a', hs: 'short', shirt: '#6c8ea0', pants: '#2b2b2b', shoes: '#9b59b6', pitch: 1.15, rate: 1.04, voice: 'm' },
  mustafa2:{ name: 'Diğer Mustafa', col: '#9be7c4', skin: '#d39a72', hair: '#222', hs: 'cap', cap: '#1e88e5', shirt: '#43aa8b', pants: '#3d405b', shoes: '#f4a261', pitch: 1.25, rate: 1.0, voice: 'm' },
  anne:    { name: 'Anne', col: '#ffb4a2', adult: true, skin: '#e9b48c', hair: '#6b3f26', hs: 'mom', shirt: '#f7d774', stripe: '#e76f51', cardigan: '#e07a3f', pants: '#5c4a72', skirt: '#5c4a72', shoes: '#7a2e2e', pitch: 1.12, rate: 1.0, voice: 'f' },
  baba:    { name: 'Baba', col: '#b8c0ff', adult: true, skin: '#d9a27a', hair: '#2b2018', hs: 'dad', shirt: '#eaf2ff', tie: '#2c4a8a', pants: '#2b2f3a', shoes: '#3b2a20', mustache: true, pitch: 0.72, rate: 0.97, voice: 'm' },
};

const STEPS = {};
function stepSound(id, ph, o) {
  if (o.silent) return;
  const k = Math.floor(ph / Math.PI), prev = STEPS[id + (o.key || '')];
  STEPS[id + (o.key || '')] = k;
  if (prev != null && k === prev + 1 && typeof Player !== 'undefined' && Player.playing && !Player.quiz) Snd.step(Player.surface);
}
const isBlink = (T, id) => ((T + hstr(id) * 0.37) % 3.9) < 0.14;

function limb(ctx, x, y, a1, l1, a2, l2, w, col) {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1;
  const fx = kx + Math.sin(a2) * l2, fy = ky + Math.cos(a2) * l2;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy);
  ctx.strokeStyle = INK; ctx.lineWidth = w + 6; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  return [fx, fy];
}

function armPose(side, o, T, walking, ph, amp) {
  const p = side < 0 ? o.armL : o.armR;
  const sw = Math.sin(T * 1.7 + side) * 0.03;
  if (p == null || p === 'idle') {
    if (walking) { const s = Math.sin(ph + (side < 0 ? 0 : Math.PI)) * amp * 0.9; return [s, s + (o.run ? 0.9 : 0.35)]; }
    return [side * (0.13 + sw), side * (0.06 + sw)];
  }
  if (Array.isArray(p)) return o.armAbs ? [p[0], p[1]] : [p[0] * side, p[1] * side];
  switch (p) {
    case 'wave': return [side * 2.6, side * (2.75 + Math.sin(T * 11) * 0.45)];
    case 'up': return [side * (2.55 + Math.sin(T * 9) * 0.08), side * (2.85 + Math.sin(T * 9) * 0.1)];
    case 'hips': return [side * 0.75, -side * 0.9];
    case 'hold': return [-side * 0.22, -side * 1.5];
    case 'holdLow': return [-side * 0.1, -side * 1.05];
    case 'forward': return [1.3 + Math.sin(T * 3 + side) * 0.08, 1.45 + Math.sin(T * 3 + side) * 0.1];
    case 'think': return [-side * 0.35, -side * 2.75];
    case 'eat': return [-side * 0.45, -side * (2.6 + Math.abs(Math.sin(T * 8)) * 0.35)];
    case 'cheek': return [-side * 0.05, -side * 2.85];
    case 'shrug': return [side * 0.8, side * 2.2];
    case 'talk': return [side * (0.35 + Math.sin(T * 4 + side) * 0.12), side * (1.1 + Math.sin(T * 5 + side) * 0.35)];
    case 'point': return [1.45, 1.55];
    case 'calm': return [side * 0.9, side * (1.9 + Math.sin(T * 6) * 0.25)];
    case 'tie': return [side * 2.0 * -1 + (side < 0 ? 0 : 0), side * -2.6];
    case 'raise': return [side * 2.85, side * 3.0];
    case 'run': { const s = Math.sin(ph + (side < 0 ? 0 : Math.PI)) * 1.1; return [s, s + 1.4]; }
  }
  return [side * 0.13, side * 0.06];
}

function drawPerson(ctx, id, o) {
  const P = CH[id]; if (!P) return;
  const A = !!P.adult, T = o.t || 0;
  const s = (o.s || 1) * (P.size || 1);
  const legL = A ? 98 : 54, torso = A ? 96 : 62, headR = A ? 35 : 40, shW = A ? 27 : 21, hipW = A ? 15 : 12;
  const armU = A ? 46 : 31, armLo = A ? 44 : 29, lw = A ? 14 : 13;
  ctx.save(); ctx.translate(o.x, o.y);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(0, o.sit ? (o.shadowY || 0) : 0, 38 * s * Math.abs(o.sx ?? 1) + 4, 9 * s, 0, 0, TAU); ctx.fill(); }
  ctx.scale(s * (o.face || 1) * (o.sx ?? 1), s);
  if (o.rot) ctx.rotate(o.rot);
  let bob = 0, lean = o.lean || 0; const ph = o.walk, walking = ph != null; const amp = o.run ? 0.95 : 0.45;
  if (walking) { bob = -Math.abs(Math.sin(ph)) * (o.run ? 10 : 4); lean += o.run ? 0.16 : 0.03; stepSound(id, ph, o); }
  if (o.jump) bob -= o.jump;
  if (o.bounce) bob -= Math.abs(Math.sin(T * o.bounce * Math.PI)) * 9;
  if (!walking && !o.sit && !o.jump) bob += Math.sin(T * 2 + hstr(id)) * 0.8;
  const hipY = o.sit ? 0 : -legL + bob;

  // ---- bacaklar ----
  const legs = [];
  if (o.sit) legs.push([-4, 1.42, 0.08], [4, 1.52, 0.14]);
  else if (walking) for (const [k, p] of [[-3, ph + Math.PI], [3, ph]]) { const th = Math.sin(p) * amp; legs.push([k, th, th - Math.max(0, Math.cos(p)) * amp * 1.15]); }
  else { const st = o.stance ?? 0.07; legs.push([-hipW * 0.55, -st, -st * 0.5], [hipW * 0.55, st, st * 0.5]); }
  const legCol = P.skirt ? P.skin : P.pants;
  legs.forEach(([hx, a1, a2], i) => {
    const [fx, fy] = limb(ctx, hx, hipY, a1, legL * 0.5, a2, legL * 0.5, lw, i === 0 && walking ? mixCol(legCol, '#000000', 0.15) : legCol);
    if (P.skirt && !A) { ctx.strokeStyle = P.pants; }
    // ayakkabı / terlik
    const slip = o.slippers;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(o.sit ? 0 : (a2 * 0.5));
    if (o.socks) { ell(ctx, 6, -2, 12, 7, '#f4f4f4'); }
    else if (slip) { ell(ctx, 7, 0, 15, 6, P.slip); ctx.beginPath(); ctx.arc(2, -2, 8, Math.PI, 0); fs(ctx, mixCol(P.slip, '#ffffff', 0.25)); }
    else { ell(ctx, 7, -3, 14, 8, P.shoes); ctx.fillStyle = '#fff'; ctx.fillRect(-4, 1, 22, 3); }
    ctx.restore();
  });

  // ---- gövde ----
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean);
  const shY = -torso + 12;
  const arms = [-1, 1].map(side => armPose(side, o, T, walking, ph, amp));
  const drawArm = (side, ang) => {
    const sx = side * (shW - 4);
    const [hx, hy] = limb(ctx, sx, shY, ang[0], armU, ang[1], armLo, lw - 1, P.cardigan || P.shirt);
    circ(ctx, hx, hy, A ? 8 : 7.5, P.skin, INK, 2.5);
    return [hx, hy];
  };
  let hands = [];
  const backArmFirst = walking && !o.armL && !o.armR;
  if (backArmFirst) hands[0] = drawArm(-1, arms[0]);
  // kalça / etek
  rr(ctx, -hipW - 5, -16, (hipW + 5) * 2, 22, 9); fs(ctx, P.pants);
  // gömlek
  ctx.save();
  rr(ctx, -shW, -torso, shW * 2, torso - 2, A ? 14 : 17); fs(ctx, P.shirt);
  ctx.clip();
  if (P.stripe) { ctx.fillStyle = P.stripe; for (let y = -torso + 10; y < 0; y += 13) ctx.fillRect(-shW, y, shW * 2, 5); }
  if (P.cardigan) { ctx.fillStyle = P.cardigan; ctx.fillRect(-shW, -torso, shW * 0.62, torso); ctx.fillRect(shW * 0.38, -torso, shW * 0.62, torso); }
  if (P.smiley) { circ(ctx, 0, -torso * 0.5, 9, '#ffe066', INK, 2); ctx.beginPath(); ctx.arc(0, -torso * 0.5 + 1, 5, 0.2, Math.PI - 0.2); ctx.stroke(); }
  if (P.belly) { ell(ctx, 0, -12, shW * 0.9, 14, 'rgba(255,255,255,.15)', null); }
  ctx.restore();
  rr(ctx, -shW, -torso, shW * 2, torso - 2, A ? 14 : 17); fs(ctx, null);
  if (P.cardigan) { ctx.beginPath(); ctx.moveTo(-shW * 0.38, -torso + 4); ctx.lineTo(-shW * 0.38, -4); ctx.moveTo(shW * 0.38, -torso + 4); ctx.lineTo(shW * 0.38, -4); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  if (P.tie) { ctx.beginPath(); ctx.moveTo(-6, -torso + 2); ctx.lineTo(6, -torso + 2); ctx.lineTo(4, -torso + 10); ctx.lineTo(8, -torso + 52); ctx.lineTo(0, -torso + 62); ctx.lineTo(-8, -torso + 52); ctx.lineTo(-4, -torso + 10); ctx.closePath(); fs(ctx, P.tie, INK, 2.5); }
  if (P.skirt) { ctx.beginPath(); ctx.moveTo(-shW + 2, -10); ctx.lineTo(shW - 2, -10); ctx.lineTo(shW + 8, A ? 40 : 18); ctx.lineTo(-shW - 8, A ? 40 : 18); ctx.closePath(); fs(ctx, P.skirt); }
  // yaka
  ctx.beginPath(); ctx.moveTo(-10, -torso + 1); ctx.quadraticCurveTo(0, -torso + 12, 10, -torso + 1); fs(ctx, null, INK, 2.5);
  if (!backArmFirst) hands[0] = drawArm(-1, arms[0]);
  hands[1] = drawArm(1, arms[1]);
  // eldeki nesne
  if (o.hold) drawHeld(ctx, o.hold, hands, T, o);

  // ---- kafa ----
  ctx.save();
  ctx.translate(0, -torso);
  rr(ctx, -7, -12, 14, 16, 4); fs(ctx, P.skin, INK, 2.5);
  ctx.translate(0, -headR * 0.85);
  if (o.tilt) ctx.rotate(o.tilt);
  drawHead(ctx, id, P, o, headR, T);
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

function drawHeld(ctx, what, hands, T, o) {
  const [l, r] = hands; const mx = (l[0] + r[0]) / 2, my = (l[1] + r[1]) / 2;
  ctx.save();
  if (what === 'tablet') { ctx.translate(mx, my - 6); ctx.rotate(-0.08); rr(ctx, -26, -18, 52, 36, 5); fs(ctx, '#2d3142'); rr(ctx, -22, -14, 44, 28, 3); fs(ctx, o.screenCol || '#7fd3ff', null); ctx.fillStyle = '#ffffff66'; ctx.fillRect(-20, -12, 14, 6); }
  else if (what === 'tabletSide') { ctx.translate(r[0] + 6, r[1] - 4); ctx.rotate(-0.3); rr(ctx, -6, -24, 12, 48, 4); fs(ctx, '#2d3142'); }
  else if (what === 'paper') { ctx.translate(r[0] + 8, r[1] - 10); ctx.rotate(0.15 + Math.sin(T * 3) * 0.05); rr(ctx, -16, -22, 32, 42, 2); fs(ctx, '#ffffff'); ctx.strokeStyle = '#9aa'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-10, -14 + i * 7); ctx.lineTo(10 - (i % 2) * 6, -14 + i * 7); ctx.stroke(); } }
  else if (what === 'sandwich') { ctx.translate(r[0] + 4, r[1] - 6); drawSandwich(ctx, 0, 0, 0.7); }
  else if (what === 'borek') { ctx.translate(r[0] + 4, r[1] - 6); drawBorek(ctx, 0, 0, 0.55); }
  else if (what === 'cloth') { ctx.translate(mx, my); ctx.beginPath(); ctx.moveTo(-30, -4); ctx.quadraticCurveTo(0, 6 + Math.sin(T * 6) * 4, 30, -4); ctx.lineTo(30, 6); ctx.quadraticCurveTo(0, 16, -30, 6); ctx.closePath(); fs(ctx, '#ffffff', INK, 2.5); }
  else if (what === 'mendil') { ctx.translate(r[0] + 4, r[1] - 6); ctx.rotate(Math.sin(T * 12) * 0.4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -12, 26, -4 + Math.sin(T * 14) * 6); ctx.lineTo(20, 14); ctx.quadraticCurveTo(10, 6, 0, 8); ctx.closePath(); fs(ctx, '#e63946', INK, 2.5); }
  ctx.restore();
}

function hairCap(ctx, R, a0, col, fringe = 'bumps', side = 0) {
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.08, Math.PI + a0, TAU - a0);
  const ex = Math.cos(a0) * R * 1.08, ey = -Math.sin(a0) * R * 1.08;
  if (fringe === 'bumps') {
    const n = 5;
    for (let i = n; i >= 0; i--) { const x = lerp(-ex, ex, i / n), y = -R * 0.38 + Math.sin(i * 1.7) * 3; if (i === n) ctx.lineTo(ex * 0.9, ey * 0.2 - R * 0.25); ctx.quadraticCurveTo(x + R * 0.08, y + 9, x, y); }
  } else if (fringe === 'side') {
    ctx.quadraticCurveTo(R * 0.6, -R * 0.15, R * 0.2, -R * 0.42); ctx.quadraticCurveTo(-R * 0.4, -R * 0.2 + side, -R * 0.95, -R * 0.05);
  } else if (fringe === 'flat') {
    ctx.quadraticCurveTo(0, -R * 0.55, -ex, ey);
  }
  ctx.closePath(); fs(ctx, col);
}

function drawHead(ctx, id, P, o, R, T) {
  const hair = P.hair;
  // arka saç
  if (P.hs === 'long' || P.hs === 'mom') {
    const L = P.hs === 'mom' ? 1.05 : 1.0;
    ctx.beginPath(); ctx.moveTo(-R * 1.08, -R * 0.2);
    ctx.bezierCurveTo(-R * 1.35, R * 0.6, -R * 1.25, R * L, -R * 0.7, R * L);
    ctx.quadraticCurveTo(0, R * (L + 0.1), R * 0.7, R * L);
    ctx.bezierCurveTo(R * 1.25, R * L, R * 1.35, R * 0.6, R * 1.08, -R * 0.2);
    ctx.arc(0, -R * 0.1, R * 1.1, 0, Math.PI, true); ctx.closePath(); fs(ctx, hair);
  }
  if (P.hs === 'pony') { ell(ctx, -R * 1.05, -R * 0.15, R * 0.35, R * 0.6, hair, INK, 3, 0.5); circ(ctx, -R * 0.85, -R * 0.45, 6, '#ff5c8a', INK, 2); }
  if (P.hs === 'braids') { for (const sx of [-1, 1]) { for (let i = 0; i < 4; i++) circ(ctx, sx * R * 0.98, R * 0.2 + i * 13, 8 - i * 0.6, hair, INK, 2.5); circ(ctx, sx * R * 0.98, R * 0.2 + 52, 5, '#e63946', INK, 2); } }
  // kulaklar
  circ(ctx, -R * 0.96, 4, R * 0.2, P.skin, INK, 2.5); circ(ctx, R * 0.96, 4, R * 0.2, P.skin, INK, 2.5);
  // yüz
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.98, 0, 0, TAU); fs(ctx, P.skin);
  // ön saç
  switch (P.hs) {
    case 'curly': {
      const pts = []; for (let a = -3.35; a <= 0.25; a += 0.36) pts.push([Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.88 - 2, R * 0.33]);
      pts.push([0, -R * 0.85, R * 0.45], [-R * 0.35, -R * 0.7, R * 0.35], [R * 0.35, -R * 0.72, R * 0.35]);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.stroke(); });
      ctx.fillStyle = hair; pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill(); });
      ctx.fillStyle = mixCol(hair, '#ffffff', 0.18); pts.slice(2, 7).forEach(p => { ctx.beginPath(); ctx.arc(p[0] - 3, p[1] - 3, p[2] * 0.35, 0, TAU); ctx.fill(); });
      break;
    }
    case 'messy': {
      const pts = []; for (let a = -3.2; a <= 0.1; a += 0.45) pts.push([Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.85, R * 0.3]);
      pts.push([0, -R * 0.8, R * 0.42]);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.stroke(); });
      ctx.fillStyle = hair; pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, TAU); ctx.fill(); });
      break;
    }
    case 'spiky': {
      ctx.beginPath(); ctx.moveTo(-R * 1.02, -R * 0.05);
      const N = 9; for (let k = 0; k <= N; k++) { const a = Math.PI + 0.15 + (k / N) * (Math.PI - 0.3); const r = k % 2 ? R * 1.38 : R * 1.0; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.lineTo(R * 1.02, -R * 0.05); ctx.quadraticCurveTo(R * 0.5, -R * 0.5, R * 0.1, -R * 0.38); ctx.lineTo(-R * 0.15, -R * 0.55); ctx.quadraticCurveTo(-R * 0.6, -R * 0.4, -R * 1.02, -R * 0.05); ctx.closePath(); fs(ctx, hair);
      break;
    }
    case 'long': hairCap(ctx, R, 0.05, hair, 'side', 6); break;
    case 'mom': hairCap(ctx, R, 0.0, hair, 'side', 8); break;
    case 'pony': case 'braids': hairCap(ctx, R, 0.3, hair, 'bumps'); break;
    case 'short': hairCap(ctx, R, 0.32, hair, 'bumps'); break;
    case 'buzz': hairCap(ctx, R * 0.97, 0.42, hair, 'flat'); break;
    case 'wavy': hairCap(ctx, R, 0.25, hair, 'bumps'); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * R * 0.32, -R * 0.82, R * 0.2, Math.PI, TAU); fs(ctx, hair, INK, 2.5); } break;
    case 'side': hairCap(ctx, R, 0.28, hair, 'side', -4); break;
    case 'dad': hairCap(ctx, R, 0.4, hair, 'side', -6); break;
    case 'cap':
      hairCap(ctx, R, 0.45, hair, 'flat');
      ctx.beginPath(); ctx.arc(0, -R * 0.2, R * 1.04, Math.PI + 0.12, TAU - 0.12); ctx.closePath(); fs(ctx, P.cap);
      ctx.beginPath(); ctx.moveTo(R * 0.1, -R * 0.3); ctx.quadraticCurveTo(R * 1.1, -R * 0.45, R * 1.45, -R * 0.22); ctx.quadraticCurveTo(R * 0.9, -R * 0.1, R * 0.1, -R * 0.2); ctx.closePath(); fs(ctx, mixCol(P.cap, '#000000', 0.2));
      circ(ctx, 0, -R * 1.2, 5, '#fff', INK, 2);
      break;
  }
  drawFace(ctx, id, P, o, R, T);
  if (o.bandUp) { ctx.save(); ctx.rotate(-0.08); rr(ctx, -R * 1.05, -R * 0.78, R * 2.1, R * 0.32, 7); fs(ctx, '#ffffff', INK, 3); ctx.restore(); }
  // aksesuarlar
  if (P.headphones || o.headset) {
    const hc = P.headphones || '#3a3a4a';
    ctx.beginPath(); ctx.arc(0, -2, R * 1.12, Math.PI + 0.25, TAU - 0.25); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = hc; ctx.lineWidth = 5; ctx.stroke();
    rr(ctx, -R * 1.2, -8, 14, 26, 6); fs(ctx, hc); rr(ctx, R * 1.2 - 14, -8, 14, 26, 6); fs(ctx, hc);
    if (o.headset) { ctx.beginPath(); ctx.moveTo(R * 1.15, 14); ctx.quadraticCurveTo(R * 0.9, R * 0.75, R * 0.35, R * 0.65); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); circ(ctx, R * 0.33, R * 0.65, 4, '#555', INK, 2); }
  }
}

function drawFace(ctx, id, P, o, R, T) {
  const lk = o.look ?? 0.25, lkY = o.lookY || 0;
  const fx = lk * R * 0.18, A = !!P.adult;
  const ex = R * (A ? 0.36 : 0.37), ey = -R * 0.02 + lkY * 3;
  const expr = o.expr || 'happy';
  const blink = o.eyesClosed || (isBlink(T, id) && expr !== 'surprised');
  const m = o.mouth || 0;
  // yanaklar
  ctx.fillStyle = 'rgba(255,110,110,.28)';
  ctx.beginPath(); ctx.ellipse(fx - R * 0.58, R * 0.32, R * 0.16, R * 0.1, 0, 0, TAU); ctx.ellipse(fx + R * 0.58, R * 0.32, R * 0.16, R * 0.1, 0, 0, TAU); ctx.fill();
  // gözler
  if (o.blind) {
    ctx.save(); ctx.rotate(-0.04);
    rr(ctx, -R * 1.08, -R * 0.3, R * 2.16, R * 0.48, 8); fs(ctx, '#ffffff', INK, 3);
    ctx.strokeStyle = '#dde'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-R * 0.9, -R * 0.05); ctx.lineTo(R * 0.9, -R * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-R * 1.05, -R * 0.1); ctx.quadraticCurveTo(-R * 1.5, -R * 0.2 + Math.sin(T * 7) * 4, -R * 1.7, R * 0.15); ctx.lineTo(-R * 1.55, R * 0.25); ctx.quadraticCurveTo(-R * 1.35, 0, -R * 1.05, 0.06 * R); fs(ctx, '#ffffff', INK, 2.5);
    ctx.restore();
  } else if (expr === 'laugh' || (blink && expr !== 'sleep')) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) { ctx.beginPath(); if (expr === 'laugh') ctx.arc(fx + sx * ex, ey + 4, R * 0.15, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(fx + sx * ex, ey, R * 0.14, 0.15, Math.PI - 0.15); ctx.stroke(); }
  } else if (expr === 'sleep') {
    ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(fx + sx * ex, ey, R * 0.13, 0.2, Math.PI - 0.2); ctx.stroke(); }
  } else {
    const big = expr === 'surprised' ? 1.25 : 1;
    for (const sx of [-1, 1]) {
      ell(ctx, fx + sx * ex, ey, R * 0.2 * big, R * 0.25 * big, '#ffffff', INK, 2.5);
      circ(ctx, fx + sx * ex + lk * R * 0.08, ey + 2 + lkY * 3, R * 0.11, INK, null);
      circ(ctx, fx + sx * ex + lk * R * 0.08 + 2, ey - 1 + lkY * 3, R * 0.04, '#fff', null);
    }
  }
  if (P.glasses && !o.blind) { ctx.strokeStyle = INK; ctx.lineWidth = 3; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(fx + sx * ex, ey, R * 0.29, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(fx - ex + R * 0.29, ey); ctx.lineTo(fx + ex - R * 0.29, ey); ctx.stroke(); }
  // kaşlar
  if (!o.blind) {
    ctx.strokeStyle = mixCol(P.hair, INK, 0.4); ctx.lineWidth = 4; ctx.lineCap = 'round';
    const by = ey - R * 0.38;
    const brow = { happy: [0, 0], neutral: [0, 0], laugh: [-3, 0], surprised: [-7, 0], sad: [0, -6], worried: [-2, -7], angry: [3, 7], think: [-4, 3], bored: [2, 0], whisper: [0, 2] }[expr] || [0, 0];
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + sx * (ex + R * 0.16), by + brow[0] + (sx > 0 && expr === 'think' ? -4 : 0)); ctx.lineTo(fx + sx * (ex - R * 0.14), by + brow[0] + brow[1]); ctx.stroke(); }
  }
  // burun
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(fx + lk * 5, R * 0.18, R * 0.08, -0.6, 1.9); ctx.stroke();
  if (P.mustache) { ctx.beginPath(); ctx.moveTo(fx - R * 0.3, R * 0.36); ctx.quadraticCurveTo(fx, R * 0.22, fx + R * 0.3, R * 0.36); ctx.quadraticCurveTo(fx, R * 0.33, fx - R * 0.3, R * 0.36); fs(ctx, P.hair, INK, 2); }
  // ağız
  const my = R * 0.48, mw = R * 0.26;
  ctx.lineWidth = 3; ctx.strokeStyle = INK;
  if (m > 0.06) {
    const h = R * (0.08 + m * 0.3), w = mw * (0.75 + (1 - m) * 0.35);
    ctx.beginPath(); ctx.ellipse(fx, my + h * 0.3, w, h, 0, 0, TAU); fs(ctx, '#7a1f2b', INK, 3);
    ctx.save(); ctx.clip(); ell(ctx, fx, my + h * 1.05, w * 0.7, h * 0.55, '#ff7b8a', null); ctx.fillStyle = '#fff'; ctx.fillRect(fx - w, my + h * 0.3 - h, w * 2, h * 0.35); ctx.restore();
  } else if (expr === 'laugh') {
    ctx.beginPath(); ctx.moveTo(fx - mw * 1.3, my - 3); ctx.quadraticCurveTo(fx, my + R * 0.55, fx + mw * 1.3, my - 3); ctx.closePath(); fs(ctx, '#7a1f2b');
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(fx - mw * 1.3, my - 4, mw * 2.6, 6); ell(ctx, fx, my + R * 0.3, mw * 0.7, R * 0.12, '#ff7b8a', null); ctx.restore();
  } else if (expr === 'sad' || expr === 'worried') {
    ctx.beginPath(); ctx.arc(fx, my + R * 0.16, mw * 0.8, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
  } else if (expr === 'surprised') {
    ell(ctx, fx, my + 2, R * 0.1, R * 0.14, '#7a1f2b');
  } else if (expr === 'angry' || expr === 'bored' || expr === 'neutral' || expr === 'whisper') {
    ctx.beginPath(); ctx.moveTo(fx - mw * 0.7, my + 2); ctx.lineTo(fx + mw * 0.7, my + (expr === 'angry' ? 4 : 2)); ctx.stroke();
  } else if (expr === 'think') {
    ctx.beginPath(); ctx.moveTo(fx - mw * 0.6, my + 4); ctx.quadraticCurveTo(fx, my, fx + mw * 0.7, my - 2); ctx.stroke();
  } else if (expr === 'eat') {
    const c = Math.abs(Math.sin(T * 10)); ell(ctx, fx + 2, my + 2, mw * 0.7, R * (0.05 + c * 0.1), '#7a1f2b');
    ell(ctx, fx - R * 0.5, my - 2, R * 0.16, R * 0.13, P.skin, INK, 2); ell(ctx, fx + R * 0.5, my - 2, R * 0.16, R * 0.13, P.skin, INK, 2);
  } else {
    ctx.beginPath(); ctx.arc(fx, my - R * 0.1, mw, 0.25, Math.PI - 0.25); ctx.stroke();
  }
}

// ---------------- ANLATICI: BİLGE BAYKUŞ ----------------
function drawOwl(ctx, x, y, s, m, T) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const flap = Math.sin(T * 9) * (m > 0.05 ? 0.25 : 0.05);
  ctx.save(); ctx.translate(-38, 10); ctx.rotate(0.3 + flap); ell(ctx, 0, 0, 14, 30, '#7a4a2e'); ctx.restore();
  ctx.save(); ctx.translate(38, 10); ctx.rotate(-0.3 - flap); ell(ctx, 0, 0, 14, 30, '#7a4a2e'); ctx.restore();
  ell(ctx, 0, 8, 42, 48, '#9b6440');
  ell(ctx, 0, 20, 28, 32, '#f6e1b8', null);
  ctx.strokeStyle = '#c9a77a'; ctx.lineWidth = 2; for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) { ctx.beginPath(); ctx.arc(c * 12 + (r % 2) * 6 - 3, 8 + r * 12, 5, 0.3, Math.PI - 0.3); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-34, -28); ctx.lineTo(-26, -56); ctx.lineTo(-12, -36); ctx.closePath(); fs(ctx, '#7a4a2e');
  ctx.beginPath(); ctx.moveTo(34, -28); ctx.lineTo(26, -56); ctx.lineTo(12, -36); ctx.closePath(); fs(ctx, '#7a4a2e');
  ell(ctx, 0, -20, 40, 30, '#9b6440', null);
  const bl = ((T + 1.3) % 4) < 0.14;
  for (const sx of [-1, 1]) {
    circ(ctx, sx * 17, -20, 15, '#fff');
    if (bl) { ctx.beginPath(); ctx.moveTo(sx * 17 - 9, -20); ctx.lineTo(sx * 17 + 9, -20); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
    else { circ(ctx, sx * 17 + 2, -18, 7, INK, null); circ(ctx, sx * 17 + 4, -21, 2.5, '#fff', null); }
    ctx.beginPath(); ctx.arc(sx * 17, -20, 18, 0, TAU); ctx.strokeStyle = '#e0a526'; ctx.lineWidth = 4; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-1, -20); ctx.lineTo(1, -20); ctx.strokeStyle = '#e0a526'; ctx.lineWidth = 4; ctx.stroke();
  const o = m * 9;
  ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.lineTo(0, 6); ctx.closePath(); fs(ctx, '#ff9f1c', INK, 2.5);
  if (o > 1) { ctx.beginPath(); ctx.moveTo(-6, -4 + o * 0.3); ctx.lineTo(6, -4 + o * 0.3); ctx.lineTo(0, 4 + o); ctx.closePath(); fs(ctx, '#e07b00', INK, 2.5); }
  // kep
  ctx.beginPath(); ctx.moveTo(-34, -46); ctx.lineTo(0, -60); ctx.lineTo(34, -46); ctx.lineTo(0, -34); ctx.closePath(); fs(ctx, '#3b2470');
  ctx.beginPath(); ctx.moveTo(22, -50); ctx.quadraticCurveTo(32, -40 + Math.sin(T * 3) * 3, 30, -28); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke(); circ(ctx, 30, -27, 4, '#ffd23f', INK, 1.5);
  ell(ctx, -12, 56, 9, 5, '#ff9f1c', INK, 2); ell(ctx, 12, 56, 9, 5, '#ff9f1c', INK, 2);
  ctx.restore();
}

// ---------------- OBJELER ----------------
function drawBorek(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-34, 10); ctx.quadraticCurveTo(-30, -22, 0, -24); ctx.quadraticCurveTo(30, -22, 34, 10); ctx.closePath(); fs(ctx, '#f2b24c');
  ctx.strokeStyle = '#c47a1e'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 12, 4, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  ctx.fillStyle = '#fff6'; ctx.beginPath(); ctx.ellipse(-8, -12, 12, 4, -0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2b2233'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-18 + i * 7, -14 + (i % 2) * 5, 1.5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function drawSandwich(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, 8); ctx.lineTo(0, -22); ctx.lineTo(30, 8); ctx.closePath(); fs(ctx, '#f7d9a0');
  ctx.beginPath(); ctx.moveTo(-28, 10); ctx.lineTo(28, 10); ctx.lineTo(30, 4); ctx.lineTo(-30, 4); ctx.closePath(); fs(ctx, '#6cc24a', INK, 2);
  ctx.fillStyle = '#e63946'; ctx.fillRect(-20, 10, 40, 4);
  ctx.beginPath(); ctx.moveTo(-30, 14); ctx.lineTo(30, 14); ctx.lineTo(28, 20); ctx.lineTo(-28, 20); ctx.closePath(); fs(ctx, '#f7d9a0', INK, 2);
  ctx.restore();
}
function drawPlate(ctx, x, y, food, s = 1, t = 0) {
  ell(ctx, x, y, 46 * s, 14 * s, '#ffffff'); ell(ctx, x, y, 32 * s, 9 * s, '#eef2f7', '#c9d1dc', 2);
  if (food === 'borek') { drawBorek(ctx, x - 10 * s, y - 6 * s, 0.55 * s); drawBorek(ctx, x + 12 * s, y - 4 * s, 0.5 * s); }
  else if (food === 'sandwich') { drawSandwich(ctx, x - 12 * s, y - 8 * s, 0.6 * s); drawSandwich(ctx, x + 12 * s, y - 6 * s, 0.55 * s); }
  else if (food === 'fruit') { circ(ctx, x - 14 * s, y - 10 * s, 11 * s, '#e63946'); circ(ctx, x + 2 * s, y - 12 * s, 11 * s, '#ff9f1c'); circ(ctx, x + 16 * s, y - 9 * s, 10 * s, '#8ac926'); }
  else if (food === 'cookie') { for (let i = 0; i < 4; i++) circ(ctx, x - 18 * s + i * 12 * s, y - 8 * s - (i % 2) * 5 * s, 9 * s, '#c98a4b'); }
}
function drawSlipper(ctx, x, y, s, col, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(ctx, 0, 0, 30, 12, col); ctx.beginPath(); ctx.ellipse(10, -2, 16, 10, 0, Math.PI, TAU); fs(ctx, mixCol(col, '#ffffff', 0.3));
  ctx.strokeStyle = '#ffffff99'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-6, 2, 14, 5, 0, 0, TAU); ctx.stroke();
  ctx.restore();
}
function drawClock(ctx, x, y, r, hh, mm, opt = {}) {
  ctx.save(); ctx.translate(x, y);
  circ(ctx, 0, 0, r + 6, opt.rim || '#e76f51', INK, 4); circ(ctx, 0, 0, r, '#fffdf5', INK, 3);
  ctx.fillStyle = INK; ctx.font = `900 ${r * 0.28}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - Math.PI / 2; if (r > 40) ctx.fillText(String(i), Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78); else { ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, 2, 0, TAU); ctx.fill(); } }
  const ha = ((hh % 12) + mm / 60) / 12 * TAU - Math.PI / 2, ma = mm / 60 * TAU - Math.PI / 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ha) * r * 0.5, Math.sin(ha) * r * 0.5); ctx.stroke();
  ctx.strokeStyle = '#e63946'; ctx.lineWidth = r * 0.06; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ma) * r * 0.75, Math.sin(ma) * r * 0.75); ctx.stroke();
  circ(ctx, 0, 0, r * 0.07, INK, null);
  ctx.restore();
}
function drawPrinter(ctx, x, y, s, p, T) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(ctx, -70, -40, 140, 18, 6); fs(ctx, '#f1f3f6');
  rr(ctx, -80, -26, 160, 60, 12); fs(ctx, '#7e8aa3');
  rr(ctx, -66, -14, 50, 10, 4); fs(ctx, '#2d3142');
  circ(ctx, 56, -8, 5, p > 0 && p < 1 ? (Math.sin(T * 20) > 0 ? '#5ccf6a' : '#1d7a37') : '#5ccf6a', INK, 2);
  rr(ctx, -60, 18, 120, 10, 3); fs(ctx, '#2d3142');
  if (p > 0) {
    const out = easeOut(p) * 70, sh = p < 1 ? Math.sin(T * 40) * 1.2 : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(-80, 22, 160, 120); ctx.clip();
    rr(ctx, -46 + sh, 22 + out - 70, 92, 72, 2); fs(ctx, '#ffffff', INK, 2.5);
    ctx.fillStyle = '#3b2470'; ctx.font = `900 9px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('İKAMETGÂH', sh, 22 + out - 56);
    ctx.strokeStyle = '#99a'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-34 + sh, 22 + out - 44 + i * 9); ctx.lineTo(34 - (i % 2) * 14 + sh, 22 + out - 44 + i * 9); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}
function drawStar(ctx, x, y, r, col = '#ffd23f', rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i < 10; i++) { const rad = i % 2 ? r * 0.45 : r; const a = i / 10 * TAU - Math.PI / 2; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  ctx.closePath(); fs(ctx, col, INK, 2.5); ctx.restore();
}
function drawHeart(ctx, x, y, s, col = '#ff4d6d') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-18, -6, -10, -20, 0, -10); ctx.bezierCurveTo(10, -20, 18, -6, 0, 8); fs(ctx, col, INK, 2); ctx.restore();
}
function bubble(ctx, x, y, text, { size = 26, tail = 'down', tx = 0, col = '#fff', maxW = 320, shout = false, alpha = 1, think = false } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.font = `900 ${size}px ${FONT}`;
  const lines = wrapText(ctx, text, maxW); const lh = size * 1.15;
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + size * 1.2, h = lines.length * lh + size * 0.7;
  const bx = x - w / 2, by = y - h;
  if (think) {
    for (let i = 0; i < 3; i++) circ(ctx, x + tx * (1 - i * 0.3) - 10 * i, y + 14 + i * 14, 8 - i * 2, col, INK, 2.5);
    ctx.beginPath(); ctx.ellipse(x, y - h / 2, w / 2 + 14, h / 2 + 10, 0, 0, TAU); fs(ctx, col, INK, 3);
  } else if (shout) {
    ctx.beginPath(); const n = 18;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; const rx = (w / 2 + 18) * (i % 2 ? 0.88 : 1.08), ry = (h / 2 + 14) * (i % 2 ? 0.86 : 1.1); ctx.lineTo(x + Math.cos(a) * rx, y - h / 2 + Math.sin(a) * ry); }
    ctx.closePath(); fs(ctx, col, INK, 3);
  } else {
    rr(ctx, bx, by, w, h, 18); fs(ctx, col, INK, 3);
    if (tail) {
      ctx.beginPath(); ctx.moveTo(x - 12 + tx * 0.2, y - 2); ctx.lineTo(x + tx, y + 22); ctx.lineTo(x + 12 + tx * 0.2, y - 2); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 12 + tx * 0.2, y); ctx.lineTo(x + tx, y + 22); ctx.lineTo(x + 12 + tx * 0.2, y); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, x, by + size * 0.35 + lh * (i + 0.5)));
  ctx.restore();
}
