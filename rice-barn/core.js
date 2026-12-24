// กติกาเกมล้วน ๆ ไม่มีการวาดภาพ (รันใน Node เพื่อทดสอบสมดุลได้)
const CELL = 40, COLS = 9, ROWS = 13;

const TOWERS = {
  sling:  { name: 'ลูกสิงห์', short: 'ลูกสิงห์', desc: 'พระเอกของเรา ยิงเร็ว ยิงได้ทั้งพื้นและฟ้า', cost: [50, 45, 90], range: [92, 100, 110], dmg: [8, 14, 24], cd: [.55, .5, .42], air: 1, ground: 1 },
  mortar: { name: 'ลูกไกรทอง', short: 'ไกรทอง', desc: 'โยนข้าวกล่องระเบิดเป็นวง โยนไม่ถึงตัวที่บิน', cost: [90, 75, 140], range: [105, 115, 125], dmg: [18, 32, 56], cd: [1.7, 1.6, 1.4], splash: [34, 38, 44], ground: 1 },
  water:  { name: 'ลูกกินรี', short: 'กินรี', desc: 'ปล่อยแสงโฮโลแกรม ทำให้ศัตรูเดินช้าลง', cost: [70, 55, 100], range: [78, 88, 98], dmg: [3, 6, 10], cd: [.5, .45, .4], slow: [.6, .5, .4], splash: [20, 24, 28], air: 1, ground: 1 },
  rocket: { name: 'ม้านิลมังกร', short: 'นิลมังกร', desc: 'พ่นลูกไฟมังกร ยิงไกล แรง ทะลุเกราะ', cost: [140, 110, 190], range: [165, 180, 200], dmg: [60, 110, 190], cd: [2.4, 2.2, 1.9], pierce: 1, air: 1, ground: 1 },
  drum:   { name: 'จิ้งจอกเก้าหาง', short: 'จิ้งจอก', desc: 'ไลฟ์เชียร์ให้เพื่อนรอบตัวยิงเร็วขึ้น', cost: [80, 70, 120], range: [62, 62, 86], buff: [.2, .32, .45] },
};

const ENEMIES = {
  r: { name: 'ลูกลิงลพบุรี', hp: 22, spd: 46, arm: 0, coin: 5, hurt: 1, size: 9 },
  l: { name: 'ลูกลิงตัวจี๊ด', hp: 11, spd: 74, arm: 0, coin: 4, hurt: 1, size: 8 },
  s: { name: 'ลูกชาละวัน', hp: 48, spd: 26, arm: 5, coin: 9, hurt: 1, size: 10, note: 'เกราะหนา' },
  c: { name: 'ลูกครุฑ', hp: 22, spd: 40, arm: 0, coin: 7, hurt: 1, size: 10, fly: 1, note: 'บินตรงเข้ายุ้ง' },
  b: { name: 'ลูกยักษ์', hp: 140, spd: 34, arm: 2, coin: 18, hurt: 3, size: 14 },
  K: { name: 'ลูกทศกัณฐ์', hp: 850, spd: 20, arm: 3, coin: 120, hurt: 10, size: 20, note: 'บอส เรียกลูกน้อง' },
};

