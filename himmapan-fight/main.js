// เชื่อมกติกา ภาพ เสียง ปุ่ม และเมนูเข้าด้วยกัน
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], TAU = Math.PI * 2, { IDS, CAST, SP, SU } = Core;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'himmapan-1', save = { me: 'singh', foe: 'yak', lvl: 1, stage: 0, mode: 'tour', tour: null, best: 0, snd: true, seen: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
if (!CAST[save.me]) save.me = 'singh'; if (!CAST[save.foe]) save.foe = 'yak'; Sound.on = save.snd;
const MODES = { tour: 'ผ่านด่าน', duel: 'ดวลเดี่ยว', surv: 'อยู่รอด', train: 'ฝึกซ้อม' }, LEVELS = ['ง่าย', 'ปกติ', 'ยาก', 'โหด'];
const ladder = me => { const o = ['monkey', 'garuda', 'kraithong', 'kinnari', 'fox', 'horse', 'chalawan', 'yak'].filter(i => i !== me); if (me === 'thotsakan') return [...o, 'singh']; if (me !== 'singh') o.splice(4, 0, 'singh'); return [...o, 'thotsakan']; };
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };

// ---------- ผืนวาด ----------
const view = $('#view'), g = view.getContext('2d', { alpha: false }), show = $('#show'), sg = show.getContext('2d', { alpha: false });
let sim = null, views = [], fx = [], motes = [], cam, shake = 0, clock = 0, paused = false, slow = 0, run = null, vw = 0, vh = 0, dpr = 1, dark = 0, flash = [0, 0], ghosts = [], screen = 'menu', adv = false;   // adv = มีจังหวะใหม่ตั้งแต่ภาพก่อน (กันเอฟเฟกต์วิ่งเร็วเกินบนจอ 120Hz)
function size(cv) { dpr = Math.min(2, devicePixelRatio || 1); const r = cv.getBoundingClientRect(), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return [r.width, r.height]; }

// ---------- เอฟเฟกต์ ----------
const add = (o) => fx.push({ t: 0, ...o });
const star = (n, r, q, rot = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, d = i % 2 ? q : r * (1 + (i % 4 ? .18 : -.08)); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); };
const FX = {
  hit(e) { const k = e.t / 13, s = (.55 + e.pow * .25) * (.7 + k * .7); g.globalAlpha = Math.min(1, 2.4 - k * 2.4); g.scale(s, s); star(9, 54, 24, e.rot); g.fillStyle = Art.INK; g.fill(); star(9, 47, 21, e.rot); g.fillStyle = e.col; g.fill(); star(8, 28, 14, -e.rot); g.fillStyle = '#fff'; g.fill(); return k < 1; },
  spark(e) { if (adv) { e.x += e.vx; e.y += e.vy; e.vy += .35; } const k = 1 - e.t / e.life; g.rotate(Math.atan2(e.vy, e.vx)); g.fillStyle = e.col; g.beginPath(); g.ellipse(0, 0, 9 * k + 2, 3.4 * k + .5, 0, 0, TAU); g.fill(); return k > 0; },
  ring(e) { const k = e.t / e.life; g.globalAlpha = 1 - k; g.lineWidth = 9 * (1 - k) + 1; g.strokeStyle = e.col; g.beginPath(); g.ellipse(0, 0, e.r * (.3 + k), e.r * (.3 + k) * (e.flat || 1), 0, 0, TAU); g.stroke(); return k < 1; },
  puff(e) { const k = e.t / e.life; if (adv) { e.x += e.vx; e.vx *= .92; } g.globalAlpha = .8 * (1 - k); g.fillStyle = e.col; g.beginPath(); g.arc(0, -k * 14, e.r * (.6 + k), 0, TAU); g.fill(); return k < 1; },
  guard(e) { const k = e.t / 12; g.globalAlpha = 1 - k; g.lineWidth = 6; g.strokeStyle = '#8ff5ff'; g.fillStyle = '#8ff5ff44'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * TAU / 6) * (26 + k * 22), Math.sin(i * TAU / 6) * (32 + k * 26)); g.closePath(); g.fill(); g.stroke(); return k < 1; },
  jaws(e) { const k = e.t / 40, up = Math.min(1, e.t / 7), out = Math.max(0, (e.t - 26) / 14), shut = Math.max(0, Math.min(1, (e.t - 2) / 7)); g.translate(0, 190 * (1 - up) + 230 * out); g.lineWidth = 7; g.strokeStyle = Art.INK; for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(.62 * (1 - shut)); g.beginPath(); g.moveTo(4, 30); g.lineTo(6, -190); g.quadraticCurveTo(60, -250, 96, -170); g.quadraticCurveTo(120, -60, 100, 40); g.closePath(); g.fillStyle = '#5cb551'; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 6; i++) { g.moveTo(6, -176 + i * 32); g.lineTo(-20, -162 + i * 32); g.lineTo(6, -148 + i * 32); } g.fill(); g.lineWidth = 4; g.stroke(); g.lineWidth = 7; g.fillStyle = '#ffe04a'; g.beginPath(); g.arc(74, -140, 17, 0, TAU); g.fill(); g.stroke(); g.fillStyle = Art.INK; g.beginPath(); g.ellipse(72, -140, 5, 12, 0, 0, TAU); g.fill(); g.restore(); } return k < 1; },
  bite(e) { const k = e.t / 16, o = 40 * Math.max(0, 1 - k * 2.4); g.globalAlpha = Math.min(1, 2.5 - k * 2.5); g.scale(e.face, 1); g.strokeStyle = Art.INK; g.lineWidth = 5; for (const s of [-1, 1]) { g.save(); g.scale(1, s); g.translate(0, o); g.beginPath(); g.moveTo(-46, 34); g.quadraticCurveTo(40, 40, 52, 4); for (let i = 0; i < 5; i++) { g.lineTo(43 - i * 19, -9); g.lineTo(34 - i * 19, 6); } g.closePath(); g.fillStyle = '#8df0a8'; g.fill(); g.stroke(); g.restore(); } return k < 1; },
};
const burst = (x, y, n, col, v = 6) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (.4 + Math.random()); add({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 18 + Math.random() * 14, col: Array.isArray(col) ? col[i % col.length] : col }); } };
const dust = (x, n = 5) => { for (let i = 0; i < n; i++) add({ k: 'puff', x: x + (Math.random() - .5) * 40, y: -4, vx: (Math.random() - .5) * 5, r: 9 + Math.random() * 8, life: 22, col: '#fff6e2' }); };

