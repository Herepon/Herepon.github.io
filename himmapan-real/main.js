// เชื่อมกติกา ภาพ 3 มิติ เสียง ปุ่ม และเมนูเข้าด้วยกัน
import * as T from './three.js';
import { Fighter } from './chars3d.js';
import { makeStage, STAGES } from './stages3d.js';
import { FX } from './fx3d.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], TAU = Math.PI * 2, { IDS, CAST, SP, SU } = Core;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'himmapan3d-1', save = { me: 'singh', foe: 'yak', lvl: 1, stage: 0, mode: 'tour', tour: null, best: 0, snd: true, seen: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
if (!CAST[save.me]) save.me = 'singh'; if (!CAST[save.foe]) save.foe = 'yak'; Sound.on = save.snd;
const MODES = { tour: 'ผ่านด่าน', duel: 'ดวลเดี่ยว', surv: 'อยู่รอด', train: 'ฝึกซ้อม' }, LEVELS = ['ง่าย', 'ปกติ', 'ยาก', 'โหด'];
const ladder = me => { const o = ['monkey', 'garuda', 'kraithong', 'kinnari', 'fox', 'horse', 'chalawan', 'yak'].filter(i => i !== me); if (me === 'thotsakan') return [...o, 'singh']; if (me !== 'singh') o.splice(4, 0, 'singh'); return [...o, 'thotsakan']; };
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };


// ---------- เวที 3 มิติ ----------
const cv = $('#gl'); let r; try { r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { $('#boot').textContent = 'เครื่องนี้เปิดภาพ 3 มิติไม่ได้'; throw new Error('no webgl'); }
r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setScissorTest(true); r.setClearColor('#0a0d14');
const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 10, 9500), fx = new FX(scene);
let sim = null, views = [], lions = [null, null], stage = null, C = null, shake = 0, clock = 0, paused = false, slow = 0, run = null, dark = 0, screen = 'menu', token = 0, W = 0, H = 0, pd = 0;
let DPR = Math.min((save.q || 2) + .25, 2, devicePixelRatio || 1), light = !!save.lite; // ปรับความละเอียดเองถ้าเครื่องไม่ไหว แล้วจำไว้ใช้ครั้งหน้า
const LM = T.DefaultLoadingManager; let busy = false; const wait = []; LM.onStart = () => { busy = true; }; LM.onLoad = () => { busy = false; wait.splice(0).forEach(f => f()); }; const settled = () => new Promise(ok => { if (!busy) return ok(); wait.push(ok); setTimeout(ok, 15000); });
const cache = []; // ตัวละครที่ปั้นเสร็จแล้ว เก็บไว้ไม่เกิน 3 ตัวเพื่อประหยัดหน่วยความจำ
async function fighter(id, slot) { const key = slot + id; let c = cache.find(q => q.key === key); if (!c) { c = { key, p: Fighter.make(id) }; c.p.then(l => { c.l = l; if (light) l.lite(); }, () => cache.splice(cache.indexOf(c), 1)); } else cache.splice(cache.indexOf(c), 1); cache.push(c); const l = await c.p; for (let i = 0; cache.length > 3 && i < cache.length - 2;) { const o = cache[i]; if (o.l && !lions.includes(o.l) && o.l !== l) { cache.splice(i, 1); o.l.dispose(); } else i++; } return l; }
let stJob = Promise.resolve(); async function setup(a, b, st, ok) {
  const L = await Promise.all([fighter(a, 0), b ? fighter(b, 1) : null]); if (!ok()) return;
  if (stage?.id !== STAGES[st].id) { await (stJob = stJob.catch(() => {}).then(async () => { if (!ok() || stage?.id === STAGES[st].id) return; const s = await makeStage(STAGES[st].id, r); await settled(); stage?.leave(scene); stage = s; s.enter(scene); fx.dustC = s.dust; })); if (!ok()) return; }
  await settled(); if (!ok()) return; lions.forEach(l => { if (l) { l.root.removeFromParent(); l.giant?.removeFromParent(); } }); lions = L; for (const l of L) if (l) { l.root.visible = true; scene.add(l.root); if (l.giant) { l.giant.visible = false; scene.add(l.giant); } } C = null;
}
// รูปหน้าและรูปสนามที่เรนเดอร์ไว้ล่วงหน้า
const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; }); let mugs, shots5; const EX = { n: 0, atk: 1, win: 2, ko: 3 };
function face(c, id, px, ex = 'n') { const d = Math.min(200, px * Math.min(3, devicePixelRatio || 1)) | 0; c.width = c.height = d; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(mugs, IDS.indexOf(id) * 200, EX[ex] * 200, 200, 200, 0, 0, d, d); }
function thumbOf(c, i) { c.width = 200; c.height = 118; c.getContext('2d').drawImage(shots5, i * 200, 0, 200, 118, 0, 0, 200, 118); }

