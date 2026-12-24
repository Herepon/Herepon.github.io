import * as THREE from './three.js';
import { Batch, Sprites, CAST, portrait, at, drawTower, drawFoe, buildBoard, buildMenu, sack, barnSpot, THEMES } from './art.js';
const $ = id => document.getElementById(id), app = $('app'), view = $('view');
const ENDLESS = 2; // โหมดไม่รู้จบใช้แผนที่ดงตาล

// ---------- เซฟในเครื่อง ----------
const KEY = 'yungkhao', store = Object.assign({ stars: {}, best: 0, run: null, mute: false, seen: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* โหมดส่วนตัว: เล่นได้แต่ไม่เซฟ */ } };

// ---------- ภาพ ----------
const gl = new THREE.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' });
gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .5, 90);
const hemi = new THREE.HemisphereLight('#ffffff', '#a88a60', 1.7), sun = new THREE.DirectionalLight('#fff3d6', 2.3);
sun.position.set(-7, 15, 6); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 10, bottom: -10, near: 1, far: 40 });
scene.add(hemi, sun);
const solid = new THREE.MeshLambertMaterial();
const ground = new Batch(5200, solid, true), actors = new Batch(4200, solid, true);
const bars = new Batch(400, new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }));
const sheet = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'chars.webp'; });
const cast = new Sprites(200, sheet);
const marks = new Batch(400, new THREE.MeshBasicMaterial({ transparent: true, opacity: .45, depthWrite: false }));
const shades = new THREE.InstancedMesh(new THREE.CircleGeometry(.5, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#20130c', transparent: true, opacity: .32, depthWrite: false }), 200);
shades.frustumCulled = false; shades.mesh = shades; let shadeN = 0; const shadeM = new THREE.Matrix4();
const shade = (x, y, z, w) => { if (shadeN < 200) shades.setMatrixAt(shadeN++, shadeM.makeScale(w, 1, w * .6).setPosition(x, y, z)); };
bars.mesh.renderOrder = 5; marks.mesh.renderOrder = 2;
const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .2, depthWrite: false }));
const ring = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, depthTest: false }));
disc.renderOrder = 3; ring.renderOrder = 4;
const dusk = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), new THREE.MeshBasicMaterial({ color: '#fff0b8', fog: false })); dusk.position.set(2.2, 5.6, -24);
scene.add(ground.mesh, actors.mesh, cast.mesh, shades.mesh, bars.mesh, marks.mesh, disc, ring, dusk);

const project = new THREE.Vector3();
function frameBoard() {
  // หาระยะกล้องที่เห็นครบทั้งกระดานในช่องว่างระหว่างแถบบนกับแถบล่าง
  const W = app.clientWidth, H = app.clientHeight, top = $('hud').offsetHeight, bot = H - $('panel').offsetHeight;
  const el = .94; let lo = 10, hi = 70, tz = 0;
  const pts = [[-4.5, 0, -6.5], [4.5, 0, -6.5], [-4.5, 0, 6.5], [4.5, 0, 6.5]];
  const measure = d => {
    cam.position.set(0, Math.sin(el) * d, tz + Math.cos(el) * d); cam.lookAt(0, 0, tz); cam.updateMatrixWorld();
    const s = pts.map(p => { project.set(...p).project(cam); return [(project.x + 1) * W / 2, (1 - project.y) * H / 2]; });
    return { x: Math.min(...s.map(p => p[0])), y0: Math.min(...s.map(p => p[1])), y1: Math.max(...s.map(p => p[1])) };
  };
  cam.fov = 30; cam.aspect = W / H; cam.clearViewOffset(); cam.updateProjectionMatrix();
  for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2, m = measure(d); if (m.x >= 3 && m.y1 - m.y0 <= bot - top - 12) hi = d; else lo = d; }
  const m = measure(hi), shift = (m.y0 + m.y1) / 2 - (top + bot) / 2 - 3;
  cam.setViewOffset(W, H, 0, shift, W, H); cam.updateMatrixWorld();
}
function frameMenu() {
  const W = app.clientWidth, H = app.clientHeight, bot = H - document.querySelector('#menu .bottom').offsetHeight;
  cam.fov = 30; cam.aspect = W / H; cam.clearViewOffset();
  const d = Math.max(4.9 / (2 * Math.tan(Math.PI / 12) * cam.aspect), 5.2 / (2 * Math.tan(Math.PI / 12)) * H / bot);
  cam.position.set(0, 1.5 + d * .13, 1.2 + d); cam.lookAt(0, 1.35, 0); cam.updateProjectionMatrix(); cam.setViewOffset(W, H, 0, H / 2 - bot * .6, W, H); cam.updateMatrixWorld();
}
let W0 = 0, H0 = 0;
function resize() { W0 = app.clientWidth; H0 = app.clientHeight; if (!W0 || !H0) return; gl.setSize(W0, H0, false); mode === 'menu' ? frameMenu() : frameBoard(); }