let callT = 0; const call = (t, ms, small) => { const c = $('#call'); c.className = small ? 'small' : ''; c.replaceChildren(el('span', { textContent: t })); clearTimeout(callT); callT = setTimeout(() => c.replaceChildren(), ms); };
function onEvent(e) {
  const L = e.id && Art.LOOK[e.id].glow, name = i => CAST[sim.f[i].id].name;
  switch (e.t) {
    case 'hit': { add({ k: 'hit', x: e.x, y: -e.y, pow: e.pow, rot: Math.random() * 3, col: e.pow >= 3 ? '#ff8a1f' : '#ffd23f' }); burst(e.x, -e.y, 3 + e.pow * 3, ['#fff', L, '#ffd23f'], 4 + e.pow); if (e.pow >= 3) add({ k: 'ring', x: e.x, y: -e.y, r: 60 + e.pow * 16, life: 16, col: '#fff' }); if (e.pow >= 3) flash[e.on] = 4; Sound.play(e.pow >= 5 ? 'hit5' : e.pow >= 3 ? 'hit3' : e.pow === 2 ? 'hit2' : 'hit1'); if (e.counter) call('สวนกลับ!', 500, 1); break; }
    case 'block': add({ k: 'guard', x: e.x, y: -e.y }); Sound.play('block'); break;
    case 'armor': add({ k: 'ring', x: e.x, y: -e.y, r: 60, life: 14, col: '#ffd23f' }); Sound.play('block'); break;
    case 'crush': call('การ์ดแตก!', 800, 1); burst(e.x, -e.y, 18, ['#8ff5ff', '#fff'], 9); Sound.play('crush'); shake = 9; break;
    case 'shake': shake = Math.max(shake, e.p); break; case 'boom': dust(e.x, 12); add({ k: 'ring', x: e.x, y: -4, r: e.big ? 240 : 150, life: 22, col: '#fff2d2', flat: .25 }); Sound.play('boom'); break;
    case 'land': dust(e.x, e.hard ? 8 : 4); Sound.play('land'); break; case 'dust': case 'dash': dust(e.x, 5); if (e.t === 'dash') Sound.play('dash'); break;
    case 'poof': for (let i = 0; i < 9; i++) add({ k: 'puff', x: e.x + (Math.random() - .5) * 60, y: -e.y + (Math.random() - .5) * 110, vx: (Math.random() - .5) * 4, r: 14 + Math.random() * 14, life: 20, col: i % 2 ? L : '#4b3078' }); Sound.play('poof'); break;
    case 'jaws': add({ k: 'jaws', x: e.x, y: 0 }); dust(e.x, 14); Sound.play('boom'); break; case 'bite': add({ k: 'bite', x: e.x, y: -e.y, face: e.face }); Sound.play('hit2'); break;
    case 'splash': add({ k: 'ring', x: e.x, y: -2, r: 46, life: 14, col: e.kind === 'light' ? '#c9f6ff' : '#ffb45c', flat: .3 }); break;
    case 'shot': Sound.play(e.kind === 'roar' ? 'roar' : 'shot'); break; case 'swing': Sound.play('swing'); break; case 'jump': Sound.play('jump'); break; case 'tick': Sound.play('tick'); break;
    case 'special': Sound.play('dash'); break;
    case 'super': { Sound.play('sup'); const c = $('#cut'); c.className = e.i ? 'b' : ''; c.hidden = false; Art.face(c.querySelector('canvas'), e.id, 200, 'atk'); c.querySelector('b').textContent = e.name; c.replaceWith(c); setTimeout(() => c.hidden = true, 780); break; }
    case 'round': fx = []; ghosts = []; views = sim.f.map(f => new Art.View(f.id)); call(run.mode === 'train' ? 'ฝึกซ้อม' : sim.o.rounds === 1 ? `คนที่ ${run.n + 1}` : sim.round > 2 ? 'ยกตัดสิน' : `ยก ${sim.round}`, 1050); hudNames(); break;
    case 'fight': call('ชก!', 650); Sound.play('bell'); break;
    case 'ko': call(e.perfect ? 'ไร้รอยขีดข่วน!' : 'น็อก!', 1500); slow = 55; Sound.play('hit5'); setTimeout(() => Sound.play('bell'), 500); break;
    case 'time': call(e.win < 0 ? 'เสมอ' : `หมดเวลา ${name(e.win)}ชนะ`, 1600, 1); Sound.play('bell'); break;
    case 'done': finish(e.win); break;
  }
}