// คลื่น: "ชนิด จำนวน /ระยะห่างวินาที @เวลาเริ่ม"  คั่นด้วยเว้นวรรค
const LEVELS = [
  { name: 'ทุ่งหน้าบ้าน', coins: 170, hp: 1.15, grow: .1, use: ['sling', 'mortar'], barn: [4, 11],
    paths: [[[1, -1], [1, 3], [7, 3], [7, 7], [1, 7], [1, 10], [4, 10], [4, 11]]],
    deco: 't4,1 h5,5 b8,1 p3,5 b8,9 h7,10',
    waves: ['r6/1', 'r10/.8', 'l8/.6', 'r8/.7 l8/.5', 's5/1.4', 'r12/.5 s4/1.2@4', 'l16/.35 s5/1.2@3', 'r10/.5 b2/3@3 l10/.4'] },
  { name: 'ริมคลอง', coins: 200, hp: 1.25, grow: .1, use: ['sling', 'mortar', 'water'], barn: [7, 11],
    paths: [[[7, -1], [7, 2], [2, 2], [2, 5], [6, 5], [6, 8], [2, 8], [2, 11], [6, 11]]],
    deco: 'p0,3 p0,4 p0,5 p0,6 p0,7 p0,8 t8,4 b4,0 h4,9 t0,11 p0,9',
    waves: ['r8/.8', 'l10/.5', 'c4/1.2', 'r12/.5 c4/1@4', 's8/1.1', 'l16/.4 c4/1.1@4', 'b3/2.5 r12/.5@2', 's8/.9 c8/.7@4', 'b4/2 l20/.3@4 s6/1'] },
  { name: 'ดงตาล', coins: 240, hp: 1.35, grow: .1, use: ['sling', 'mortar', 'water', 'rocket'], barn: [3, 11],
    paths: [[[-1, 1], [7, 1], [7, 4], [1, 4], [1, 9], [4, 9], [4, 6], [7, 6], [7, 11], [4, 11]]],
    deco: 't0,3 t5,3 t8,8 t0,11 h3,7 b8,12 t8,2 h5,10',
    waves: ['r10/.7', 's6/1.2 l8/.4', 'c8/.8', 'b3/2.2', 'l24/.28 s6/1@3', 'c10/.6 r14/.4@3', 'b5/1.8 c6/.8@4', 's14/.7', 'l20/.25 b5/1.6@3 c8/.7@6', 'K1/1 r20/.6@3'] },
  { name: 'ทางสองแพร่ง', coins: 300, hp: 1.5, grow: .13, use: ['sling', 'mortar', 'water', 'rocket', 'drum'], barn: [4, 11],
    paths: [[[1, -1], [1, 2], [3, 2], [3, 5], [1, 5], [1, 9], [4, 9], [4, 11]], [[7, -1], [7, 3], [5, 3], [5, 6], [7, 6], [7, 9], [4, 9], [4, 11]]],
    deco: 'p4,0 t0,3 t8,1 b0,7 h8,11 h0,11 b8,5',
    waves: ['r12/.6', 'l16/.4', 's8/1 c6/.9@3', 'r20/.35 b2/2@4', 'c14/.5', 'b6/1.5', 'l30/.2 s10/.8@3', 'b6/1.4 c10/.6@3', 's16/.5 r20/.3@4', 'K1/1 b6/1.6@5 c12/.6@8'] },
  { name: 'เขาหลังบ้าน', coins: 330, hp: 1.7, grow: .13, use: ['sling', 'mortar', 'water', 'rocket', 'drum'], barn: [4, 4],
    paths: [[[0, -1], [0, 11], [8, 11], [8, 1], [2, 1], [2, 9], [6, 9], [6, 7], [4, 7], [4, 5]]],
    deco: 't4,0 h1,12 b7,12 p4,10 t7,2 h4,8 b1,5 p5,10',
    waves: ['r16/.5', 'l24/.3', 's12/.8 c6/.8@3', 'b6/1.4', 'c10/.9', 'r30/.25 b4/1.6@3', 's20/.5 c10/.6@4', 'K1/1 l24/.3@3', 'b12/1', 'c18/.6 s14/.6@2', 'l40/.15 b10/1@3', 'K2/7 b8/1.2@4 c16/.5@8'] },
];