// รูปบนการ์ด
const pics = Object.fromEntries(Object.keys(CAST).map(k => [k, portrait(sheet, k)]));
pics.bomb = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M10 6v6M19 4v8M28 6v6M37 4v8" stroke="#fff3d9" stroke-width="2"/><g stroke="#3a160e" stroke-width="2"><path d="M6 11h8v27H6zM24 11h8v27h-8z" fill="#ff5a3c"/><path d="M15 11h8v27h-8zM33 11h8v27h-8z" fill="#e8352a"/><path d="M4 21h40v7H4z" fill="#ffc02e"/></g></svg>');

// ---------- เสียง (สังเคราะห์สด ไม่ต้องโหลดไฟล์) ----------
let ac, last = {};
function wake() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) try { ac = new C(); } catch { /* ไม่มีเสียง */ } } if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }
addEventListener('pointerup', wake); addEventListener('click', wake);
function tone(f, to, len, type = 'square', vol = .05, when = 0) {
  if (!ac || store.mute || ac.state !== 'running') return;
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
}
const SOUND = {
  sling: () => tone(900, 380, .06, 'triangle', .05), mortar: () => tone(190, 70, .16, 'square', .05), water: () => tone(1400, 700, .05, 'sine', .025), rocket: () => tone(240, 900, .3, 'sawtooth', .03),
  boom: () => { tone(130, 32, .32, 'sawtooth', .1); tone(70, 28, .4, 'square', .07); }, die: () => tone(520, 150, .1, 'square', .03), leak: () => { tone(330, 90, .35, 'sawtooth', .1); },
  build: () => { tone(300, 420, .08, 'triangle', .1); tone(520, 640, .1, 'triangle', .08, .07); }, up: () => [523, 659, 784].forEach((f, i) => tone(f, f, .12, 'triangle', .09, i * .07)),
  tap: () => tone(620, 560, .04, 'triangle', .05), no: () => tone(180, 130, .14, 'square', .05), start: () => [392, 392, 587].forEach((f, i) => tone(f, f, .14, 'square', .05, i * .12)),
  clear: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .16, 'triangle', .1, i * .09)), win: () => [523, 659, 784, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, .22, 'triangle', .11, i * .12)), lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * .97, .3, 'triangle', .1, i * .2)),
};
const play = k => { const n = performance.now(); if (n - (last[k] || 0) < 45) return; last[k] = n; SOUND[k]?.(); };

// ---------- สถานะ ----------
let mode = 'menu', g = null, armed = null, sel = null, hover = null, speed = 1, paused = false, acc = 0, clock = 0, shake = 0, check = null, bits = [], toastT = 0, blink = 0;
const say = (text, sec = 3.5) => { const s = document.createElement('span'); s.textContent = text; $('toast').replaceChildren(s); toastT = sec; };
const hush = () => { $('toast').replaceChildren(); toastT = 0; };
function burst(x, y, z, n, colours, v = 2.4, size = .13) { for (let i = 0; i < n && bits.length < 260; i++) { const a = Math.random() * 6.28, s = Math.random() * v; bits.push({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 1 + Math.random() * v, c: colours[i % colours.length], s: size * (.6 + Math.random() * .8), t: 0, life: .45 + Math.random() * .4 }); } }
const wx = v => v / 40 - 4.5, wz = v => v / 40 - 6.5;

