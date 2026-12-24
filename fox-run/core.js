// กติกาเกมวิ่ง: ไม่ยุ่งกับภาพ ทดสอบใน node ได้ (หน่วย 100 = 1 เมตร, d = ระยะที่วิ่งไปข้างหน้า)
const Core = (() => {
const LW = 90, H = 118, RAMP = 240, WLEN = 460, ZONE = 60000, G = 2440, V0 = 781, SLIDE = .62, FLYY = 300;
const TOP = { low: 48, high: 190, wall: 170, wagon: H }, BOT = { high: 70 };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const speedAt = d => 740 + 660 * (1 - Math.exp(-d / 110000));
class Run {
  constructor(seed = 1, up = {}) {
    this.seed = (seed % 2147483646) + 1; this.up = { mag: 0, dbl: 0, fly: 0, ...up };
    Object.assign(this, { d: 0, x: 0, lane: 0, from: 0, y: 0, vy: 0, air: false, slide: 0, buf: null, bufT: 0, speed: 0, slow: 0, score: 0, coins: 0, flames: 0, fly: 0, inv: 0, shield: false, mag: 0, dbl: 0, stumble: 0, bump: 0, t: 0, dead: null, obs: [], items: [], ev: [], gen: 1500, path: 0, nFlame: 2600, nPower: 9000, id: 0 });
    this.fill();
  }
  r() { return (this.seed = this.seed * 16807 % 2147483647) / 2147483647; }
  pick(a) { return a[this.r() * a.length | 0]; }
  // ---------- สร้างทาง: ทุกแถวมีเลนที่ผ่านได้เสมอ ----------
  put(k, lane, z, o = {}) { this.obs.push({ id: ++this.id, k, lane, z, len: k === 'wagon' ? WLEN : k === 'wall' ? 50 : 24, v: 0, skin: this.r() * 3 | 0, ...o }); }
  coin(lane, z, y = 34) { this.items.push({ id: ++this.id, k: 'coin', x: lane * LW, y, z }); }
  line(lane, z, n, y = 34) { for (let i = 0; i < n; i++) this.coin(lane, z + i * 72, y); }
  arc(lane, z) { const w = speedAt(z) * .32; for (let i = -2; i <= 2; i++) this.coin(lane, z + i * w * .42, 34 + 118 * (1 - (i * .42) ** 2)); }
  special(lane, z, y = 44) { // ดวงไฟหางและของวิเศษแทรกตามระยะ
    if (z > this.nPower) { this.nPower = z + 14000 + this.r() * 9000; this.items.push({ id: ++this.id, k: this.pick(['mag', 'shield', 'dbl']), x: lane * LW, y, z }); return true; }
    if (z > this.nFlame) { this.nFlame = z + 3600 + this.r() * 3200; this.items.push({ id: ++this.id, k: 'flame', x: lane * LW, y, z }); return true; }
    return false;
  }
  fill() { while (this.gen < this.d + 6000) this.segment(); }
  segment() {
    const z = this.gen, dif = clamp(z / 160000, 0, 1), sp = speedAt(z), gap = sp * (1.12 - .34 * dif), nz = Math.ceil(z / ZONE) * ZONE;
    if (nz - z < 1400) { this.line(this.path, z, 6); this.gen = nz + 900; return; }       // เว้นช่วงซุ้มประตูเปลี่ยนฉาก
    const k = this.r();
    if (k < .5 || z < 5000) {
      const n = 3 + (this.r() * 3 | 0); let q = z;
      for (let i = 0; i < n; i++, q += gap) {
        const p = clamp(this.path + (this.r() * 3 | 0) - 1, -1, 1); this.path = p; const act = this.r(), easy = z < 5000;
        for (let l = -1; l < 2; l++) { if (l === p) continue; if (this.r() < (easy ? .6 : .72 + .2 * dif)) this.put(this.pick(['low', 'high', 'wall', 'wall']), l, q); }
        if (act < .3 && (!easy || i)) { this.put('low', p, q); this.arc(p, q); }
        else if (act < .5 && (!easy || i)) { this.put('high', p, q); this.line(p, q - 108, 4, 26); }
        else if (!this.special(p, q)) this.line(p, q - 72, 3);
        if (i < n - 1 && this.r() < .5) this.special(p, q + gap * .5);
      }
      this.gen = q + gap * .2;
    } else if (k < .82) {                                                                 // ขบวนเกวียนจอด บางขบวนมีทางลาดให้ขึ้นวิ่งบนหลังคา
      const open = this.pick([-1, 0, 1]), n = 2 + (this.r() * 3 | 0), z0 = z + gap * .3; this.path = open; let ramp = false;
      for (let l = -1; l < 2; l++) { if (l === open || (l !== 0 && open === 0 && this.r() < .25)) continue; const rp = !ramp && this.r() < .75, off = rp ? RAMP : this.r() * 200; ramp ||= rp; for (let i = 0; i < n; i++) this.put('wagon', l, z0 + off + i * (WLEN + 12), { ramp: rp && !i, skin: (l + 2) % 3 }); if (rp) { if (!this.special(l, z0 + off + 500, H + 44)) this.line(l, z0 + off + 60, n * 5, H + 34); else this.line(l, z0 + off + 700, n * 4 - 2, H + 34); } }
      const L = n * (WLEN + 12) + RAMP; for (let q = z0 + gap * .5; q < z0 + L - gap * .3; q += gap) { const a = this.r(); if (a < .32) { this.put('low', open, q); this.arc(open, q); } else if (a < .55) { this.put('high', open, q); this.line(open, q - 108, 4, 26); } else if (!this.special(open, q)) this.line(open, q, 4); }
      this.gen = z0 + L + gap * .75;
    } else {                                                                              // เกวียนวิ่งสวน
      const open = clamp(this.path + this.pick([-1, 0, 1]), -1, 1), n = 1 + (this.r() * 2 | 0); this.path = open; const other = [-1, 0, 1].filter(l => l !== open), v = 300 + 220 * dif, z0 = z + gap * .4;
      for (const l of dif > .15 && this.r() < .6 ? other : [this.pick(other)]) { const off = this.r() * 500; for (let i = 0; i < n; i++) this.put('wagon', l, z0 + off + i * (WLEN + 12), { v, skin: (l + 2) % 3 }); }
      const L = n * (WLEN + 12) + 500; if (!this.special(open, z0 + 200)) this.line(open, z0, 8); this.gen = z0 + L + gap * .7;
    }
  }
  // ---------- ปุ่ม ----------
  input(a) {
    if (this.dead) return; const mv = a === 'l' ? -1 : a === 'r' ? 1 : 0;
    if (mv) { const n = this.lane + mv; if (n < -1 || n > 1) return; this.from = this.lane; this.lane = n; this.ev.push(['side', mv]); return; }
    if (this.fly > 0) return;
    if (a === 'u') { if (!this.air) { this.vy = V0; this.air = true; this.slide = 0; this.buf = null; this.ev.push(['jump']); } else { this.buf = 'u'; this.bufT = .16; } }
    if (a === 'd') { if (this.air) { this.vy = Math.min(this.vy, -1300); this.buf = 'd'; this.bufT = .5; } else { this.slide = SLIDE; this.ev.push(['slide']); } }
  }
  floor() { // พื้นใต้เท้า: ถนน ทางลาด หรือหลังคาเกวียน
    let f = 0; for (const o of this.obs) { if (o.k !== 'wagon' || o.gone || Math.abs(this.x - o.lane * LW) >= 54) continue; const u = this.d - o.z; if (u > -18 && u < o.len + 18 && this.y > H - 34) f = H; else if (o.ramp && u > -RAMP && u <= -18) { const h = H * clamp((u + RAMP) / (RAMP - 20), 0, 1); if (this.y > h - 40) f = Math.max(f, h); } } return f;
  }
  smash(o) { o.gone = true; this.ev.push(['smash', o]); }
  trip(o, side) {
    if (this.inv > 0 && !side) return this.smash(o);
    if (this.bump > 0) return; this.bump = .5;
    if (this.inv > 0) return;
    if (this.stumble > 0) return this.die('caught'); this.stumble = 6; this.slow = .7; this.ev.push(['stumble']);
  }
  crash(o) { if (this.inv > 0) return this.smash(o); if (this.shield) { this.shield = false; this.inv = 1.3; this.ev.push(['unshield']); return this.smash(o); } this.die('crash'); }
  die(why) { if (this.dead) return; if (why === 'caught' && this.shield) { this.shield = false; this.inv = 1.3; this.stumble = 0; this.ev.push(['unshield']); return; } this.dead = why; this.ev.push(['dead', why]); }
  revive() { this.dead = null; this.obs = this.obs.filter(o => o.z > this.d + 1700 || o.z + o.len < this.d - 100); this.inv = 2.5; this.stumble = 0; this.slide = 0; this.x = this.lane * LW; this.slow = 0; }
  step(dt) {
    if (this.dead) return; this.t += dt; for (const k of ['fly', 'inv', 'mag', 'dbl', 'stumble', 'bump', 'slow', 'slide', 'bufT']) if (this[k] > 0) { this[k] = Math.max(0, this[k] - dt); if (k === 'fly' && !this.fly) { this.inv = 2.4; this.air = true; this.vy = 0; this.ev.push(['land9']); } }
    const pd = this.d; this.speed = speedAt(this.d) * (this.slow > 0 ? .78 : 1) * (this.fly > 0 ? 1.35 : 1) * Math.min(1, .45 + this.t * .6); this.d += this.speed * dt; this.score += this.speed * dt / 100 * (this.dbl > 0 ? 2 : 1);
    const tx = this.lane * LW, m = LW / .15 * dt; this.x += clamp(tx - this.x, -m, m);
    for (const o of this.obs) if (o.v && o.z - this.d < 4200) o.z -= o.v * dt;
    // แนวตั้ง
    if (this.fly > 0) { this.y += (FLYY - this.y) * Math.min(1, dt * 5); this.air = true; this.vy = 0; }
    else { const f = this.floor(); if (this.air) { this.vy -= G * dt; this.y += this.vy * dt; if (this.y <= f && this.vy <= 0) { this.y = f; this.vy = 0; this.air = false; this.ev.push(['land']); if (this.bufT > 0 && this.buf) { const b = this.buf; this.buf = null; this.input(b); } } } else if (this.y > f + 14) { this.air = true; this.vy = 0; } else this.y = f; }
    // ชน
    const hgt = this.slide > 0 ? 52 : 120;
    if (this.fly <= 0) for (const o of this.obs) {
      if (o.gone || o.done) continue; const z0 = o.z, z1 = o.z + o.len; if (this.d + 18 < (o.ramp ? z0 - RAMP : z0) || this.d - 18 > z1) continue; const ox = o.lane * LW, dx = Math.abs(this.x - ox); if (dx >= 54) continue;
      if (o.ramp && this.d + 18 < z0) { const h = H * clamp((this.d - z0 + RAMP) / (RAMP - 20), 0, 1); if (this.y < h - 42) this.side(o, ox); continue; }
      const tol = o.k === 'wagon' ? 34 : 14; if (this.y > TOP[o.k] - tol || this.y + hgt < (BOT[o.k] || 0)) continue;
      if (o.k === 'low') { o.done = true; this.trip(o); continue; }
      const front = pd + 18 <= z0 + (o.v + this.speed) * dt + 2 && dx < 38; if (front) this.crash(o); else this.side(o, ox); if (this.dead) break;
    }
    // เก็บของ
    for (const i of this.items) {
      if (i.got) continue; const dz = i.z - this.d; if (dz > 620) continue; const py = this.y + (this.slide > 0 ? 24 : 46);
      if (this.mag > 0 && i.k === 'coin' && dz > -60) { const k = Math.min(1, dt * 9 * (1 - Math.max(0, dz) / 700)); i.x += (this.x - i.x) * k; i.y += (py - i.y) * k; }
      if (Math.abs(dz) < 30 + this.speed * dt && Math.abs(i.x - this.x) < 46 && Math.abs(i.y - py) < 74) { i.got = true; this.take(i); }
    }
    if (this.obs.length && this.obs[0].z + this.obs[0].len < this.d - 900) this.obs = this.obs.filter(o => o.z + o.len > this.d - 700);
    if (this.items.length && this.items[0].z < this.d - 900) this.items = this.items.filter(i => i.z > this.d - 300 && !i.got);
    this.fill();
  }
  side(o, ox) { if (this.inv > 0) return this.smash(o); const s = Math.sign(this.x - ox) || (this.from - o.lane) || 1; this.x = ox + s * 54; if (this.lane === o.lane) { this.lane = clamp(o.lane + s, -1, 1); if (this.lane === o.lane) return this.crash(o); } this.trip(o, true); }
  take(i) {
    this.ev.push(['take', i.k, i]);
    if (i.k === 'coin') { this.coins++; this.score += this.dbl > 0 ? 2 : 1; } else if (i.k === 'mag') this.mag = 8 + 2 * this.up.mag; else if (i.k === 'dbl') this.dbl = 10 + 3 * this.up.dbl; else if (i.k === 'shield') this.shield = true;
    else if (i.k === 'flame') { if (this.fly > 0) return; if (++this.flames >= 9) this.soar(); }
  }
  soar() { this.flames = 0; this.fly = 6 + this.up.fly; this.slide = 0; this.stumble = 0; this.ev.push(['fly']); let l = this.lane; const sp = speedAt(this.d) * 1.35, z1 = this.d + sp * (this.fly - .5); for (let z = this.d + sp * .7, n = 0; z < z1; z += 85, n++) { if (n % 9 === 8) l = clamp(l + (this.r() < .5 ? -1 : 1), -1, 1); this.items.push({ id: ++this.id, k: 'coin', x: l * LW, y: FLYY + 40, z }); } this.items.sort((a, b) => a.z - b.z); }
}
return { Run, LW, H, RAMP, WLEN, ZONE, FLYY, SLIDE, speedAt };
})();
if (typeof module !== 'undefined') module.exports = Core;