// ---------- วาดท่าพิเศษ ----------
const SHOT = {
  roar(s) { g.strokeStyle = '#fff'; for (let i = 0; i < 4; i++) { const r = 16 + i * 12 + Math.sin(s.t * .5) * 3; for (const [w, k] of [[11, Art.INK], [6, i % 2 ? '#8fb6ff' : '#fff']]) { g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.arc(-34 + i * 6, 0, r, -.95, .95); g.stroke(); } } },
  quake(s) { g.lineWidth = 5; g.strokeStyle = Art.INK; g.fillStyle = '#ffc928'; for (let i = 0; i < 4; i++) { const h = (46 - i * 9) * (.8 + Math.sin(s.t * .9 + i) * .25); g.beginPath(); g.moveTo(14 - i * 19, 4); g.lineTo(6 - i * 19 + 7, -h); g.lineTo(-10 - i * 19, 4); g.closePath(); g.fill(); g.stroke(); } if (s.t % 3 === 0 && adv) dust(s.x, 1); },
  feather(s) { g.rotate(-Math.atan2(s.vy, Math.abs(s.vx))); g.lineWidth = 4; g.strokeStyle = Art.INK; g.fillStyle = '#7fd8ff'; g.beginPath(); g.moveTo(26, 0); g.quadraticCurveTo(2, -16, -26, -5); g.lineTo(-18, 0); g.lineTo(-26, 5); g.quadraticCurveTo(2, 16, 26, 0); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(18, 0); g.lineTo(-22, 0); g.stroke(); },
  spear(s) { g.globalAlpha = .5; g.fillStyle = '#ffd9c4'; g.fillRect(-150, -4, 90, 8); g.globalAlpha = 1; g.lineWidth = 4; g.strokeStyle = Art.INK; g.fillStyle = '#9b5a2c'; g.fillRect(-62, -4, 92, 8); g.strokeRect(-62, -4, 92, 8); g.fillStyle = '#eef6ff'; g.beginPath(); g.moveTo(26, -11); g.lineTo(62, 0); g.lineTo(26, 11); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ee4a3a'; g.fillRect(16, -8, 9, 16); },
  light(s) { g.fillStyle = '#c9f6ff66'; g.fillRect(-15, -260, 30, 260); g.fillStyle = '#fff'; g.fillRect(-5, -190, 10, 190); star(5, 26, 11, s.t * .2); g.lineWidth = 4; g.strokeStyle = Art.INK; g.stroke(); g.fillStyle = '#ffe98a'; g.fill(); },
  wing(s) { g.rotate(1.33); g.globalAlpha = .45; g.fillStyle = '#ffb45c'; g.fillRect(-120, -7, 100, 14); g.globalAlpha = 1; g.lineWidth = 4; g.strokeStyle = Art.INK; g.fillStyle = '#ff9a3c'; g.beginPath(); g.moveTo(34, 0); g.quadraticCurveTo(2, -20, -34, -6); g.lineTo(-22, 0); g.lineTo(-34, 6); g.quadraticCurveTo(2, 20, 34, 0); g.fill(); g.stroke(); g.lineWidth = 3; g.strokeStyle = '#fff2d2'; g.beginPath(); g.moveTo(24, 0); g.lineTo(-24, 0); g.stroke(); },
};
function beam(f) {
  const m = f.mv, on = f.t - m.s, k = Math.min(1, on / 5, (m.a - on) / 6); if (k <= 0) return; g.save(); g.translate(f.x + f.face * 62, -80 * (f.tall / 146)); g.scale(f.face, 1);
  if (m.beam === 'dragon') { for (const [w, c] of [[84, '#0c3a4a'], [70, '#2fd8cb'], [38, '#c9fff8']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-10, 0); for (let x = 0; x <= 900; x += 30) g.lineTo(x, -(w / 2 * Math.min(1, x / 90 + .2) + Math.sin(x * .05 - clock * .7) * 7) * k); for (let x = 900; x >= 0; x -= 30) g.lineTo(x, (w / 2 * Math.min(1, x / 90 + .2) + Math.sin(x * .045 - clock * .8) * 7) * k); g.closePath(); g.fill(); } }
  else for (let i = 0; i < 9; i++) { const y = (i - 4) * 10, c = ['#ff5a8a', '#ffd23f', '#74d6a4'][i % 3]; for (const [w, q] of [[13, Art.INK], [8, c], [3, '#fff']]) { g.strokeStyle = q; g.lineWidth = w * k; g.beginPath(); g.moveTo(0, y * .25 - (i % 2 ? 30 : 0)); g.lineTo(900, y * 1.15 + Math.sin(clock * .6 + i) * 9); g.stroke(); } }
  g.restore(); if (adv && clock % 2 < 1) burst(f.x + f.face * 70, -80, 1, '#fff', 5);
}
function arms(f, v) { // หมัดสิบกร
  const L = Art.LOOK[f.id]; g.save(); g.translate(f.x, -84 * L.s); g.scale(f.face * L.s, L.s);
  for (let i = 0; i < 6; i++) { const p = ((clock * .16 + i / 6) % 1), x = 26 + Math.sin(p * Math.PI) * 72, y = -34 + i * 14; for (const [w, c] of [[21, Art.INK], [15, L.jk]]) { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, y * .4 + 4); g.lineTo(x, y); g.stroke(); } g.fillStyle = L.hand; g.beginPath(); g.arc(x + 6, y, 14, 0, TAU); g.fill(); g.lineWidth = 3.5; g.strokeStyle = Art.INK; g.stroke(); } g.restore();
}
function drawFighter(f, v, i) {
  if (f.hide > 0) return; const L = Art.LOOK[f.id], hop = Math.max(0, 1 - f.y / 260);
  g.fillStyle = `rgba(20,10,40,${.36 * hop})`; g.beginPath(); g.ellipse(f.x, 2, 48 * hop * L.s * v.size + 8, 10 * hop + 2, 0, 0, TAU); g.fill();
  g.save(); g.translate(f.x + (f.st === 'hit' && sim.freeze ? (clock % 2 ? 4 : -4) : 0), -f.y); g.scale(f.face, 1); v.draw(g, { tint: flash[i] > 2 ? '#fff' : null }); g.restore();
  if (f.st === 'dizzy') for (let k = 0; k < 4; k++) { const a = clock * .12 + k * TAU / 4; g.save(); g.translate(f.x + Math.cos(a) * 44, -f.tall - 12 + Math.sin(a) * 11); star(5, 11, 5, a); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 3; g.strokeStyle = Art.INK; g.stroke(); g.restore(); }
  if (f.st === 'atk') { if (f.mv.arms && f.t > f.mv.s && f.t < f.mv.s + f.mv.a) arms(f, v); if (f.mv.jaws && f.t < 40) { g.strokeStyle = '#ff5a45'; g.lineWidth = 5; g.beginPath(); g.ellipse(f.jx, 3, 74 - (f.t % 10) * 3, 15, 0, 0, TAU); g.stroke(); } }
}
function trailTick(f, v) {
  const m = f.mv, act = f.st === 'atk' && v.limb && v.tip; if (act) v.trail.push([f.x + v.tip[0] * f.face, -f.y + v.tip[1]]); else v.trail.shift(); if (v.trail.length > 6) v.trail.shift();
  if ((f.st === 'dash' || (f.st === 'atk' && (m.sup && Math.abs(f.vx) > 4 || m.sp && Math.abs(f.vx) > 6 || f.lock))) && clock % 3 < 1) ghosts.push({ v: Object.assign(new Art.View(f.id), { p: v.p.slice(), size: v.size, ex: v.ex, t: v.t, vis: v.vis }), x: f.x - (f.lock ? (Math.random() * 60 + 10) * f.face : 0), y: f.y, face: f.face, t: 0, col: Art.LOOK[f.id].glow });
}
function drawTrail(f, v) { const p = v.trail; if (p.length < 3) return; g.lineCap = 'round'; for (let i = 1; i < p.length; i++) { g.globalAlpha = .75 * i / p.length; g.lineWidth = 26 * i / p.length; g.strokeStyle = i === p.length - 1 ? '#fff' : Art.LOOK[f.id].glow; g.beginPath(); g.moveTo(...p[i - 1]); g.lineTo(...p[i]); g.stroke(); } g.globalAlpha = 1; }