function parseWave(text) {
  let after = 0; const out = [];
  for (const g of text.split(' ')) {
    const m = g.match(/^(\w)(\d+)\/([\d.]+)(?:@([\d.]+))?$/), n = +m[2], gap = +m[3], t0 = m[4] ? +m[4] : after;
    for (let i = 0; i < n; i++) out.push({ t: t0 + i * gap, k: m[1] });
    after = Math.max(after, t0 + n * gap + 1);
  }
  return out.sort((a, b) => a.t - b.t);
}
function endlessWave(w) {
  const n = w + 1, p = [];
  p.push(['r', 'l', 's', 'c'][w % 4] + (w % 4 === 3 ? 4 + n : 10 + n) + '/' + Math.max(.18, .7 - n * .02).toFixed(2));
  if (w > 1) p.push(['c', 'b', 'l', 's'][w % 4] + Math.ceil(4 + n * .6) + '/' + Math.max(.4, 1.3 - n * .03).toFixed(2) + '@3');
  if (w % 5 === 4) p.push('K' + Math.ceil(n / 10) + '/6@4');
  return p.join(' ');
}
const centre = ([c, r]) => ({ x: c * CELL + CELL / 2, y: r * CELL + CELL / 2 });
function buildPath(points) {
  const p = points.map(centre), len = [0];
  for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
  return { p, len, total: len[len.length - 1] };
}
function posAt(path, d) {
  const { p, len } = path; let i = 1;
  while (i < p.length - 1 && len[i] < d) i++;
  const f = Math.min(1, Math.max(0, (d - len[i - 1]) / (len[i] - len[i - 1]))), a = p[i - 1], b = p[i];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, dx: Math.sign(b.x - a.x), dy: Math.sign(b.y - a.y) };
}
const MAX_LIVES = 10;