function theme(i) { const T = THEMES[i]; scene.background = new THREE.Color(T.sky); scene.fog = null; sun.color.set(T.sun); sun.intensity = 2.3; sun.position.set(-7, 15, 6); }
function toMenu() {
  mode = 'menu'; g = null; armed = sel = null; paused = false; hush(); bits = [];
  $('hud').hidden = $('panel').hidden = $('veil').hidden = true; $('menu').hidden = false; dusk.visible = true;
  scene.background = new THREE.Color('#ffb36b'); scene.fog = new THREE.Fog('#ffb36b', 24, 60); sun.color.set('#ffd9a0'); sun.intensity = 2.6; sun.position.set(-6, 9, 9);
  buildMenu(ground); drawMenu(); resize();
}
const NOTE = { s: 'ลูกชาละวันเกราะหนา ใช้ลูกไกรทองหรือม้านิลมังกรจะคุ้มกว่า', c: 'ลูกครุฑบินตามเส้นประตรงเข้ายุ้ง ลูกไกรทองโยนไม่ถึง', b: 'ลูกยักษ์หลุดเข้าไปตัวเดียว เสียข้าว 3 กระสอบ', K: 'ลูกทศกัณฐ์เรียกลูกน้องออกมาทุกครั้งที่เลือดลดไปหนึ่งในสี่' };
function play_(game) {
  g = game; mode = 'game'; armed = sel = hover = null; paused = false; acc = 0; bits = []; check = g.save(); blink = 0;
  $('menu').hidden = $('veil').hidden = true; $('hud').hidden = $('panel').hidden = false; dusk.visible = false;
  theme(g.endless ? 3 : g.level); buildBoard(ground, g, g.endless ? 3 : g.level); makeCards(); prep(); refresh(); resize();
}
function prep() {
  store.run = g.save(); persist();
  const info = g.waveInfo(g.wave), news = Object.keys(info).find(k => NOTE[k] && !store.seen[k]);
  if (g.level === 0 && g.wave === 0 && !g.towers.length) say('แตะลูกสิงห์ที่แถบล่าง แล้วแตะช่องหญ้าใกล้ทางเดิน', 99);
  else if (news) { store.seen[news] = 1; persist(); say(NOTE[news], 7); }
}
function makeCards() {
  $('cards').replaceChildren(...[...g.L.use, 'bomb'].map(k => {
    const b = document.createElement('button'); b.className = 'card'; b.dataset.k = k;
    b.innerHTML = `<img alt="" src="${pics[k]}"><span class="n">${k === 'bomb' ? 'ประทัด' : TOWERS[k].short}</span><span class="p num">${k === 'bomb' ? 'ฟรี' : TOWERS[k].cost[0]}</span><i></i>`;
    b.onclick = () => {
      if (k === 'bomb' && g.bombCd > 0) { play('no'); return say('ประทัดพร้อมอีกใน ' + Math.ceil(g.bombCd) + ' วินาทีของคลื่น', 2); }
      if (k === 'bomb' && !g.enemies.length) { play('no'); return say('เก็บประทัดไว้ใช้ตอนศัตรูออกมาแล้ว', 2); }
      armed = armed === k ? null : k; play('tap');
      if (armed) say(k === 'bomb' ? 'แตะกลุ่มศัตรูเพื่อโยนประทัด' : TOWERS[k].name + ': ' + TOWERS[k].desc, 5); else hush();
      refresh();
    };
    return b;
  }));
}
function refresh() {
  if (!g) return;
  $('coins').textContent = g.coins; $('lives').textContent = g.lives;
  $('wave').textContent = 'คลื่น ' + Math.min(g.wave + 1, g.waveCount) + (g.endless ? '' : '/' + g.waveCount);
  $('speed').textContent = speed + '×';
  for (const c of $('cards').children) {
    const k = c.dataset.k; c.classList.toggle('on', armed === k); c.setAttribute('aria-pressed', armed === k);
    if (k !== 'bomb') c.classList.toggle('poor', g.coins < TOWERS[k].cost[0]); else c.lastChild.style.height = g.bombCd / 35 * 100 + '%';
  }
  const s = $('start'); s.disabled = g.running; s.textContent = g.running ? 'กำลังบุก' : 'ปล่อยคลื่น';
  const w = Math.min(g.wave, g.waveCount - 1), id = w + ':' + g.level + g.endless;
  if ($('next').dataset.id !== id) { $('next').dataset.id = id; $('next').innerHTML = Object.entries(g.waveInfo(w)).map(([k, n]) => `<span><img alt="${ENEMIES[k].name}" src="${pics[k]}">${n}</span>`).join(''); }
  $('shop').hidden = !!sel; $('info').hidden = !sel; if (sel) drawInfo();
}
function drawInfo() {
  const t = sel, S = TOWERS[t.k], up = g.upgradeCost(t), l = t.l, n = l + 1, key = [t.c, t.r, l, t.strong, up != null && g.coins >= up, g.refund(t), t.buff].join();
  if ($('info').dataset.key === key && $('info').firstChild) return; $('info').dataset.key = key;
  const arrow = (a, f = x => x) => up == null ? f(a[l]) : `${f(a[l])} เป็น <b style="font-size:inherit;color:var(--gold)">${f(a[n])}</b>`;
  const stat = S.buff ? 'เร่งเพื่อนรอบตัว ' + arrow(S.buff, x => Math.round(x * 100) + '%') : 'ความแรง ' + arrow(S.dmg) + (S.slow ? '<br>ลดความเร็วศัตรู ' + arrow(S.slow, x => Math.round((1 - x) * 100) + '%') : '<br>ระยะยิง ' + arrow(S.range));
  $('info').innerHTML = `<div class="row"><img alt="" src="${pics[t.k]}"><div class="t"><b>${S.name} ขั้น ${n}</b><div>${stat}${t.buff ? '<br>ได้แรงเชียร์จากจิ้งจอก +' + Math.round(t.buff * 100) + '%' : ''}</div></div><button class="ico" id="x" aria-label="ปิด">✕</button></div>
  <div class="row"><button class="plain" id="sell">ขาย ${g.refund(t)}</button>${S.buff ? '' : `<button class="plain" id="aim">เล็ง${t.strong ? 'ตัวอึดสุด' : 'ตัวหน้าสุด'}</button>`}<button class="go" id="up" ${up == null || g.coins < up ? 'disabled' : ''}>${up == null ? 'เต็มขั้น' : 'อัปเกรด ' + up}</button></div>`;
  $('x').onclick = () => { sel = null; refresh(); };
  $('sell').onclick = () => { g.sell(t); burst(wx(t.x), .4, wz(t.y), 12, ['#ffc02e', '#f1e2bd']); sel = null; play('tap'); changed(); };
  if ($('aim')) $('aim').onclick = () => { t.strong = !t.strong; play('tap'); changed(); };
  $('up').onclick = () => { if (g.upgrade(t)) { play('up'); burst(wx(t.x), .6, wz(t.y), 18, ['#ffc02e', '#fff']); changed(); } };
}
const changed = () => { if (!g.running && !g.over) { store.run = g.save(); persist(); } refresh(); };