function drawFight() {
  [vw, vh] = size(view); const [a, b] = sim.f, land = vw > vh, dist = Math.abs(a.x - b.x), base = Math.min(vw / (land ? 520 : 430), vh / (land ? 415 : 450)) / (1 + (Math.max(views[0].size, views[1].size) - 1) * .75);
  const want = Math.max(Math.min(base, vw / (dist + (land ? 330 : 190))), vh / 880, vw / 1330), top = Math.max(a.y, b.y), cx = Math.max(-300, Math.min(300, (a.x + b.x) / 2)), k = cam ? (adv ? .12 : 0) : 1; cam ||= { x: cx, z: want, gy: 0 };
  cam.base = Math.max(Math.min(vw / 700, vh / 430), vh / 800, vw / 1500); cam.x += (cx - cam.x) * k; cam.z += (want - cam.z) * k; const half = vw / 2 / cam.z, lim = Math.max(0, 815 - half); cam.x = Math.max(-lim, Math.min(lim, cam.x));
  cam.gy = vh * (land ? .8 : .84) + Math.max(0, top - 90) * .35 * cam.z;
  const q = calm ? 0 : shake; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.save(); if (q > .5) g.translate((Math.random() - .5) * q, (Math.random() - .5) * q);
  Stages.draw(g, run.stage, cam, vw, vh, clock);
  dark += ((sim.cine || sim.f.some(f => f.st === 'atk' && f.mv?.sup) ? .58 : 0) - dark) * .2; if (dark > .02) { g.fillStyle = `rgba(14,8,40,${dark})`; g.fillRect(-20, -20, vw + 40, vh + 40); }
  g.translate(vw / 2 - cam.x * cam.z, cam.gy); g.scale(cam.z, cam.z); g.lineJoin = 'round';
  const mc = Stages.LIST[run.stage].mote; if (mc && !calm) { while (motes.length < 26) motes.push([Math.random() * 1200 - 600, -Math.random() * 520, Math.random() * 6]); for (const m of motes) { if (adv) { m[0] += Math.sin(clock * .02 + m[2]) * .8 - .3; m[1] += .5; if (m[1] > 0) { m[1] = -520; m[0] = Math.random() * 1200 - 600; } } g.fillStyle = mc[m[2] * 9 % 2 | 0]; g.beginPath(); g.ellipse(m[0], m[1], 5, 3, m[2] + clock * .03, 0, TAU); g.fill(); } }
  ghosts = ghosts.filter(o => { if (adv) o.t++; g.save(); g.globalAlpha = .4 * (1 - o.t / 14); g.translate(o.x, -o.y); g.scale(o.face, 1); if (o.t < 14) o.v.draw(g, { tint: o.col }); g.restore(); return o.t < 14; });
  const order = a.st === 'atk' && b.st !== 'atk' ? [1, 0] : b.st === 'atk' ? [0, 1] : [1, 0];
  for (const i of order) { drawTrail(sim.f[i], views[i]); drawFighter(sim.f[i], views[i], i); }
  for (const f of sim.f) if (f.st === 'atk' && f.mv.beam && f.t >= f.mv.s && !sim.cine) beam(f);
  for (const s of sim.shots) { g.save(); g.translate(s.x, -s.y); if (!s.abs || s.kind === 'wing') g.scale(s.face, 1); SHOT[s.kind](s); g.restore(); }
  fx = fx.filter(e => { if (adv) e.t++; g.save(); g.translate(e.x, e.y); const ok = FX[e.k](e); g.restore(); return ok; });
  g.restore(); adv = false;
}