class Game {
  constructor(level, endless) {
    const L = endless ? { ...LEVELS[level], use: Object.keys(TOWERS), coins: 260, hp: 1.1 } : LEVELS[level];
    Object.assign(this, { level, L, endless: !!endless, coins: L.coins, lives: MAX_LIVES, wave: 0, running: false, over: null, time: 0, clock: 0,
      queue: [], towers: [], enemies: [], shots: [], events: [], bombCd: 0, spawned: 0 });
    this.paths = L.paths.map(buildPath);
    this.barn = { x: (L.barn[0] + .5) * CELL, y: (L.barn[1] + 1) * CELL };
    this.airPaths = L.paths.map(q => {
      const a = centre(q[0]), b = this.barn;
      return { p: [a, b], len: [0, Math.hypot(a.x - b.x, a.y - b.y)], total: Math.hypot(a.x - b.x, a.y - b.y) };
    });
    this.blocked = new Set();
    for (const q of L.paths) for (let i = 1; i < q.length; i++) {
      let [c, r] = q[i - 1]; const [c2, r2] = q[i];
      for (;;) { this.blocked.add(c + ',' + r); if (c === c2 && r === r2) break; c += Math.sign(c2 - c); r += Math.sign(r2 - r); }
    }
    this.pathCells = new Set(this.blocked);
    this.deco = L.deco.split(' ').map(s => { const [c, r] = s.slice(1).split(',').map(Number); return { k: s[0], c, r }; });
    for (const d of this.deco) this.blocked.add(d.c + ',' + d.r);
    for (let c = -1; c < 2; c++) for (let r = 0; r < 2; r++) this.blocked.add((L.barn[0] + c) + ',' + (L.barn[1] + r));
  }
  get waveCount() { return this.endless ? Infinity : this.L.waves.length; }
  waveText(w = this.wave) { return this.endless ? endlessWave(w) : this.L.waves[w]; }
  waveInfo(w) { const n = {}; for (const e of parseWave(this.waveText(w))) n[e.k] = (n[e.k] || 0) + 1; return n; }
  hpScale(w = this.wave) { return this.L.hp * (1 + this.L.grow * w) * (this.endless ? 1.07 ** w : 1); }
  towerAt(c, r) { return this.towers.find(t => t.c === c && t.r === r); }
  canPlace(c, r) { return c >= 0 && r >= 0 && c < COLS && r < ROWS && !this.blocked.has(c + ',' + r) && !this.towerAt(c, r); }
  build(k, c, r) {
    const cost = TOWERS[k].cost[0];
    if (this.coins < cost || !this.canPlace(c, r)) return null;
    this.coins -= cost;
    const t = { k, c, r, l: 0, x: (c + .5) * CELL, y: (r + .5) * CELL, wait: 0, ang: -Math.PI / 2, kick: 0, spent: cost, fresh: cost, strong: false };
    this.towers.push(t); return t;
  }
  upgradeCost(t) { return t.l < 2 ? TOWERS[t.k].cost[t.l + 1] : null; }
  upgrade(t) {
    const cost = this.upgradeCost(t);
    if (cost == null || this.coins < cost) return false;
    this.coins -= cost; t.l++; t.spent += cost; t.fresh += cost; return true;
  }
  // เงินที่ลงไปก่อนปล่อยคลื่นได้คืนเต็ม หลังจากนั้นได้คืน 70%
  refund(t) { return t.fresh + Math.floor((t.spent - t.fresh) * .7); }
  sell(t) { this.coins += this.refund(t); this.towers.splice(this.towers.indexOf(t), 1); }
  start() {
    if (this.running || this.over) return false;
    this.queue = parseWave(this.waveText()); this.clock = 0; this.running = true;
    for (const t of this.towers) t.fresh = 0;
    return true;
  }
  spawn(k, path, d = 0) {
    const e = ENEMIES[k], hp = Math.round(e.hp * this.hpScale());
    this.enemies.push({ k, e, hp, max: hp, d, path, route: (e.fly ? this.airPaths : this.paths)[path], ox: (Math.random() - .5) * 12, oy: (Math.random() - .5) * 12, slow: 1, slowT: 0, flash: 0, calls: 3, x: -99, y: -99, dx: 1, dy: 0, ph: Math.random() * 6 });
  }
  hit(e, dmg, pierce) {
    if (e.dead) return;
    e.hp -= Math.max(1, dmg - (pierce ? 0 : e.e.arm)); e.flash = .1;
    if (e.k === 'K') while (e.calls > 0 && e.hp < e.max * e.calls / 4) {
      e.calls--; if (e.hp > 0) { for (let i = 0; i < 4; i++) this.spawn('r', e.path, Math.max(0, e.d - 8 + i * 9)); this.events.push({ t: 'call', x: e.x, y: e.y }); }
    }
    if (e.hp <= 0) { e.dead = true; this.coins += e.e.coin; this.events.push({ t: 'die', x: e.x, y: e.y, k: e.k, coin: e.e.coin }); }
  }
  blast(x, y, rad, dmg, o = {}) {
    for (const e of [...this.enemies]) if (!e.dead && (o.air || !e.e.fly) && Math.hypot(e.x - x, e.y - y) < rad + e.e.size * .6) {
      if (o.slow) { e.slow = Math.min(e.slowT > 0 ? e.slow : 1, e.k === 'K' ? (1 + o.slow) / 2 : o.slow); e.slowT = 1.1; }
      this.hit(e, dmg, o.pierce);
    }
  }
  bomb(x, y) {
    if (this.bombCd > 0 || this.over) return false;
    this.bombCd = 35; this.blast(x, y, 58, 45 * this.hpScale(), { air: 1, pierce: 1 }); this.events.push({ t: 'boom', x, y, r: 58, big: 1 }); return true;
  }
  target(t, S) {
    let best = null, score = -1e9;
    for (const e of this.enemies) {
      if (e.dead || (e.e.fly ? !S.air : !S.ground) || Math.hypot(e.x - t.x, e.y - t.y) > S.range[t.l]) continue;
      let s = e.d - e.route.total;
      if (t.strong) s += e.hp * 1000;
      if (t.k === 'water' && e.slowT > .4) s -= 5000;
      if (s > score) { score = s; best = e; }
    }
    return best;
  }
  step(dt) {
    if (this.over) return;
    this.time += dt;
    if (this.running) {
      this.clock += dt; this.bombCd = Math.max(0, this.bombCd - dt);
      while (this.queue.length && this.queue[0].t <= this.clock) this.spawn(this.queue.shift().k, this.spawned++ % this.paths.length);
    }
    for (const e of this.enemies) {
      if (e.slowT > 0) e.slowT -= dt; else e.slow = 1;
      e.flash -= dt; e.d += e.e.spd * e.slow * dt;
      const p = posAt(e.route, e.d); e.x = p.x + e.ox; e.y = p.y + e.oy; if (p.dx) e.dx = p.dx; e.dy = p.dy;
      if (e.d >= e.route.total && !e.dead) { e.dead = true; this.lives = Math.max(0, this.lives - e.e.hurt); this.events.push({ t: 'leak', x: e.x, y: e.y, n: e.e.hurt }); }
    }
    for (const t of this.towers) {
      const S = TOWERS[t.k]; t.kick = Math.max(0, t.kick - dt * 4);
      if (S.buff) { if (this.enemies.length && (t.wait -= dt) <= 0) { t.wait = .5; t.kick = 1; } continue; }
      let buff = 0;
      for (const d of this.towers) if (d.k === 'drum' && Math.hypot(d.x - t.x, d.y - t.y) <= TOWERS.drum.range[d.l]) buff = Math.max(buff, TOWERS.drum.buff[d.l]);
      t.buff = buff; t.wait -= dt * (1 + buff);
      if (t.wait > 0) continue;
      const e = this.target(t, S); if (!e) { t.wait = 0; continue; }
      t.wait = S.cd[t.l]; t.kick = 1; t.ang = Math.atan2(e.y - t.y, e.x - t.x);
      const shot = { k: t.k, l: t.l, x: t.x, y: t.y - 8, sx: t.x, sy: t.y - 8, e, t: 0, ang: t.ang };
      if (t.k === 'mortar') { shot.dur = .6; const q = posAt(e.route, e.d + e.e.spd * e.slow * .6); shot.tx = q.x + e.ox; shot.ty = q.y + e.oy; }
      if (t.k === 'water') { shot.dur = .16; shot.tx = e.x; shot.ty = e.y; }
      this.shots.push(shot); this.events.push({ t: 'shoot', k: t.k });
    }
    for (const s of this.shots) {
      const S = TOWERS[s.k]; s.t += dt;
      if (s.dur) {
        const f = Math.min(1, s.t / s.dur); s.x = s.sx + (s.tx - s.sx) * f; s.y = s.sy + (s.ty - s.sy) * f; s.f = f;
        if (f >= 1) {
          s.done = true;
          this.blast(s.x, s.y, S.splash[s.l], S.dmg[s.l], { slow: S.slow && S.slow[s.l], air: S.air });
          this.events.push(s.k === 'mortar' ? { t: 'boom', x: s.x, y: s.y, r: S.splash[s.l] } : { t: 'wet', x: s.x, y: s.y });
        }
      } else {
        if (!s.e.dead) { s.tx = s.e.x; s.ty = s.e.y; }
        const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), v = (s.k === 'rocket' ? 260 : 380) * dt;
        s.ang = Math.atan2(dy, dx);
        if (d <= v + 4) { s.done = true; if (!s.e.dead) this.hit(s.e, S.dmg[s.l], S.pierce); this.events.push({ t: s.k === 'rocket' ? 'boom' : 'tick', x: s.tx, y: s.ty, r: 16 }); }
        else { s.x += dx / d * v; s.y += dy / d * v; }
      }
    }
    this.shots = this.shots.filter(s => !s.done);
    this.enemies = this.enemies.filter(e => !e.dead);
    if (this.lives <= 0) { this.over = 'lose'; this.running = false; this.events.push({ t: 'lose' }); }
    else if (this.running && !this.queue.length && !this.enemies.length) {
      this.running = false; const bonus = 35 + 8 * Math.min(this.wave, 15); this.coins += bonus; this.wave++;
      if (this.wave >= this.waveCount) { this.over = 'win'; this.events.push({ t: 'win' }); } else this.events.push({ t: 'clear', bonus });
    }
  }
  get stars() { return this.lives >= 9 ? 3 : this.lives >= 5 ? 2 : 1; }
  save() { return { level: this.level, endless: this.endless, wave: this.wave, coins: this.coins, lives: this.lives, bombCd: this.bombCd, towers: this.towers.map(({ k, c, r, l, spent, fresh, strong }) => ({ k, c, r, l, spent, fresh, strong })) }; }
  static load(s) {
    const g = new Game(s.level, s.endless); Object.assign(g, { wave: s.wave, coins: 1e9, lives: s.lives, bombCd: s.bombCd || 0 });
    for (const t of s.towers) { const n = g.build(t.k, t.c, t.r); if (n) Object.assign(n, t); }
    g.coins = s.coins; return g;
  }
}
if (typeof module !== 'undefined') module.exports = { Game, LEVELS, TOWERS, ENEMIES, CELL, COLS, ROWS, posAt };