// ---------- แตะบนกระดาน ----------
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3(), ndc = new THREE.Vector2();
function pick(e) {
  const r = view.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  ray.setFromCamera(ndc, cam); if (!ray.ray.intersectPlane(plane, hitP)) return null;
  const x = (hitP.x + 4.5) * 40, y = (hitP.z + 6.5) * 40; return { x, y, c: Math.floor(x / 40), r: Math.floor(y / 40) };
}
view.addEventListener('pointerdown', e => { if (mode === 'game' && !paused && !g.over && e.isPrimary) { view.setPointerCapture?.(e.pointerId); hover = pick(e); } });
view.addEventListener('pointermove', e => { if (hover && e.isPrimary) hover = pick(e); });
view.addEventListener('pointercancel', () => { hover = null; });
view.addEventListener('pointerup', e => {
  if (!hover || !e.isPrimary) return; const h = pick(e) || hover; hover = null; if (!g || g.over) return;
  if (armed === 'bomb') { if (g.bomb(h.x, h.y)) { armed = null; hush(); } return refresh(); }
  // ตัวละครสูงเลยช่องขึ้นไป แตะที่หัวก็ต้องเลือกได้
  const t = g.towerAt(h.c, h.r) || (!armed && g.towerAt(h.c, h.r + 1));
  if (t) { sel = t; armed = null; hush(); play('tap'); return refresh(); }
  if (sel) { sel = null; return refresh(); }
  if (!armed) { if (g.canPlace(h.c, h.r)) say('เลือกตัวละครจากแถบล่างก่อน แล้วค่อยแตะช่องที่จะวาง', 2.5); return; }
  if (g.coins < TOWERS[armed].cost[0]) { play('no'); return say('เงินยังไม่พอ', 2); }
  const n = g.build(armed, h.c, h.r); if (!n) { play('no'); return say('ช่องนี้วางไม่ได้', 1.6); }
  play('build'); burst(wx(n.x), .1, wz(n.y), 12, ['#e9c66d', '#c08a52'], 1.6);
  if (g.coins < TOWERS[armed].cost[0]) armed = null;
  if (g.level === 0 && g.wave === 0 && !g.running) say('วางเพิ่มได้จนเงินหมด พร้อมแล้วกด “ปล่อยคลื่น”', 99); else hush();
  changed();
});
$('start').onclick = () => { check = g.save(); if (g.start()) { store.run = check; persist(); hush(); play('start'); refresh(); } };
$('speed').onclick = () => { speed = speed % 3 + 1; play('tap'); refresh(); };
$('pause').onclick = () => pause();
$('mute').onclick = () => { store.mute = !store.mute; persist(); drawMenu(); play('tap'); };