// ---------- แถบพลัง ----------
const sides = $$('.side').map(s => ({ mug: s.querySelector('.mug'), nm: s.querySelector('.nm'), red: s.querySelector('.red'), fill: s.querySelector('.fill'), gm: s.querySelector('.gm i'), pips: s.querySelector('.pips') })), bS = $('#btns .s i'), bU = $('#btns .u'), bUi = $('#btns .u i'), combos = $$('.combo');
function hudNames() { sides.forEach((s, i) => { const f = sim.f[i]; Art.face(s.mug, f.id, 44, 'n', i ? '#bcd0ff' : '#ffd9b8'); s.nm.textContent = CAST[f.id].name; s.pips.replaceChildren(...(sim.o.rounds > 1 ? Array.from({ length: sim.o.rounds }, (_, k) => el('i', { className: k < sim.wins[i] ? 'w' : '' })) : [])); }); }
function hud() {
  sim.f.forEach((f, i) => { const s = sides[i]; s.fill.style.transform = `scaleX(${f.hp / 100})`; s.red.style.transform = `scaleX(${f.red / 100})`; s.fill.classList.toggle('lo', f.hp < 28); s.gm.style.transform = `scaleX(${f.gm / 100})`; const c = combos[i], on = f.combo > 1; if (on) { const k = f.combo + '|' + Math.round(f.comboD); if (c.dataset.k !== k) { c.dataset.k = k; c.replaceChildren(`${f.combo} คอมโบ`, el('small', { textContent: `แรง ${Math.round(f.comboD)}` })); } c.hidden = false; c.dataset.h = 40; } else if (c.dataset.h > 0) c.dataset.h--; else c.hidden = true; });
  const t = run.mode === 'train' ? '∞' : String(Math.ceil(sim.time / 60)), k = $('#clock'); if (k.textContent !== t) k.textContent = t;
  const p = sim.f[0]; bS.style.transform = `scaleY(${p.cd > 0 ? 1 - p.cd / p.cdMax : 1})`; bUi.style.transform = `scaleY(${p.gauge / 100})`; bU.classList.toggle('full', p.gauge >= 100);
}

// ---------- ปุ่มและคีย์บอร์ด ----------
const inp = { sx: 0, sy: 0, g: 0, keys: {}, tap: {} }, stick = $('#stick'), nub = $('#nub'); let sid = null;
const move = e => { const r = stick.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } nub.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; if (d < .22) x = y = 0; const u = -y; inp.sx = Math.abs(x) > .3 ? x : 0; inp.sy = u > .62 ? 1 : u < -.5 ? -1 : 0; if (inp.sx && Math.abs(inp.sx) < .55 && !inp.sy) inp.sx = Math.sign(inp.sx) * .55; };
const drop = () => { sid = null; inp.sx = inp.sy = 0; nub.style.transform = ''; };
stick.addEventListener('pointerdown', e => { e.preventDefault(); sid = e.pointerId; try { stick.setPointerCapture(sid); } catch {} move(e); }); stick.addEventListener('pointermove', e => e.pointerId === sid && move(e)); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stick.addEventListener(t, e => e.pointerId === sid && drop());
for (const b of $$('#btns button')) { const k = b.dataset.b, up = () => { b.classList.remove('on'); if (k === 'g') inp.g = 0; }; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('on'); if (k === 'g') inp.g = 1; else inp.tap[k] = 1; }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up); }
const KEYS = { KeyJ: 'p', KeyU: 'p', KeyK: 'k', KeyI: 's', KeyO: 'u' }, DIR = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyS: 'd', ArrowDown: 'd', KeyW: 'w', ArrowUp: 'w', Space: 'w', KeyL: 'g' };
addEventListener('keydown', e => { if (screen !== 'fight') return; if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) pause(!paused); return; } if (paused) return; if (KEYS[e.code]) { if (!e.repeat) inp.tap[KEYS[e.code]] = 1; e.preventDefault(); } if (DIR[e.code]) { inp.keys[DIR[e.code]] = 1; e.preventDefault(); } });
addEventListener('keyup', e => { if (DIR[e.code]) inp.keys[DIR[e.code]] = 0; }); addEventListener('blur', () => { inp.keys = {}; inp.g = 0; drop(); });
for (const t of ['contextmenu', 'dblclick', 'gesturestart']) document.addEventListener(t, e => e.preventDefault());
$('#fight').addEventListener('touchstart', e => { if (!e.target.closest('#pause')) e.preventDefault(); }, { passive: false });
for (const t of ['pointerdown', 'pointerup', 'keydown']) document.addEventListener(t, () => Sound.boot(), true);
const read = () => { const k = inp.keys, i = { x: (k.r ? 1 : 0) - (k.l ? 1 : 0) || inp.sx, y: (k.w ? 1 : 0) - (k.d ? 1 : 0) || inp.sy, g: k.g || inp.g, tap: inp.tap }; inp.tap = {}; return i; };

