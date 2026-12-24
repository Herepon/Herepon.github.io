// กติกาเกมบินลูกกินรี: ไม่ยุ่งกับภาพ ทดสอบใน node ได้ (100 หน่วย = 1 เมตร, d = ระยะที่บินไป, y = ระดับเท้า)
const Core = (() => {
const TOP = 520, CEIL = 424, CY = 50, HW = 19, HH = 34, AHEAD = 1500, UP = 1750, DOWN = 1500, VMAX = 540, BX = 660;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
const BOSS = [
  { id: 'yak', name: 'ลูกยักษ์', hp: 50, acts: ['aim3', 'fan5', 'summon', 'wall'] },
  { id: 'chalawan', name: 'ลูกชาละวัน', hp: 75, acts: ['wave', 'aim4', 'wall', 'roll'] },
  { id: 'horse', name: 'ม้านิลมังกร', hp: 105, acts: ['beam2', 'aim5', 'wave', 'fan7'] },
  { id: 'thotsakan', name: 'ลูกทศกัณฐ์', hp: 145, acts: ['fan9', 'beam3', 'aim5', 'miss3', 'wall', 'summon'] },
];
const WORLDS = ['ป่าหิมพานต์', 'ตลาดน้ำยามเช้า', 'งานวัดกลางคืน', 'ฟากฟ้ากรุงลงกา'];
const HP = { donut: 3, tea: 6, durian: 9, skewer: 9 };
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - ax - dx * k, py - ay - dy * k); };
const ends = z => { const c = Math.cos(z.a) * z.l / 2, s = Math.sin(z.a) * z.l / 2; return [z.x - c, z.y - s, z.x + c, z.y + s]; };
class Run {
  // stage 0-11 = ด่าน, -1 = บินไม่รู้จบ; atBoss = เริ่มใหม่ที่หน้าบอส
  constructor(stage = 0, up = {}, seed = 1, atBoss = false) {
    this.stage = stage; this.endless = stage < 0; this.up = { dmg: 0, hp: 0, mag: 0, boat: 0, ...up }; this.seed = ((this.endless ? seed : 7001 + stage * 977) % 2147483646) + 1;
    this.world = this.endless ? 0 : stage / 3 | 0; this.boss = null; this.bossDef = !this.endless && stage % 3 === 2 ? BOSS[this.world] : null;
    this.len = this.endless ? Infinity : 19000 + stage * 900; this.maxHp = 3 + this.up.hp; this.dmg = 1 + .4 * this.up.dmg;
    Object.assign(this, { d: 0, y: 0, vy: 0, hold: false, ground: true, t: 0, hp: this.maxHp, coins: 0, seen: 0, kills: 0, hurt: 0, inv: 0, mag: 0, tri: 0, boat: 0, shield: false, speed: 0, shotT: 0, dead: false, won: false, id: 0, gen: 900, last: '', nPow: 5200, zaps: [], foes: [], bul: [], shots: [], items: [], beams: [], miss: [], cues: [], ev: [] });
    if (atBoss) { this.d = this.len - 700; this.gen = this.len; this.retry = true; } this.fill();
  }
  r() { return (this.seed = this.seed * 16807 % 2147483647) / 2147483647; }
  rr(a, b) { return a + (b - a) * this.r(); }
  pick(a) { return a[this.r() * a.length | 0]; }
  get dif() { return this.endless ? clamp(this.d / 130000, 0, 1) : clamp(this.stage / 11, 0, 1); }
  genDif(x) { return this.endless ? clamp(x / 130000, 0, 1) : clamp((this.stage + x / this.len * .8) / 11.8, 0, 1); }
  // ---------- สร้างด่าน ----------
  coin(x, y) { this.items.push({ id: ++this.id, k: 'coin', x, y: clamp(y, 22, TOP - 26) }); this.seen++; }
  coins_(x, y, n, kind = this.pick(['line', 'wave', 'arc', 'block', 'arrow'])) {
    if (kind === 'line') for (let i = 0; i < n; i++) this.coin(x + i * 42, y);
    else if (kind === 'wave') for (let i = 0; i < n + 3; i++) this.coin(x + i * 42, y + Math.sin(i * .55) * 62);
    else if (kind === 'arc') for (let i = 0; i < n + 2; i++) { const k = i / (n + 1); this.coin(x + i * 42, y - 60 + Math.sin(k * Math.PI) * 120); }
    else if (kind === 'block') for (let i = 0; i < Math.ceil(n * .7); i++) for (let j = -1; j < 2; j++) this.coin(x + i * 42, y + j * 40);
    else for (let i = 0; i < 6; i++) { this.coin(x + i * 38, y); if (i > 2) { this.coin(x + i * 38, y + (6 - i) * 32); this.coin(x + i * 38, y - (6 - i) * 32); } }
  }
  zap(x, y, a, l, w = 0) { this.zaps.push({ id: ++this.id, x, y, a, l, w }); }
  foe(k, x, y, o = {}) { const m = HP[k] * (1 + (this.endless ? this.genDif(x) * 1.6 : this.stage * .11)); this.foes.push({ id: ++this.id, k, x, y, y0: y, hp: m, max: m, t: this.r() * 6, ph: this.r() * 6, vx: 0, r: { donut: 27, tea: 29, durian: 31 }[k], cd: 1.1, ...o }); }
  cue(x, fn) { this.cues.push({ x, fn }); }
  fill() { while (this.gen < Math.min(this.d + AHEAD + 900, this.len - 700)) this.chunk(); }
  chunk() {
    const x = this.gen, D = this.genDif(x), v = this.speedAt(x), gap = v * (1.05 - .4 * D), W = this.endless ? 3 : this.world;
    if (x < 1900 && !this.endless || x < 1300) { this.coins_(x, 150, 7, 'wave'); this.gen = x + 700; return; }
    if (x > this.nPow) { this.nPow = x + this.rr(7600, 10500); this.items.push({ id: ++this.id, k: this.pick(['boat', 'mag', 'tri', 'shield', this.hp < this.maxHp ? 'heart' : 'boat']), x: x + 160, y: this.rr(130, 380) }); this.gen = x + 420; return; }
    const O = ['zap1', 'zap1', 'gate', 'donuts', 'coins']; if (W > 0 || this.stage > 0) O.push('tea', 'skewer', 'hzap'); if (D > .14) O.push('spin', 'durian', 'gate', 'tea'); if (D > .3) O.push('skewers', 'maze', 'donuts'); if (W > 1 && D > .3) O.push('beam'); if (D > .55) O.push('beam', 'spin2', 'skewers', 'maze');
    let k = this.pick(O); if (k === this.last) k = this.pick(O); this.last = k; let L = 0;
    if (k === 'coins') { this.coins_(x, this.rr(130, 400), 9); L = 420; }
    else if (k === 'zap1') { const n = 1 + (this.r() * (1.6 + D * 1.6) | 0); for (let i = 0; i < n; i++) { const l = this.rr(150, 220 + 30 * D), a = this.pick([Math.PI / 2, Math.PI / 4, -Math.PI / 4]), y = this.pick([110, 260, 410]); this.zap(x + i * gap * .95, y, a, l); this.coins_(x + i * gap * .95 - 70, y > 250 ? 85 : 430, 4, 'line'); } L = (n - 1) * gap * .95 + 120; }
    else if (k === 'gate') { const h = 215 - 35 * D, g = this.rr(h / 2 + 30, TOP - h / 2 - 30), lo = g - h / 2, hi = TOP - g - h / 2; if (lo > 55) this.zap(x, lo / 2, Math.PI / 2, lo - 10); if (hi > 55) this.zap(x, TOP - hi / 2, Math.PI / 2, hi - 10); this.coins_(x - 84, g, 5, 'line'); L = 100; }
    else if (k === 'hzap') { const y = this.rr(200, 320); this.zap(x + 170, y, 0, 340); this.coins_(x, y > 260 ? y - 120 : y + 120, 9, 'line'); L = 380; }
    else if (k === 'spin') { this.zap(x + 130, this.rr(190, 330), this.r() * 3, 210, this.pick([-1, 1]) * (1.1 + D * .6)); L = 260; }
    else if (k === 'spin2') { const s = this.pick([-1, 1]) * 1.5; this.zap(x + 130, 150, this.r() * 3, 190, s); this.zap(x + 130 + gap, 370, this.r() * 3, 190, -s); L = 260 + gap; }
    else if (k === 'maze') { const n = 2 + (this.r() * 2 | 0); let lo = this.r() < .5; for (let i = 0; i < n; i++, lo = !lo) { const l = 265 + 25 * D; this.zap(x + i * gap * .95, lo ? l / 2 : TOP - l / 2, Math.PI / 2, l - 10); this.coins_(x + i * gap * .95 - 42, lo ? 420 : 100, 3, 'line'); } L = (n - 1) * gap * .95 + 60; }
    else if (k === 'donuts') { const n = 3 + (D * 3 | 0), y = this.rr(150, 370), amp = this.rr(20, 80); for (let i = 0; i < n; i++) this.foe('donut', x + i * 85, y, { t: i * -.35, amp, vx: -40 }); L = n * 85; }
    else if (k === 'tea') { const n = 1 + (this.r() * (1 + D * 1.5) | 0); for (let i = 0; i < n; i++) this.foe('tea', x + 260 + i * 190, this.rr(120, 400), { vx: v * .22, amp: 50 }); this.coins_(x, this.rr(140, 380), 6, 'line'); L = 300 + n * 120; }
    else if (k === 'durian') { this.foe('durian', x + 340, 31, { vx: -120, hop: this.r() < .3 + D * .5 }); this.coins_(x, 330, 8, 'arc'); if (D > .4) this.foe('donut', x + 420, 360, { amp: 40, vx: -30 }); L = 360; }
    else if (k === 'skewer') { this.cue(x - 700, () => this.launch()); this.coins_(x, this.rr(150, 380), 8); L = 420; }
    else if (k === 'skewers') { const n = 2 + (D * 2.4 | 0); for (let i = 0; i < n; i++) this.cue(x - 700 + i * v * .55, () => this.launch()); this.coins_(x, this.rr(150, 380), 8, 'wave'); L = n * v * .5 + 200; }
    else if (k === 'beam') { this.cue(x - 560, () => this.lanes(D > .7 ? 3 : 2)); L = v * 1.7; }
    this.gen = x + L + gap;
  }
  launch() { if (this.miss.length < 5) { this.miss.push({ id: ++this.id, t: 1.15, y: this.y + CY, x: 0, hp: HP.skewer, on: false }); this.ev.push(['warn']); } }
  lanes(n) { const L = [65, 195, 325, 455]; while (L.length > n) L.splice(this.r() * L.length | 0, 1); for (const y of L) this.beams.push({ id: ++this.id, y, t: 0 }); this.ev.push(['charge']); }
  speedAt(x) { return this.endless ? 420 + 210 * (1 - Math.exp(-x / 60000)) : 405 + this.stage * 13; }
  // ---------- เดินเวลา ----------
  step(dt) {
    if (this.dead || this.won) return; this.t += dt; for (const k of ['inv', 'mag', 'tri', 'boat']) if (this[k] > 0) { this[k] = Math.max(0, this[k] - dt); if (k === 'boat' && !this.boat) { this.inv = 1.4; this.ev.push(['boatOff']); } }
    this.speed = this.speedAt(this.d) * Math.min(1, .5 + this.t * .6); this.d += this.speed * dt;
    this.vy = clamp(this.vy + (this.hold ? UP : -DOWN) * dt, -VMAX, VMAX * .9); this.y += this.vy * dt; const g0 = this.ground; if (this.y <= 0) { this.y = 0; if (this.vy < 0) this.vy = 0; } if (this.y >= CEIL) { this.y = CEIL; if (this.vy > 0) this.vy = 0; } this.ground = this.y <= 0; if (this.ground && !g0) this.ev.push(['land']);
    const px = this.d, py = this.y + CY, hit = (x, y, r) => { const dx = Math.max(0, Math.abs(x - px) - HW), dy = Math.max(0, Math.abs(y - py) - HH); return dx * dx + dy * dy < r * r; };
    for (let i = 0; i < this.cues.length; i++) if (this.d >= this.cues[i].x) { this.cues.splice(i--, 1)[0].fn(); }
    // ยิงขนนกเอง
    if ((this.shotT -= dt) <= 0) { const T = [...this.foes, ...this.miss.filter(m => m.on)]; if (this.boss?.on || T.some(o => o.x > px && o.x < px + 1000) || this.t % 3 < 1.2) { const n = this.tri > 0 || this.boat > 0 ? 3 : 1; for (let i = 0; i < n; i++) this.shots.push({ id: ++this.id, x: px + 34, y: py + 4, vy: (i - (n - 1) / 2) * 190, l: .95 }); this.ev.push(['shot']); } this.shotT = .175; }
    for (const s of this.shots) { s.x += (this.speed + 1050) * dt; s.y += s.vy * dt; s.l -= dt; if (s.l <= 0) continue; for (const o of this.foes) if (!o.gone && Math.abs(s.x - o.x) < o.r + 22 && Math.abs(s.y - o.y) < o.r + 12) { s.l = 0; this.harm(o, s); break; }
      if (s.l > 0) for (const m of this.miss) if (m.on && Math.abs(s.x - m.x) < 48 && Math.abs(s.y - m.y) < 18) { s.l = 0; m.hp -= this.dmg; this.ev.push(['hit', s.x, s.y]); if (m.hp <= 0) { m.gone = true; this.kills++; this.ev.push(['pop', m.x, m.y, 'skewer']); } break; }
      const b = this.boss; if (s.l > 0 && b?.on && Math.abs(s.x - b.x) < 62 && Math.abs(s.y - b.y) < 92) { s.l = 0; b.hp -= this.dmg; b.fl = .12; this.ev.push(['hit', s.x, s.y]); if (b.hp <= 0) this.win(); } }
    this.shots = this.shots.filter(s => s.l > 0); if (this.won) return;
    // สายฟ้า
    for (const z of this.zaps) { z.a += z.w * dt; if (Math.abs(z.x - px) < 260) { const e = ends(z); if (segDist(px, py, ...e) < 25 || segDist(px, py + 20, ...e) < 24 || segDist(px, py - 20, ...e) < 24) this.ouch('zap'); } }
    // ของอ้วนบินได้
    for (const o of this.foes) { if (o.x > px + 1250) continue; o.t += dt; o.x += o.vx * dt; if (o.k === 'durian') { if (o.hop) o.y = 31 + Math.abs(Math.sin(o.t * 2.1)) * 210; } else o.y = clamp(o.y0 + Math.sin(o.t * 2.3) * (o.amp || 40), 34, TOP - 34);
      if (o.k === 'tea' && o.x < px + 900 && o.x > px + 230 && (o.cd -= dt) <= 0) { o.cd = 1.9 - this.dif * .6; const a = Math.atan2(py - o.y, px - o.x), s = 300 + 70 * this.dif; this.bul.push({ id: ++this.id, k: 'pearl', x: o.x - 24, y: o.y, vx: this.speed + Math.cos(a) * s, vy: Math.sin(a) * s, r: 10 }); this.ev.push(['spit']); }
      if (hit(o.x, o.y, o.r - 5)) { if (this.boat > 0) { this.kill(o); } else { this.ouch(o.k); if (o.k !== 'durian') this.kill(o); } } }
    // ไม้ลูกชิ้นปิ้ง
    for (const m of this.miss) { if (!m.on) { m.t -= dt; if (m.t > .32) m.y += clamp(py - m.y, -420 * dt, 420 * dt); m.y = clamp(m.y, 30, TOP - 30); if (m.t <= 0) { m.on = true; m.x = px + 1060; this.ev.push(['launch']); } } else { m.x -= (430 + 160 * this.dif) * dt; if (hit(m.x - 30, m.y, 9) || hit(m.x + 10, m.y, 11)) { m.gone = true; this.ev.push(['pop', m.x, m.y, 'skewer']); this.ouch('skewer'); } } }
    // ลำแสง: เตือน 1.1 วิ ยิง 0.8 วิ
    for (const b of this.beams) { const t0 = b.t; b.t += dt; if (t0 < 1.15 && b.t >= 1.15) this.ev.push(['beam']); if (b.t > 1.2 && b.t < 1.9 && Math.abs(py - b.y) < HH + 13) this.ouch('beam'); }
    for (const b of this.bul) { b.x += b.vx * dt; if (b.wv) { b.t = (b.t || 0) + dt; b.y = b.y0 + Math.sin(b.t * 3.2 + b.ph) * b.wv; } else b.y += b.vy * dt; if (hit(b.x, b.y, b.r - 2)) { b.gone = true; this.ouch('bullet'); } }
    for (const i of this.items) { const dx = i.x - px, dy = i.y - py, q = Math.hypot(dx, dy); if (i.k === 'coin') { const R = this.mag > 0 || this.boat > 0 ? 430 : 66 + this.up.mag * 22; if (q < R && dx > -140) { const s = Math.min(1, dt * (this.mag > 0 ? 9 : 7)); i.x += (px + this.speed * dt - i.x) * s; i.y += (py - i.y) * s; if (q < 160) i.x += this.speed * dt * .8; } } if (Math.abs(i.x - px) < 38 && Math.abs(i.y - py) < 56) { i.got = true; this.take(i); } }
    // เก็บกวาด
    const near = o => !o.gone && o.x > px - 520; this.zaps = this.zaps.filter(near); this.foes = this.foes.filter(near); this.items = this.items.filter(i => !i.got && i.x > px - 520); this.bul = this.bul.filter(b => near(b) && b.y > -40 && b.y < TOP + 60 && b.x < px + 1500); this.miss = this.miss.filter(m => !m.gone && (!m.on || m.x > px - 560)); this.beams = this.beams.filter(b => b.t < 2.1);
    if (this.endless) { const w = Math.floor(this.d / 50000) % 4; if (w !== this.world) { this.world = w; this.ev.push(['world', w]); } } else if (!this.bossDef) { if (this.d >= this.len) this.win(); } else this.fight(dt);
    this.fill();
  }
  harm(o, s) { o.hp -= this.dmg; o.fl = .1; this.ev.push(['hit', s.x, s.y]); if (o.hp <= 0) this.kill(o); }
  kill(o) { if (o.gone) return; o.gone = true; this.kills++; this.ev.push(['pop', o.x, o.y, o.k]); const n = { donut: 1, tea: 3, durian: 4 }[o.k]; for (let i = 0; i < n; i++) this.items.push({ id: ++this.id, k: 'coin', x: o.x + 40 + i * 34, y: clamp(o.y + (i % 2 ? 16 : -16), 24, TOP - 26), bonus: 1 }); }
  ouch(why) { if (this.inv > 0 || this.dead || this.won) return; if (this.boat > 0) { this.boat = 0; this.inv = 1.8; this.ev.push(['boatOff', 1]); return; } if (this.shield) { this.shield = false; this.inv = 1.5; this.ev.push(['unshield']); return; } this.hp--; this.hurt++; this.inv = 1.8; this.ev.push(['ouch', why]); if (this.hp <= 0) { this.dead = why; this.ev.push(['dead', why]); } }
  take(i) { this.ev.push(['take', i.k, i]); if (i.k === 'coin') { this.coins++; if (!i.bonus) this.got = (this.got || 0) + 1; } else if (i.k === 'boat') { this.boat = 9 + 1.5 * this.up.boat; } else if (i.k === 'mag') this.mag = 9 + this.up.mag * 2; else if (i.k === 'tri') this.tri = 11; else if (i.k === 'shield') this.shield = true; else if (i.k === 'heart') this.hp = Math.min(this.maxHp, this.hp + 1); }
  win() { this.won = true; this.stars = this.retry ? 1 : 1 + (this.hurt === 0) + ((this.got || 0) >= this.seen * .5); if (this.boss) { this.boss.hp = 0; this.coins += 25 + this.world * 15; } else this.coins += 10; this.ev.push(['won']); }
  // ---------- บอส ----------
  fight(dt) {
    if (this.d < this.len) return; let b = this.boss; if (!b) { const B = this.bossDef; b = this.boss = { ...B, max: B.hp, x: this.d + 1300, y: 260, off: 1300, on: false, t: 0, i: 0, cd: 1.6, q: [], tell: 0, fl: 0, act: 0 }; this.ev.push(['boss']); }
    b.t += dt; b.fl = Math.max(0, b.fl - dt); b.act = Math.max(0, b.act - dt); if (b.off > BX) { b.off = Math.max(BX, b.off - 380 * dt); if (b.off === BX) b.on = true; } b.x = this.d + b.off; b.y = 250 + Math.sin(b.t * .85) * 135 + Math.sin(b.t * 2.1) * 18; if (!b.on) return;
    const rage = b.hp < b.max * .5; for (const q of b.q) q.t -= dt; for (const q of b.q.filter(q => q.t <= 0)) q.fn(); b.q = b.q.filter(q => q.t > 0);
    if ((b.cd -= dt) <= 0) { const k = b.acts[b.i++ % b.acts.length], n = +k.slice(-1) || 0, py = () => this.y + CY, sp = 330 + this.world * 22, sh = (vx, vy, o = {}) => this.bul.push({ id: ++this.id, k: { yak: 'club', chalawan: 'bubble', horse: 'fire', thotsakan: 'bell' }[b.id], x: b.x - 60, y: b.y + 10, vx: this.speed + vx, vy, r: 14, ...o }), later = (t, fn) => b.q.push({ t, fn }); b.act = .9; this.ev.push(['tell', k]); const W = .55; let L = 1.6;
      if (k.startsWith('aim')) { for (let i = 0; i < n; i++) later(W + i * .42, () => { const a = Math.atan2(py() - b.y - 10, -b.off + 60); sh(Math.cos(a) * sp, Math.sin(a) * sp); this.ev.push(['spit']); }); L += n * .42; }
      else if (k.startsWith('fan')) later(W, () => { const c = Math.atan2(py() - b.y - 10, -b.off + 60), g = n > 7 ? .17 : .2; for (let i = 0; i < n; i++) { const a = c + (i - (n - 1) / 2) * g + g / 2; sh(Math.cos(a) * sp * .85, Math.sin(a) * sp * .85); } this.ev.push(['spit']); });
      else if (k === 'wall') { const m = rage && this.world ? 2 : 1; for (let j = 0; j < m; j++) later(W + j * 1.35, () => { const g = clamp(Math.round((py() - 32) / 57 + this.rr(-2.6, 2.6)), 1, 7); for (let i = 0; i < 9; i++) if (Math.abs(i - g) > 1) sh(-sp * .8, 0, { y: 32 + i * 57, r: 13 }); this.ev.push(['spit']); }); L += m * .9; }
      else if (k === 'wave') { for (let i = 0; i < 9; i++) later(W + i * .3, () => { sh(-sp * .8, 0, { wv: 95, y0: clamp(b.y, 130, 390), ph: 0, y: b.y, r: 13 }); if (!(i % 3)) this.ev.push(['spit']); }); L += 2.6; }
      else if (k === 'summon') { later(W, () => { const m = 3 + (rage ? 1 : 0); for (let i = 0; i < m; i++) this.foe('donut', b.x + 40 + i * 80, b.y, { t: -i * .35, amp: 90, vx: this.speed - 250, hp: 2.5, max: 2.5 }); this.ev.push(['roar']); }); L += .8; }
      else if (k === 'roll') { later(W, () => { this.foe('durian', b.x, 31, { vx: this.speed - 330, hop: true, t: 0 }); if (rage) this.foe('durian', b.x + 260, 31, { vx: this.speed - 330, hop: true, t: 1 }); this.ev.push(['roar']); }); L += 1.2; }
      else if (k.startsWith('beam')) { later(.1, () => this.lanes(n)); L += 1.6; } else if (k.startsWith('miss')) { for (let i = 0; i < n; i++) later(.2 + i * .5, () => this.launch()); L += 1.9; }
      if (this.up && b.i % 5 === 4 && this.hp < this.maxHp) later(1, () => this.items.push({ id: ++this.id, k: 'heart', x: this.d + 1100, y: this.rr(130, 390) })); b.cd = L * (rage ? .82 : 1); }
  }
}
return { Run, BOSS, WORLDS, TOP, CEIL, CY, BX, ends, HP };
})();
if (typeof module !== 'undefined') module.exports = Core;