// ---------- หน้าต่าง ----------
function dialog(html, buttons) {
  $('box').innerHTML = html; $('veil').hidden = false;
  buttons.forEach(([text, fn], i) => { const b = document.createElement('button'); b.className = i ? 'plain' : 'go'; b.textContent = text; b.onclick = () => { $('veil').hidden = true; play('tap'); fn(); }; $('box').append(b); });
  $('box').querySelector('button').focus({ preventScroll: true });
}
const begin = (l, endless) => play_(new Game(l, endless));
function pause() {
  if (mode !== 'game' || paused || g.over) return; paused = true; hover = null;
  dialog('<h2>พักก่อน</h2><p>ออกไปแล้วกลับมาเล่นต่อได้จากต้นคลื่นนี้</p>', [['เล่นต่อ', () => { paused = false; }], [store.mute ? 'เปิดเสียง' : 'ปิดเสียง', () => { store.mute = !store.mute; persist(); paused = false; pause(); }], ['เริ่มด่านใหม่', () => begin(g.level, g.endless)], ['กลับหน้าแรก', toMenu]]);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (ac) wake(); });
function finish() {
  armed = sel = null; refresh(); const { level, endless } = g;
  if (g.over === 'win') {
    store.stars[level] = Math.max(store.stars[level] || 0, g.stars); store.run = null; persist(); play('win');
    const n = level + 1 < LEVELS.length;
    dialog(`<div class="stars" aria-label="${g.stars} ดาว">${'★'.repeat(g.stars)}<u>${'★'.repeat(3 - g.stars)}</u></div><h2>ยุ้งข้าวปลอดภัย</h2><p>เหลือข้าว ${g.lives} จาก 10 กระสอบ${g.stars < 3 ? '<br>เหลือ 9 กระสอบขึ้นไปจะได้ 3 ดาว' : ''}</p>`, [n ? ['ไปด่าน ' + LEVELS[level + 1].name, () => begin(level + 1)] : ['เล่นไม่รู้จบ', () => begin(ENDLESS, true)], ['เล่นด่านนี้อีกครั้ง', () => begin(level)], ['กลับหน้าแรก', toMenu]]);
  } else {
    play('lose'); if (endless) { store.best = Math.max(store.best, g.wave); store.run = null; persist(); }
    dialog(`<h2>ข้าวหมดยุ้ง</h2><p>${endless ? `ผ่านมาได้ ${g.wave} คลื่น สถิติของคุณคือ ${store.best}` : `แพ้ที่คลื่น ${g.wave + 1} จาก ${g.waveCount}`}</p>`, [...(endless ? [] : [['ลองคลื่นนี้ใหม่', () => play_(Game.load(check))]]), ['เริ่มใหม่ทั้งหมด', () => begin(level, endless)], ['กลับหน้าแรก', toMenu]]);
  }
}
function drawMenu() {
  $('mute').textContent = store.mute ? 'เสียง: ปิด' : 'เสียง: เปิด';
  const r = store.run; $('resume').hidden = !r; if (r) { $('resume').textContent = `เล่นต่อ: ${r.endless ? 'ไม่รู้จบ' : LEVELS[r.level].name} คลื่น ${r.wave + 1}`; $('resume').onclick = () => play_(Game.load(store.run)); }
  const tile = (i, name, open, sub, go, th) => {
    const b = document.createElement('button'), c = document.createElement('canvas'), x = c.getContext('2d'), L = LEVELS[i], T = THEMES[th]; c.width = 90; c.height = 130;
    x.fillStyle = T.a; x.fillRect(0, 0, 90, 130); x.fillStyle = T.water; for (const d of L.deco.split(' ')) if (d[0] === 'p') { const [a, e] = d.slice(1).split(','); x.fillRect(a * 10, e * 10, 10, 10); }
    x.strokeStyle = T.path; x.lineWidth = 9; x.lineJoin = 'round'; for (const p of L.paths) { x.beginPath(); for (const [a, e] of p) x.lineTo(a * 10 + 5, e * 10 + 5); x.stroke(); }
    x.fillStyle = '#c22a22'; x.fillRect(L.barn[0] * 10 - 10, (L.barn[1] === 4 ? 4 : 12) * 10 - 3, 30, 13);
    const n = document.createElement('b'), s = document.createElement('span'); n.textContent = name; s.textContent = sub; s.className = 's';
    b.className = 'lv'; b.disabled = !open; b.append(c, n, s); b.onclick = () => { play('tap'); go(); }; return b;
  };
  $('levels').replaceChildren(...LEVELS.map((L, i) => { const s = store.stars[i] || 0, open = !i || store.stars[i - 1]; return tile(i, L.name, open, open ? '★'.repeat(s) + '☆'.repeat(3 - s) : 'ยังล็อก', () => begin(i), i); }),
    tile(ENDLESS, 'ไม่รู้จบ', !!store.stars[1], store.stars[1] ? 'สถิติ ' + store.best : 'ผ่านด่าน 2 ก่อน', () => begin(ENDLESS, true), 3));
}