// ---------- ลูปหลัก ----------
let last = 0, acc = 0, pv = {};
function tick() {
  clock++; adv = true; if (ghosts.length > 7) ghosts.shift(); const i = read(); sim.step(run.auto ? null : i, null); for (const e of sim.events.slice()) onEvent(e); if (!sim) return;
  sim.f.forEach((f, k) => { if (!sim.freeze || sim.cine) views[k].tick(f); if (!sim.freeze) trailTick(f, views[k]); if (flash[k] > 0) flash[k]--; }); shake *= .86;
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(60, now - last || 16); last = now;
  if (screen === 'fight' && sim) { if (!paused) { acc += dt * (slow > 0 ? .35 : 1); if (slow > 0) slow -= dt / 16.7; let n = 0; while (acc >= 16.66 && n++ < 4 && sim && screen === 'fight') { acc -= 16.667; tick(); } if (n > 4) acc = 0; } if (sim && screen === 'fight') { drawFight(); hud(); } }
  else if (screen === 'menu') { clock += dt / 16.7; drawShow(); }
}

// ---------- เมนู ----------
let side = 'a';
const foeNow = () => save.mode === 'tour' ? ladder(save.me)[save.tour?.me === save.me ? save.tour.n : 0] : save.mode === 'surv' ? null : save.foe;
const stageOf = (n, last) => last ? 4 : n % 4;
function drawShow() {
  const [w, h] = size(show); sg.setTransform(dpr, 0, 0, dpr, 0, 0); sg.fillStyle = '#00786f'; sg.fillRect(0, 0, w, h); const cx = w / 2, cy = h * .62, R = w + h;
  for (let i = 0; i < 24; i += 2) { const a = i / 24 * TAU + (calm ? 0 : clock * .0012); sg.fillStyle = '#0a8c80'; sg.beginPath(); sg.moveTo(cx, cy); sg.arc(cx, cy, R, a, a + TAU / 24); sg.fill(); }
  sg.fillStyle = '#ffc928'; sg.beginPath(); sg.arc(cx, cy, Math.min(w * .36, h * .37), 0, TAU); sg.fill(); sg.fillStyle = '#005a56'; sg.fillRect(0, h - 62, w, 62);
  const foe = foeNow(), z = Math.min(h / 300, w / 330), put = (id, x, face, key) => { if (pv[key]?.id !== id) pv[key] = Object.assign(new Art.View(id), { hop: 1 }); const v = pv[key]; v.tick({ st: v.hop > 0 ? 'win' : 'idle', t: 0, id }); v.hop -= .02; const k = z / (Art.LOOK[id].s > 1.1 ? 1.12 : 1); sg.fillStyle = '#1d193055'; sg.beginPath(); sg.ellipse(x, h - 52, 56 * k, 9 * k, 0, 0, TAU); sg.fill(); sg.save(); sg.translate(x, h - 54); sg.scale(face * k, k); v.draw(sg); sg.restore(); };
  if (foe) put(foe, w * .74, -1, 'b'); put(save.me, foe ? w * .27 : w * .5, 1, 'a');
}
const faces = {}; const faceCv = (id, px, bg) => { const c = el('canvas'); Art.face(c, id, px, 'n', bg); return c; };
function buildMenu() {
  $('#modes').replaceChildren(...Object.entries(MODES).map(([k, v]) => { const b = el('button', { textContent: v, onclick: () => { save.mode = k; side = 'a'; Sound.play('ui'); store(); menu(); } }); b.setAttribute('role', 'tab'); b.dataset.m = k; return b; }));
  $('#grid').replaceChildren(...IDS.map((id, i) => { const b = el('button', { onclick: () => { if (side === 'b' && (save.mode === 'duel' || save.mode === 'train')) { save.foe = id; } else { save.me = id; if (save.mode === 'duel' || save.mode === 'train') side = 'b'; } Sound.play('ui'); store(); menu(); } }, faceCv(id, 72)); b.style.background = ['#ffd9b8', '#c8f0dc', '#ffd0e6', '#ffe9a8', '#cfe4ff'][i % 5]; b.setAttribute('aria-label', CAST[id].name); b.dataset.id = id; return b; }));
  $('#levels').replaceChildren(...LEVELS.map((t, i) => el('button', { textContent: t, onclick: () => { save.lvl = i; Sound.play('ui'); store(); menu(); } })));
}
let thumbs = null;
function menu() {
  const two = save.mode === 'duel' || save.mode === 'train', foe = foeNow(), tour = save.tour?.me === save.me ? save.tour : null; if (!two) side = 'a';
  $$('#modes button').forEach(b => b.setAttribute('aria-selected', b.dataset.m === save.mode));
  $$('#grid button').forEach(b => { b.className = b.dataset.id === save.me ? 'a' : b.dataset.id === foe && two ? 'b' : ''; });
  $$('#levels button').forEach((b, i) => b.setAttribute('aria-pressed', i === save.lvl)); $('#lvrow').hidden = save.mode === 'train';
  const who = (e, id, t) => e.replaceChildren(el('small', { textContent: t }), id ? CAST[id].name : 'ใครก็ได้'); who($('#pickA'), save.me, 'คุณ'); who($('#pickB'), foe, save.mode === 'tour' ? `คู่ที่ ${(tour?.n || 0) + 1}` : 'คู่ต่อสู้');
  $('#pickA').setAttribute('aria-pressed', two && side === 'a'); $('#pickB').setAttribute('aria-pressed', two && side === 'b');
  const id = side === 'b' ? save.foe : save.me; $('#moves').replaceChildren(el('span', { textContent: CAST[id].role }), el('span', {}, el('b', { textContent: 'พิเศษ ' }), SP[id].name), el('span', {}, el('b', { textContent: 'ไม้ตาย ' }), SU[id].name));
  const x = $('#extra');
  if (save.mode === 'tour') { const l = ladder(save.me), n = tour?.n || 0; x.replaceChildren(el('div', { className: 'lad' }, ...l.map((f, i) => el('span', { className: i < n ? 'done' : i === n ? 'now' : '' }, faceCv(f, 34))))); }
  else if (save.mode === 'surv') x.replaceChildren(el('p', { textContent: `พลังเดียวสู้ไปเรื่อย ๆ ชนะแล้วฟื้นเล็กน้อย สถิติของคุณ: ${save.best} คน` }));
  else { thumbs ||= Stages.LIST.map((s, i) => { const c = el('canvas'); Stages.thumb(c, i); const b = el('button', { onclick: () => { save.stage = i; Sound.play('ui'); store(); menu(); } }, c); b.setAttribute('aria-label', s.name); b.title = s.name; return b; }); thumbs.forEach((b, i) => b.setAttribute('aria-pressed', i === save.stage)); x.replaceChildren(el('div', { className: 'st' }, ...thumbs)); }
  $('#start').textContent = save.mode === 'tour' ? (tour?.n ? `สู้ต่อคู่ที่ ${tour.n + 1}` : 'ขึ้นสังเวียน') : save.mode === 'train' ? 'เริ่มซ้อม' : 'เริ่มสู้';
  $('#snd').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/>${save.snd ? '<path d="M16 9q3 3 0 6M19 6q6 6 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`; $('#snd').setAttribute('aria-label', save.snd ? 'ปิดเสียง' : 'เปิดเสียง');
}
$('#pickA').onclick = () => { side = 'a'; menu(); }; $('#pickB').onclick = () => { if (save.mode === 'duel' || save.mode === 'train') { side = 'b'; menu(); } };
$('#snd').onclick = () => { save.snd = !save.snd; Sound.on = save.snd; store(); menu(); Sound.play('ui'); };
const box = (...k) => { $('#box').replaceChildren(...k); $('#veil').hidden = false; }, shut = () => { $('#veil').hidden = true; };
const btn = (t, f, c = 'go') => el('button', { textContent: t, className: c, onclick: () => { Sound.play('ui'); shut(); f(); } });
function help(then = () => {}) {
  const d = el('dl'); for (const [a, b] of [['หมัด หมัด หมัด', 'คอมโบสามหมัด จบด้วยเสยลอย'], ['หมัด แล้ว เตะ', 'ต่อเป็นเตะก้านคอ ล้ม'], ['เดินหน้า + หมัด', 'หมัดเหวี่ยง ทำการ์ดแตกง่าย'], ['ลง + เตะ', 'กวาดขาล้ม'], ['ลง + หมัด', 'เสยสวนคนกระโดด'], ['กัน + หมัด', 'จับทุ่ม แก้คนกันอย่างเดียว'], ['ถอยหลัง', 'กันเองเมื่อถูกโจมตี'], ['ดันซ้ำสองที', 'พุ่งตัว'], ['พิเศษ', 'ท่าประจำตัว รอชาร์จสั้น ๆ'], ['ไม้ตาย', 'ใช้ได้เมื่อปุ่มเต็มเป็นสีเหลือง']]) d.append(el('dt', { textContent: a }), el('dd', { textContent: b }));
  box(el('h2', { textContent: 'วิธีเล่น' }), d, btn('เข้าใจแล้ว', then));
}
$('#help').onclick = () => { Sound.play('ui'); help(); };
$('#start').onclick = () => { Sound.play('go'); const go = () => { if (save.mode === 'tour') { if (save.tour?.me !== save.me) save.tour = { me: save.me, n: 0 }; begin('tour', save.tour.n); } else begin(save.mode, 0); }; if (!save.seen) { save.seen = true; store(); help(go); } else go(); };

// ---------- เริ่มและจบแมตช์ ----------
function begin(mode, n, hp = 100, gauge = 0) {
  const others = IDS.filter(i => i !== save.me); let foe = save.foe, stage = save.stage, level = save.lvl;
  if (mode === 'tour') { const l = ladder(save.me); foe = l[n]; const boss = n === l.length - 1; stage = stageOf(n, boss); level = Math.max(0, Math.min(3, save.lvl + (n < 2 ? -1 : 0) + (boss && save.lvl < 2 ? 1 : 0))); }
  if (mode === 'surv') { foe = n ? others.filter(i => i !== run.foe)[Math.random() * (others.length - 1) | 0] : others[Math.random() * others.length | 0]; stage = Math.random() * 5 | 0; level = Math.min(3, Math.max(0, save.lvl - 1) + (n / 4 | 0)); }
  run = { mode, n, foe, stage, auto: false }; sim = new Core.Sim({ a: save.me, b: foe, level, seed: Math.random() * 1e9 | 0, rounds: mode === 'surv' || mode === 'train' ? 1 : 2, mode: mode === 'train' ? 'train' : 'duel', hpA: hp }); sim.f[0].gauge = gauge; if (mode === 'train') sim.ai[1] = null;
  cam = null; paused = false; acc = slow = shake = dark = 0; inp.tap = {}; inp.keys = {}; motes = []; screen = 'fight'; $('#menu').hidden = true; $('#fight').hidden = false; $('#cut').hidden = true; combos.forEach(c => { c.hidden = true; c.dataset.h = 0; }); shut();
  Sound.music(mode === 'tour' && stage === 4 ? 'boss' : 'fight'); const ev = sim.events.slice(); sim.events.length = 0; ev.forEach(onEvent);
}
function toMenu() { screen = 'menu'; sim = null; $('#fight').hidden = true; $('#menu').hidden = false; Sound.music('menu'); $('#call').replaceChildren(); pv = {}; menu(); }
function pause(v) { if (screen !== 'fight' || (!v && $('#veil').hidden === false && !paused)) return; paused = v; if (!v) { shut(); last = performance.now(); return; } box(el('h2', { textContent: 'พักยก' }), btn('สู้ต่อ', () => pause(false)), el('div', { className: 'two' }, btn('วิธีเล่น', () => help(() => pause(false)), 'plain'), btn('กลับเมนู', toMenu, 'plain'))); }
$('#pause').onclick = () => pause(true); document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'fight' && !paused && $('#veil').hidden) pause(true); });
function finish(w) {
  const { mode, n } = run, won = w === 0, me = save.me, foe = run.foe, hp = sim.f[0].hp, gauge = sim.f[0].gauge; paused = true; Sound.play(won ? 'win' : 'lose'); const pic = (id, ex) => { const c = el('canvas'); Art.face(c, id, 120, ex); return c; }, back = btn('กลับเมนู', toMenu, 'plain');
  if (mode === 'tour') {
    const l = ladder(me); if (won) { save.tour = n + 1 < l.length ? { me, n: n + 1 } : null; store(); if (n + 1 < l.length) box(pic(me, 'win'), el('h2', { textContent: 'ชนะ!' }), el('p', { textContent: `คู่ต่อไป: ${CAST[l[n + 1]].name}${n + 2 === l.length ? ' บอสใหญ่ของสังเวียน' : ''}` }), btn('ไปต่อ', () => begin('tour', n + 1)), back); else box(pic(me, 'win'), el('h2', { textContent: 'แชมป์หิมพานต์!' }), el('p', { textContent: `${CAST[me].name}ล้มครบทุกคน ระดับ${LEVELS[save.lvl]}` }), btn('กลับเมนู', toMenu)); }
    else box(pic(foe, 'win'), el('h2', { textContent: 'แพ้น็อก' }), el('p', { textContent: `${CAST[foe].name}ยังยืนอยู่ ลองอีกครั้งจากคู่นี้ได้เลย` }), btn('แก้มือ', () => begin('tour', n)), back);
  } else if (mode === 'surv') {
    if (won) { if (n + 1 > save.best) { save.best = n + 1; store(); } setTimeout(() => begin('surv', n + 1, Math.min(100, hp + 25), gauge), 50); }
    else box(pic(me, 'ko'), el('h2', { textContent: `ล้มได้ ${n} คน` }), el('p', { textContent: `สถิติของคุณ: ${save.best} คน` }), btn('เล่นใหม่', () => begin('surv', 0)), back);
  } else box(pic(won ? me : foe, 'win'), el('h2', { textContent: won ? 'คุณชนะ!' : 'คุณแพ้' }), el('p', { textContent: `${sim.wins[0]} ต่อ ${sim.wins[1]} ยก` }), btn('สู้อีกรอบ', () => begin(mode, 0)), back);
}