let callT = 0; const call = (t, ms, small) => { const c = $('#call'); c.className = small ? 'small' : ''; c.replaceChildren(el('span', { textContent: t })); clearTimeout(callT); callT = setTimeout(() => c.replaceChildren(), ms); };
function onEvent(e) {
  const L = e.id && Art.LOOK[e.id].glow, name = i => CAST[sim.f[i].id].name;
  switch (e.t) {
    case 'hit': { fx.sprite({ x: e.x, y: e.y, z: 40, w: 36 + e.pow * 20, h: 36 + e.pow * 20, grow: 5, life: 8, col: '#ffb868', hot: 1.3 }); fx.sparks(e.x, e.y, 5 + e.pow * 4, '#ffb45c', 4 + e.pow); if (e.pow >= 3) { fx.sparks(e.x, e.y, 6, L, 6); fx.ring(e.x, e.y, 50 + e.pow * 14, '#bfe0ff'); } fx.light(e.x, e.y, 900 * (.5 + e.pow * .4)); Sound.play(e.pow >= 5 ? 'hit5' : e.pow >= 3 ? 'hit3' : e.pow === 2 ? 'hit2' : 'hit1'); if (e.counter) call('สวนกลับ!', 500, 1); break; }
    case 'block': case 'armor': { const c = e.t === 'armor' ? '#ffc85a' : '#8fd8ff'; fx.ring(e.x, e.y, 42, c); fx.sparks(e.x, e.y, 6, c, 4); Sound.play('block'); break; }
    case 'crush': call('การ์ดแตก!', 800, 1); fx.sparks(e.x, e.y, 24, '#9fe0ff', 8); fx.ring(e.x, e.y, 90, '#9fe0ff'); Sound.play('crush'); shake = 9; break;
    case 'shake': shake = Math.max(shake, e.p); break;
    case 'boom': fx.dust(e.x, 12, e.big ? 2 : 1.4); fx.ring(e.x, 0, e.big ? 260 : 170, stage.dust, 1, 24); fx.chunks(e.x, e.big ? 14 : 8, e.big ? 13 : 10); fx.light(e.x, 40, 2200, '#ffb45c'); Sound.play('boom'); break;
    case 'land': fx.dust(e.x, e.hard ? 8 : 4); if (e.hard) shake = Math.max(shake, 4); Sound.play('land'); break; case 'dust': case 'dash': fx.dust(e.x, 5); if (e.t === 'dash') Sound.play('dash'); break;
    case 'poof': fx.poof(e.x, e.y, L); Sound.play('poof'); break;
    case 'jaws': fx.dust(e.x, 14, 1.6); fx.chunks(e.x, 12, 12); fx.ring(e.x, 0, 200, '#8dffb8', 1, 22); fx.light(e.x, 120, 2600, '#8dffb8'); Sound.play('boom'); break;
    case 'bite': fx.sparks(e.x, e.y, 14, '#8dffb8', 7); fx.ring(e.x, e.y, 80, '#8dffb8'); Sound.play('hit2'); break;
    case 'splash': fx.ring(e.x, 0, 60, e.kind === 'light' ? '#ffe9a8' : '#ff9a4a', 1, 16); fx.sparks(e.x, 8, 8, e.kind === 'light' ? '#fff0b8' : '#ff8a3a', 6); fx.light(e.x, 30, 900, e.kind === 'light' ? '#ffe9b0' : '#ff8a3a'); break;
    case 'shot': Sound.play(e.kind === 'roar' ? 'roar' : 'shot'); break; case 'swing': Sound.play('swing'); break; case 'jump': Sound.play('jump'); break; case 'tick': Sound.play('tick'); break;
    case 'special': Sound.play('dash'); break;
    case 'super': { Sound.play('sup'); const c = $('#cut'); c.className = e.i ? 'b' : ''; c.hidden = false; face(c.querySelector('canvas'), e.id, 200, 'atk'); c.querySelector('b').textContent = e.name; c.replaceWith(c); setTimeout(() => c.hidden = true, 780); break; }
    case 'round': fx.clear(); views = sim.f.map(f => new Art.View(f.id)); C = null; call(run.mode === 'train' ? 'ฝึกซ้อม' : sim.o.rounds === 1 ? `คนที่ ${run.n + 1}` : sim.round > 2 ? 'ยกตัดสิน' : `ยก ${sim.round}`, 1050); hudNames(); break;
    case 'fight': call('ชก!', 650); Sound.play('bell'); break;
    case 'ko': call(e.perfect ? 'ไร้รอยขีดข่วน!' : 'น็อก!', 1500); slow = 55; Sound.play('hit5'); setTimeout(() => Sound.play('bell'), 500); break;
    case 'time': call(e.win < 0 ? 'เสมอ' : `หมดเวลา ${name(e.win)}ชนะ`, 1600, 1); Sound.play('bell'); break;
    case 'done': finish(e.win); break;
  }
}