// ---------- วาดแต่ละเฟรม ----------
const HEROLINE = [['drum', -1.62, .7, 1.2], ['rocket', 1.62, .7, 1.2], ['mortar', -.98, 1.4, 1.22], ['water', .98, 1.4, 1.2], ['sling', 0, 2.1, 1.5]]; // ลูกสิงห์พระเอกยืนกลางหน้าสุด
function drawGame(dt) {
  const prepT = !g.running && !g.over;
  marks.begin(); bars.begin();
  for (const t of g.towers) {
    t.busy = g.enemies.length > 0; shade(wx(t.x), .16, wz(t.y) + .2, .62); drawTower(actors, cast, t, clock);
    if (t.k === 'drum' && t.busy && !paused && Math.random() < dt * 3) bits.push({ x: wx(t.x) + (Math.random() - .5) * .7, y: 1, z: wz(t.y), vx: 0, vz: 0, vy: 2.6, c: Math.random() < .5 ? '#ff6fb5' : '#c08bff', s: .12, t: 0, life: .6 });
  }
  const ct = Math.cos(cast.tilt), st = Math.sin(cast.tilt);
  for (const e of g.enemies) {
    if (e.x < -50) continue; const C = CAST[e.k], y0 = e.e.fly ? .6 : 0;
    shade(wx(e.x), e.e.fly ? .02 : -.045, wz(e.y) + .12, C.h * .5); drawFoe(actors, cast, e);
    if (e.hp < e.max) {
      const s = e.k === 'K' ? 1.3 : e.k === 'b' ? .8 : .6, top = C.h + .06, m = new THREE.Matrix4().compose(new THREE.Vector3(wx(e.x), y0 + top * ct, wz(e.y) + .12 - top * st), cam.quaternion, new THREE.Vector3(1, 1, 1)), f = e.hp / e.max;
      bars.box(m, 0, -.05, 0, s + .05, .13, .001, '#3a160e'); bars.box(m, -(1 - f) * s / 2, -.02, .01, s * f, .07, .001, f > .5 ? '#8fdc3f' : f > .25 ? '#ffc02e' : '#ff5238');
    }
  }
  for (const s of g.shots) {
    const x = wx(s.x), z = wz(s.y), y = s.dur ? .5 + Math.sin((s.f || 0) * Math.PI) * (s.k === 'mortar' ? 1.7 : .2) : s.e.e.fly ? 1 : .55;
    if (s.k === 'sling') { actors.box(null, x, y, z, .15, .15, .15, '#cfd9ff', s.t * 12, s.t * 9); actors.box(null, x - (wx(s.tx) - x) * .08, y, z - (wz(s.ty) - z) * .08, .08, .08, .08, '#3f78e0'); }
    if (s.k === 'mortar') { const m = at(x, y, z, s.t * 8); actors.box(m, 0, 0, 0, .34, .16, .24, '#f2c230'); actors.box(m, 0, .16, 0, .36, .05, .26, '#fff3d9'); }
    if (s.k === 'water') for (let i = 0; i < 4; i++) actors.box(null, x - (s.tx - s.sx) / 40 * i * .09, y, z - (s.ty - s.sy) / 40 * i * .09, .13, .13, .13, i % 2 ? '#bdeefc' : '#3fc0ee');
    if (s.k === 'rocket') { actors.box(null, x, y, z, .24, .24, .24, '#2fe0d0', s.t * 11, s.t * 8); actors.box(null, x, y + .05, z, .15, .15, .15, '#eafffb', s.t * 9); if (!paused) bits.push({ x, y, z, vx: 0, vy: .3, vz: 0, c: Math.random() < .5 ? '#2fe0d0' : '#2b4a8a', s: .16, t: 0, life: .35 }); }
  }
  const [bx, , bz] = barnSpot(g), base = at(bx, 0, bz);
  for (let i = 0; i < g.lives; i++) { const side = i % 2 ? 1 : -1, j = i >> 1; sack(actors, base, side * (j < 2 ? .72 + j * .3 : j < 4 ? .72 + (j - 2) * .3 : .87), j < 2 ? 0 : j < 4 ? 0 : .3, j < 2 ? .82 : j < 4 ? .6 : .72); }
  // เส้นบอกทาง
  if (prepT) {
    const info = g.waveInfo(g.wave), dots = (path, c, y, gap) => { for (let d = (clock * 40) % gap; d < path.total; d += gap) { const p = posAt(path, d); marks.box(null, wx(p.x), y, wz(p.y), .16, .02, .16, c); } };
    if (Object.keys(info).some(k => !ENEMIES[k].fly)) g.paths.forEach(p => dots(p, '#fffaf0', -.03, 40)); if (info.c) g.airPaths.forEach(p => dots(p, '#2a293d', .05, 26));
  }
  if (armed && armed !== 'bomb') for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if (g.canPlace(c, r)) marks.box(null, c - 4, .01, r - 6, .86, .015, .86, '#ffffff');
  let R = 0, cx, cz, ok = true;
  if (sel) { R = TOWERS[sel.k].range[sel.l] / 40; cx = wx(sel.x); cz = wz(sel.y); }
  else if (armed && hover) {
    if (armed === 'bomb') { R = 58 / 40; cx = wx(hover.x); cz = wz(hover.y); }
    else { ok = g.canPlace(hover.c, hover.r); R = TOWERS[armed].range[0] / 40; cx = hover.c - 4; cz = hover.r - 6; if (ok) drawTower(actors, cast, { k: armed, x: (hover.c + .5) * 40, y: (hover.r + .5) * 40, kick: 0 }, clock); }
  }
  disc.visible = ring.visible = R > 0;
  if (R) for (const m of [disc, ring]) { m.position.set(cx, .06, cz); m.scale.set(R, 1, R); m.material.color.set(ok ? '#fff8dc' : '#ff4a30'); }
}
function handle(events) {
  for (const e of events) {
    const x = wx(e.x), z = wz(e.y);
    if (e.t === 'shoot') play(e.k); if (e.t === 'tick') burst(x, .5, z, 2, ['#fff3d9'], 1, .08); if (e.t === 'wet') burst(x, .4, z, 4, ['#8fe0fa', '#fff'], 1.2, .09);
    if (e.t === 'boom') { play('boom'); burst(x, .2, z, e.big ? 46 : 12, ['#ff6a2b', '#ffc02e', '#fff3d9', '#e8352a'], e.big ? 5 : e.r / 12, e.big ? .2 : .14); if (e.big) shake = .35; }
    if (e.t === 'die') { play('die'); burst(x, .4, z, e.k === 'K' ? 40 : 7, ['#fff', { r: '#8a5a34', l: '#ff8a5c', s: '#5fb84a', c: '#ffd23e', b: '#f0b429', K: '#6fd39c' }[e.k]], e.k === 'K' ? 5 : 2.2); bits.push({ x, y: .6, z, vx: 0, vz: 0, vy: 3.4, c: '#ffc02e', s: .2, t: 0, life: .7 }); }
    if (e.t === 'leak') { play('leak'); shake = .25; blink = .5; burst(x, .4, z, 10, ['#f1e2bd', '#fff']); }
    if (e.t === 'call') say('ลูกทศกัณฐ์เรียกลูกน้อง', 2);
    if (e.t === 'clear') { play('clear'); check = g.save(); prep(); if (!toastT) say(`ผ่านคลื่นแล้ว ได้โบนัส ${e.bonus}`, 3); }
    if (e.t === 'win' || e.t === 'lose') finish();
  }
}
let prev = performance.now(), hudT = 0;
function step(dt) {
  if (app.clientWidth !== W0 || app.clientHeight !== H0) resize();
  if (!paused) clock += dt; actors.begin(); cast.begin(); shadeN = 0; cast.tilt = mode === 'menu' ? .05 : .5;
  if (mode === 'menu') {
    marks.begin(); bars.begin(); disc.visible = ring.visible = false;
    const cheer = i => Math.abs(Math.sin(clock * 2.4 + i));
    HEROLINE.forEach(([k, x, z, size], i) => { shade(x, .01, z, .8 * size); cast.put(k, x, cheer(i) * .07, z, { size, flip: x > 0 && k !== 'water', roll: Math.sin(clock * 2.4 + i) * .04, sq: .98 + cheer(i) * .03 }); });
    cast.put('K', .1, -.1 + Math.sin(clock * .8) * .1, -4.6, { size: 1.72, roll: Math.sin(clock * .6) * .03 });
    cast.put('c', Math.sin(clock * .35) * 2.3, 3 + Math.sin(clock) * .15, -2.5, { size: .85, flip: Math.cos(clock * .35) < 0, roll: Math.sin(clock * 3) * .06 });
  } else {
    if (!paused && !g.over) { acc = Math.min(acc + dt * speed, .25); while (acc >= 1 / 60) { acc -= 1 / 60; g.step(1 / 60); } }
    if (g.events.length) { const ev = g.events; g.events = []; handle(ev); }
  }
  if (g) {
    drawGame(dt); if (toastT > 0 && !paused && (toastT -= dt) <= 0) hush();
    if ((hudT -= dt) <= 0) { hudT = .1; refresh(); } if (blink > 0) blink -= dt; $('lives').style.color = blink > 0 ? 'var(--gold)' : '';
  }
  const pd = paused ? 0 : dt;
  bits = bits.filter(p => { p.t += pd; if (p.t > p.life) return false; p.vy -= 9 * pd; p.x += p.vx * pd; p.z += p.vz * pd; p.y = Math.max(0, p.y + p.vy * pd); const s = p.s * (1 - p.t / p.life * .7); actors.box(null, p.x, p.y, p.z, s, s, s, p.c, p.t * 5, p.t * 4); return true; });
  actors.end(); marks.end(); bars.end(); cast.end(); shades.count = shadeN; shades.instanceMatrix.needsUpdate = true;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  shake = Math.max(0, shake - dt); scene.position.set(still ? 0 : Math.sin(clock * 70) * shake * .25, 0, still ? 0 : Math.cos(clock * 60) * shake * .25);
  gl.render(scene, cam);
}
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.1, (now - prev) / 1000); prev = now; if (!document.hidden) step(dt); }

// ---------- เก็บเกมลงเครื่องไว้เล่นตอนไม่มีเน็ต ----------
if (document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator && window.top === window) {
  const home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  $('offline').textContent = 'กำลังเก็บเกมลงเครื่อง…';
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { $('offline').textContent = home ? 'พร้อมเล่นโหมดเครื่องบินแล้ว' : 'กดแชร์ แล้วเลือก “เพิ่มไปยังหน้าจอโฮม” เพื่อเล่นแบบไม่มีเน็ต'; if (mode === 'menu') resize(); }).catch(() => { $('offline').textContent = 'ยังเก็บเกมลงเครื่องไม่ได้ ลองเปิดใหม่ตอนมีเน็ต'; });
}

await Promise.race([Promise.all(['400 16px Mitr', '600 16px Mitr'].map(f => document.fonts.load(f, 'กa'))), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
toMenu(); $('load').remove(); requestAnimationFrame(loop);
window.yungkhao = { get g() { return g; }, get cam() { return cam; }, step, begin, store };