// ป้ายบอกว่าเก็บเกมลงเครื่องครบหรือยัง (มีเฉพาะเวอร์ชันบนเว็บที่เล่นโหมดบินได้)
if (document.querySelector('link[rel=manifest]')) {
  const air = $('#air'), say = (t, ok) => { air.textContent = t; air.className = ok ? 'ok' : ''; air.hidden = false; };
  if (!('serviceWorker' in navigator)) say('เบราว์เซอร์นี้เล่นโหมดบินไม่ได้');
  else { say('กำลังเก็บเกมลงเครื่อง…'); navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => say('พร้อมเล่นโหมดบิน', true), () => navigator.serviceWorker.controller ? say('พร้อมเล่นโหมดบิน', true) : say('ยังเก็บเกมไม่ได้ ลองเปิดใหม่ตอนมีเน็ต')); }
}
window.himmapan = { get sim() { return sim; }, get run() { return run; }, begin, menu, save, tick, drawFight, hud, setPaused: v => paused = v, get views() { return views; } };
const boot = () => { buildMenu(); $('#menu').hidden = false; menu(); requestAnimationFrame(frame); };
(document.fonts ? Promise.race([Promise.all(['500 16px Mitr', '600 16px Mitr', '16px Pattaya'].map(f => document.fonts.load(f, 'กA'))), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(boot, boot);
}