// ---------- แถบพลัง ----------
const sides = $$('.side').map(s => ({ mug: s.querySelector('.mug'), nm: s.querySelector('.nm'), red: s.querySelector('.red'), fill: s.querySelector('.fill'), gm: s.querySelector('.gm i'), pips: s.querySelector('.pips') })), bS = $('#btns .s i'), bU = $('#btns .u'), bUi = $('#btns .u i'), combos = $$('.combo');
function hudNames() { sides.forEach((s, i) => { const f = sim.f[i]; face(s.mug, f.id, 44, 'n', i ? '#bcd0ff' : '#ffd9b8'); s.nm.textContent = CAST[f.id].name; s.pips.replaceChildren(...(sim.o.rounds > 1 ? Array.from({ length: sim.o.rounds }, (_, k) => el('i', { className: k < sim.wins[i] ? 'w' : '' })) : [])); }); }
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
let last = 0, acc = 0, fN = 0, fT = 0, warm = 0, skip = 0, showOK = false;
const tipOf = (f, v) => { const p = v.p, S = Art.LOOK[f.id].s * v.size, nx = p[0] + Math.sin(p[2]) * 50, ny = p[1] - Math.cos(p[2]) * 50, sx = nx - Math.sin(p[2]) * 13, sy = ny + Math.cos(p[2]) * 13, t = v.limb === 'ff' ? [p[8], p[9] - 10] : v.limb === 'hb' ? [sx + p[6], sy + p[7]] : [sx + p[4] + 8, sy + p[5]]; return [f.x + t[0] * S * f.face, f.y - t[1] * S]; };
function auras(f, v, o) { // แสงและร่องรอยรอบตัวขณะออกท่า
  const L = Art.LOOK[f.id].glow, m = f.mv; if (f.st === 'dash' && clock % 2) fx.sprite({ x: f.x - f.face * 26, y: 40 + Math.random() * 90, z: -20, w: 80, h: 7, life: 10, col: L, a: .5, vx: -f.face * 2 }); if (f.st !== 'atk') return;
  if (v.limb) { const [x, y] = tipOf(f, v); fx.sprite({ x, y, z: 12, w: m.sup || m.sp ? 46 : 32, h: m.sup || m.sp ? 46 : 32, grow: -2, life: 7, col: L, hot: 1.1, a: .7 }); }
  if (m.sup && !sim.cine) {
    if (f.t < m.s) { const a = clock * .9; fx.sprite({ x: f.x + Math.cos(a) * 60, y: 10 + Math.random() * 40, z: Math.sin(a) * 60, vy: 4, w: 10, h: 34, life: 18, col: L, hot: 1.6 }); }
    if (m.rush && f.t >= m.s && f.t < 36) { const mx = f.x + f.face * 34; if (m.fx === 'flame') { for (let i = 0; i < 2; i++) { const a = clock * .22 + i * Math.PI; fx.flame(mx + Math.cos(a) * 78, 26 + (clock * 5 + i * 60) % 120, { z: Math.sin(a) * 60 }); } } else if (m.fx === 'lion') { if (clock % 2) fx.sprite({ x: f.x - f.face * 20, y: 30 + Math.random() * 120, z: -24, w: 110, h: 16, life: 13, col: '#5cb0ff', hot: 1.4, a: .8, vx: -f.face * 4 }); if (clock % 9 === 0) fx.ring(f.x + f.face * 50, 90, 90, '#7cc0ff'); } else if (m.fx === 'spear') { fx.sprite({ x: mx + (Math.random() - .5) * 90, y: 40 + Math.random() * 100, z: 30, w: 120, h: 4, life: 7, streak: 1, vx: f.face * 9, vy: (Math.random() - .5) * 8, col: '#ffd0a0', hot: 2 }); } else { fx.sprite({ x: mx + (Math.random() - .5) * 110, y: 40 + Math.random() * 110, z: -20, w: 60, h: 60, life: 9, col: '#ffc24a', a: .5 }); if (f.lock && clock % 7 === 0) fx.poof(f.x, 70, '#ffd98a'); } }
  }
  if (m.beam && f.t >= m.s && f.t < m.s + m.a && !sim.cine) { const c = m.beam === 'dragon' ? '#6ffff0' : '#ff9ad0'; fx.sparks(f.x + f.face * 80, f.tall * .62, 2, c, 7); fx.light(f.x + f.face * 120, 90, 1500, c); shake = Math.max(shake, 3); for (let i = 0; i < 2; i++) fx.sprite({ x: f.x + f.face * (80 + Math.random() * 500), y: f.tall * .6 + (Math.random() - .5) * 60, z: 30, w: 50, h: 7, life: 10, vx: f.face * 12, col: c, hot: 1.8 }); }
  if (m.jaws && f.t < 40) { if (clock % 3 === 0) fx.dust(f.jx, 1); fx.sprite({ x: f.jx + (Math.random() - .5) * 120, y: 4, z: Math.random() * 60, vy: 2.5, w: 9, h: 24, life: 16, col: '#7dffb0', hot: 1.6 }); }
  if (m.k === undefined && m.sp && Math.abs(f.vx) > 6 && clock % 2) fx.sprite({ x: f.x - f.face * 30, y: f.y + 30 + Math.random() * 90, z: -20, w: 90, h: 12, life: 11, col: L, a: .7, vx: -f.face * 3 });
}
function tick() {
  clock++; const i = read(); sim.step(run.auto ? null : i, null); for (const e of sim.events.slice()) onEvent(e); if (!sim) return;
  sim.f.forEach((f, k) => { if (!sim.freeze || sim.cine) views[k].tick(f); if (!sim.freeze) auras(f, views[k], sim.f[1 - k]); }); fx.shotTick(sim.shots); fx.tick(); shake *= .86; dark += ((sim.cine || sim.f.some(f => f.st === 'atk' && f.mv?.sup) ? .5 : 0) - dark) * .15;
}
function fitCanvas() { const w = innerWidth, h = innerHeight; if (w !== W || h !== H || pd !== DPR) { W = w; H = h; pd = DPR; r.setPixelRatio(DPR); r.setSize(w, h, false); r.setScissor(0, 0, w, h); r.setViewport(0, 0, w, h); r.clear(); } }
function region(e) { const q = e.getBoundingClientRect(), y = H - q.bottom; r.setViewport(q.left, y, q.width, q.height); r.setScissor(q.left, y, q.width, q.height); cam.aspect = q.width / Math.max(1, q.height); return [q.width, q.height]; }
const TALL = { yak: 208, thotsakan: 218, kinnari: 196, horse: 190 }, FOV = 30, TAN = Math.tan(FOV * Math.PI / 360);
function drawFight() {
  if (!stage || !sim) return; fitCanvas(); const [w, h] = region($('#stage')), [a, b] = sim.f, land = w > h, asp = w / h; stage.tick(clock);
  sim.f.forEach((f, n) => {
    const l = lions[n], v = views[n], m = f.st === 'atk' ? f.mv : null; l.root.visible = !(f.hide > 0); l.update(v, f, .6); l.root.position.x -= f.face * (a.lock || b.lock ? 22 : 12); if (f.st === 'hit' && sim.freeze) l.root.position.x += clock % 2 ? 2 : -2;
    if (m?.fx === 'clone' && f.lock && f.lock < 60 && (f.lock / 7 | 0) % 2) { l.root.position.x = f.x + f.face * 132; l.root.rotation.y = f.face > 0 ? Math.PI : 0; } // ลิงแวบไปมาสองฝั่ง
    if (m?.bite) { const t = f.t, k = t < 14 ? 0 : t < 19 ? (t - 14) / 5 : Math.max(0, 1 - (t - 27) / 10); l.head.scale.setScalar(.98 * (1 + .85 * Math.min(1, k))); const o = t < 19 ? k : 0; l.head.userData.jawU.value = o; l.head.userData.jaw.rotation.z = -(o * l.def.hinge[2] + l.def.hinge[3]); }
    if (l.extra) { const on = !!m?.arms && f.t > m.s && f.t < m.s + m.a; l.extra.forEach((g, i) => { g.visible = on; if (!on) return; const p = (clock * .16 + i / 6) % 1, x = 18 + Math.sin(p * Math.PI) * 74, y = 58 - i * 13; g.position.set(x, y, (i % 2 ? 1 : -1) * 16 + 6); g.rotation.z = (y - 26) / 190; }); }
    if (l.giant) { const on = !!m?.jaws && f.t > 24; l.giant.visible = on; if (on) { const t = f.t, up = Math.min(1, (t - 24) / 12), dn = Math.max(0, (t - 60) / 14), sh = clamp01((t - 36) / 4), u = l.giant.userData; l.giant.position.set(f.jx - 34, -290 + 330 * (1 - (1 - up) ** 2) + sh * 26 - dn * 380, -6); l.giant.rotation.set(0, 0, Math.PI / 2 + .12 * (1 - sh)); u.jawU.value = 1.5 * (1 - sh); u.jaw.rotation.z = -(1.5 * (1 - sh) * l.def.hinge[2] + l.def.hinge[3]); } fx.warn.visible = !!m?.jaws && f.t < 40; if (fx.warn.visible) { fx.warn.position.set(f.jx, 3, 0); fx.warn.scale.setScalar(82 - (f.t % 10) * 3); } }
    fx.dizzy(n, f.st === 'dizzy', f.x, f.tall + 16);
  });
  for (const k of ['dragon', 'ten']) { const f = sim.f.find(f => f.st === 'atk' && f.mv.beam === k && f.t >= f.mv.s && f.t < f.mv.s + f.mv.a && !sim.cine), on = f ? f.t - f.mv.s : 0; fx.beam(k, !!f, f, f ? Math.min(1, (on + 1) / 5, (f.mv.a - on) / 6) : 0, f?.tall); }
  fx.syncShots(sim.shots);
  const dist = Math.abs(a.x - b.x), cx = Math.max(-290, Math.min(290, (a.x + b.x) / 2)), big = Math.max(views[0].size, views[1].size) - 1, need = Math.max(dist + (land ? 300 : 185), (land ? Math.max(262, Math.max(...lions.map(l => TALL[l.id] || 150)) * 1.42) : 330) * asp, land ? 0 : 310) * (1 + big * .85), top = Math.max(a.y, b.y), z = need / asp / 2 / TAN, lock = a.lock || b.lock; C ||= { x: cx, z, y: 0 }; C.x += (cx - C.x) * .1; C.z += ((lock ? z * .8 : z) - C.z) * .08; C.y += (Math.max(0, top - 80) * .4 - C.y) * .15;
  const vh = 2 * C.z * TAN, q = calm ? 0 : shake * .5, yy = vh * (land ? .3 : .28) + C.y, rx = (Math.random() - .5) * q, ry = (Math.random() - .5) * q; cam.position.set(C.x * .94 + rx, Math.max(16, yy + 26 + ry), C.z); cam.lookAt(C.x, yy, 0); stage.follow(C.x); r.toneMappingExposure = stage.exp * (1 - dark * .75); cam.updateProjectionMatrix(); r.render(scene, cam);
}
const clamp01 = v => Math.max(0, Math.min(1, v));
let hop = [0, 0];
function drawShow() { // ฉากหน้าเมนู: คู่ชกยืนประจันหน้าในสนามที่เลือก
  if (!stage || !lions[0]) return; fitCanvas(); const [w, h] = region($('#hero')), asp = w / h, two = !!lions[1]; stage.tick(clock);
  lions.forEach((l, i) => { if (!l) return; if (views[i]?.id !== l.id || !views[i].menu) { views[i] = Object.assign(new Art.View(l.id), { menu: 1 }); hop[i] = 80; } const v = views[i]; v.tick(hop[i]-- > 0 ? { st: 'win', t: 0, id: l.id } : { st: 'idle', t: 0, id: l.id }); l.update(v, { x: two ? (i ? 74 : -74) : 0, y: 0, face: i ? -1 : 1, vx: 0 }, .85); });
  const need = Math.max(two ? 316 : 200, 236 * asp), z = need / asp / 2 / TAN, vh = 2 * z * TAN; cam.position.set(calm ? 0 : Math.sin(clock * .008) * 16, vh * .36 + 20, z); cam.lookAt(0, vh * .36, 0); stage.follow(0); r.toneMappingExposure = stage.exp; cam.updateProjectionMatrix(); r.render(scene, cam); if (!showOK) { showOK = true; $('#hero').classList.add('ok'); }
}
function frame(now) {
  requestAnimationFrame(frame); const raw = now - last, dt = Math.min(60, raw || 16); last = now; if (document.hidden) return;
  if (screen === 'fight') { if (!sim) return; if (!paused) { acc += dt * (slow > 0 ? .35 : 1); if (slow > 0) slow -= dt / 16.7; let n = 0; while (acc >= 16.66 && n++ < 4 && sim && screen === 'fight' && !paused) { acc -= 16.667; tick(); } if (n > 4) acc = 0; } else if (skip++ % 10) return; if (sim && screen === 'fight') { drawFight(); hud(); }
    if (!paused && raw < 400) { fN++; fT += raw; if (fT > 1000) { const fps = fN * 1000 / fT; $('#fps').textContent = `${Math.round(fps)} ภาพ/วินาที`; if (++warm > 2 && fps < 48) { if (DPR > 1) { DPR = Math.max(1, DPR - .25); save.q = DPR; store(); } else if (warm > 6 && fps < 32 && !light) { light = save.lite = true; store(); for (const c of cache) c.l?.lite(); } } fN = fT = 0; } } }
  else { clock += dt / 16.7; if (skip++ % 2) return; drawShow(); }
}

// ---------- เมนู ----------
let side = 'a';
const foeNow = () => save.mode === 'tour' ? ladder(save.me)[save.tour?.me === save.me ? save.tour.n : 0] : save.mode === 'surv' ? null : save.foe;
const stageOf = (n, last) => last ? 4 : n % 4;
const faceCv = (id, px, bg) => { const c = el('canvas'); face(c, id, px, 'n', bg); return c; };
function buildMenu() {
  $('#modes').replaceChildren(...Object.entries(MODES).map(([k, v]) => { const b = el('button', { textContent: v, onclick: () => { save.mode = k; side = 'a'; Sound.play('ui'); store(); menu(); } }); b.setAttribute('role', 'tab'); b.dataset.m = k; return b; }));
  $('#grid').replaceChildren(...IDS.map((id, i) => { const b = el('button', { onclick: () => { if (side === 'b' && (save.mode === 'duel' || save.mode === 'train')) { save.foe = id; } else { save.me = id; if (save.mode === 'duel' || save.mode === 'train') side = 'b'; } Sound.play('ui'); store(); menu(); } }, faceCv(id, 72)); b.setAttribute('aria-label', CAST[id].name); b.dataset.id = id; return b; }));
  $('#levels').replaceChildren(...LEVELS.map((t, i) => el('button', { textContent: t, onclick: () => { save.lvl = i; Sound.play('ui'); store(); menu(); } })));
}
let thumbs = null;
function menu() {
  hold('menu');   const two = save.mode === 'duel' || save.mode === 'train', foe = foeNow(), tour = save.tour?.me === save.me ? save.tour : null; if (!two) side = 'a';
  $$('#modes button').forEach(b => b.setAttribute('aria-selected', b.dataset.m === save.mode));
  $$('#grid button').forEach(b => { b.className = b.dataset.id === save.me ? 'a' : b.dataset.id === foe && two ? 'b' : ''; });
  $$('#levels button').forEach((b, i) => b.setAttribute('aria-pressed', i === save.lvl)); $('#lvrow').hidden = save.mode === 'train';
  const who = (e, id, t) => e.replaceChildren(el('small', { textContent: t }), id ? CAST[id].name : 'ใครก็ได้'); who($('#pickA'), save.me, 'คุณ'); who($('#pickB'), foe, save.mode === 'tour' ? `คู่ที่ ${(tour?.n || 0) + 1}` : 'คู่ต่อสู้');
  $('#pickA').setAttribute('aria-pressed', two && side === 'a'); $('#pickB').setAttribute('aria-pressed', two && side === 'b');
  const id = side === 'b' ? save.foe : save.me; $('#moves').replaceChildren(el('span', { textContent: CAST[id].role }), el('span', {}, el('b', { textContent: 'พิเศษ ' }), SP[id].name), el('span', {}, el('b', { textContent: 'ไม้ตาย ' }), SU[id].name));
  const x = $('#extra');
  if (save.mode === 'tour') { const l = ladder(save.me), n = tour?.n || 0; x.replaceChildren(el('div', { className: 'lad' }, ...l.map((f, i) => el('span', { className: i < n ? 'done' : i === n ? 'now' : '' }, faceCv(f, 34))))); }
  else if (save.mode === 'surv') x.replaceChildren(el('p', { textContent: `พลังเดียวสู้ไปเรื่อย ๆ ชนะแล้วฟื้นเล็กน้อย สถิติของคุณ: ${save.best} คน` }));
  else { thumbs ||= STAGES.map((s, i) => { const c = el('canvas'); thumbOf(c, i); const b = el('button', { onclick: () => { save.stage = i; Sound.play('ui'); store(); menu(); } }, c); b.setAttribute('aria-label', s.name); b.title = s.name; return b; }); thumbs.forEach((b, i) => b.setAttribute('aria-pressed', i === save.stage)); x.replaceChildren(el('div', { className: 'st' }, ...thumbs)); }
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

// โหลดตัวละครและสนามของหน้าเมนูตามที่เลือก
let heldKey = ''; function hold() { if (screen !== 'menu') return; const foe = foeNow(), n = save.tour?.me === save.me ? save.tour.n : 0, st = save.mode === 'tour' ? stageOf(n, n === ladder(save.me).length - 1) : save.mode === 'surv' ? 3 : save.stage, key = save.me + foe + st; if (key === heldKey && lions[0]) return; heldKey = key; const tk = ++token; $('#hero').classList.add('wait'); return setup(save.me, foe, st, () => tk === token).then(() => { if (tk === token) $('#hero').classList.remove('wait'); }, e => { console.error(e); if (tk === token) heldKey = ''; }); }

// ---------- เริ่มและจบแมตช์ ----------
async function begin(mode, n, hp = 100, gauge = 0) {
  const others = IDS.filter(i => i !== save.me); let foe = save.foe, stage = save.stage, level = save.lvl;
  if (mode === 'tour') { const l = ladder(save.me); foe = l[n]; const boss = n === l.length - 1; stage = stageOf(n, boss); level = Math.max(0, Math.min(3, save.lvl + (n < 2 ? -1 : 0) + (boss && save.lvl < 2 ? 1 : 0))); }
  if (mode === 'surv') { foe = n ? others.filter(i => i !== run.foe)[Math.random() * (others.length - 1) | 0] : others[Math.random() * others.length | 0]; stage = Math.random() * 5 | 0; level = Math.min(3, Math.max(0, save.lvl - 1) + (n / 4 | 0)); }
  const tk = ++token, stay = screen === 'fight'; $('#load').hidden = false; $('#lname').textContent = `${CAST[save.me].name} พบ ${CAST[foe].name}`; $('#lplace').textContent = STAGES[stage].name; shut(); paused = true; try { await setup(save.me, foe, stage, () => tk === token); } catch (e) { console.error(e); if (tk === token) { $('#load').hidden = true; box(el('h2', { textContent: 'โหลดไม่สำเร็จ' }), el('p', { textContent: 'ตรวจอินเทอร์เน็ตแล้วลองใหม่' }), btn('ลองใหม่', () => begin(mode, n, hp, gauge)), btn('กลับเมนู', toMenu, 'plain')); } return; } if (tk !== token) return; $('#load').hidden = true;
  run = { mode, n, foe, stage, auto: false }; sim = new Core.Sim({ a: save.me, b: foe, level, seed: Math.random() * 1e9 | 0, rounds: mode === 'surv' || mode === 'train' ? 1 : 2, mode: mode === 'train' ? 'train' : 'duel', hpA: hp }); sim.f[0].gauge = gauge; if (mode === 'train') sim.ai[1] = null;
  C = null; paused = false; acc = slow = shake = dark = 0; views = sim.f.map(f => new Art.View(f.id)); fx.clear(); inp.tap = {}; inp.keys = {}; heldKey = ''; screen = 'fight'; $('#menu').hidden = true; $('#fight').hidden = false; $('#cut').hidden = true; combos.forEach(c => { c.hidden = true; c.dataset.h = 0; }); shut();
  Sound.music(mode === 'tour' && stage === 4 ? 'boss' : 'fight'); const ev = sim.events.slice(); sim.events.length = 0; ev.forEach(onEvent);
}
function toMenu() { token++; $('#load').hidden = true; screen = 'menu'; sim = null; fx.clear(); lions.forEach(l => l?.giant && (l.giant.visible = false)); $('#fight').hidden = true; $('#menu').hidden = false; Sound.music('menu'); $('#call').replaceChildren(); menu(); }
function pause(v) { if (screen !== 'fight' || (!v && $('#veil').hidden === false && !paused)) return; paused = v; if (!v) { shut(); last = performance.now(); return; } box(el('h2', { textContent: 'พักยก' }), btn('สู้ต่อ', () => pause(false)), el('div', { className: 'two' }, btn('วิธีเล่น', () => help(() => pause(false)), 'plain'), btn('กลับเมนู', toMenu, 'plain'))); }
$('#pause').onclick = () => pause(true); document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'fight' && !paused && $('#veil').hidden) pause(true); });
function finish(w) {
  const { mode, n } = run, won = w === 0, me = save.me, foe = run.foe, hp = sim.f[0].hp, gauge = sim.f[0].gauge; paused = true; Sound.play(won ? 'win' : 'lose'); const pic = (id, ex) => { const c = el('canvas'); face(c, id, 120, ex); return c; }, back = btn('กลับเมนู', toMenu, 'plain');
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
window.himmapan = { get sim() { return sim; }, get run() { return run; }, begin, menu, toMenu, save, tick, drawFight, drawShow, hud, setPaused: v => paused = v, get views() { return views; }, get lions() { return lions; }, get stage() { return stage; }, r, cache, fx };
const fonts = document.fonts ? Promise.race([Promise.all(['500 16px Mitr', '600 16px Mitr', '16px Pattaya'].map(f => document.fonts.load(f, 'กA'))), new Promise(q => setTimeout(q, 1500))]).catch(() => {}) : 0;
[mugs, shots5] = await Promise.all([load('mugs.webp'), load('thumbs.webp'), fonts]); $('#boot').remove(); buildMenu(); $('#menu').hidden = false; menu(); if (!window.__manual) requestAnimationFrame(frame); window.ready = true;
