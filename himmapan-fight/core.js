// กติกาการต่อสู้ทั้งหมด ไม่ยุ่งกับหน้าจอ จึงจำลองใน node ได้ (60 จังหวะต่อวินาที, y = ความสูงจากพื้น)
const Core = (() => {
const WALL = 470, G = .62;
const hitIn = (o, n) => ({ ...o, ...n });

// ---------- ท่าพื้นฐานที่ทุกตัวมี ----------
// s ง้าง, a โดน, r เก็บท่า, reach ระยะ, lo-hi ช่วงความสูงที่โดน, hs ชะงัก, push ผลัก, kd ล้ม
const N = {
  jab: { p: 'jab', limb: 'hf', s: 4, a: 3, r: 8, dmg: 4, reach: 74, lo: 70, hi: 108, hs: 17, push: 3, chain: { p: 'cross', k: 'kick' } },
  cross: { p: 'cross', limb: 'hb', s: 5, a: 3, r: 11, dmg: 5, reach: 82, lo: 66, hi: 106, hs: 19, push: 3.5, adv: 2, chain: { p: 'upper', k: 'round' } },
  upper: { p: 'upper', limb: 'hf', s: 6, a: 5, r: 21, dmg: 9, reach: 66, lo: 50, hi: 170, hs: 20, push: 2.5, up: 10.5, kd: 1, adv: 2.5 },
  hook: { p: 'hook', limb: 'hb', s: 11, a: 4, r: 15, dmg: 10, reach: 86, lo: 56, hi: 100, hs: 25, push: 6, gd: 34, adv: 4, gut: 1, chain: { k: 'round' } },
  kick: { p: 'kick', limb: 'ff', s: 8, a: 4, r: 14, dmg: 7, reach: 98, lo: 54, hi: 92, hs: 21, push: 4.5, gut: 1, chain: { k: 'round', p: 'cross' } },
  round: { p: 'round', limb: 'ff', s: 9, a: 4, r: 20, dmg: 10, reach: 100, lo: 84, hi: 128, hs: 22, push: 6, kd: 1, up: 5 },
  sweep: { p: 'sweep', limb: 'ff', s: 7, a: 4, r: 19, dmg: 7, reach: 100, lo: 0, hi: 18, hs: 20, push: 2, kd: 1, up: 4, low: 1 },
  airp: { p: 'airp', limb: 'hb', s: 4, a: 16, r: 8, dmg: 7, reach: 70, lo: 0, hi: 80, hs: 23, push: 4, air: 1, pose: (f, ph) => [ph ? 'airp' : 'jump'] },
  airk: { p: 'airk', limb: 'ff', s: 5, a: 16, r: 8, dmg: 8, reach: 84, lo: 10, hi: 70, hs: 23, push: 5, air: 1, pose: (f, ph) => [ph ? 'airk' : 'jump'] },
  throw: { p: 'throw', s: 5, a: 3, r: 24, dmg: 12, reach: 46, lo: 40, hi: 100, grab: 1, limb: 'hf' },
};
for (const k in N) N[k].k = k;

// ---------- ท่าพิเศษ ----------
const cast = (f, ph, t) => [ph === 0 ? 'cast0' : t < f.mv.s + 14 ? 'cast1' : 'idle', ph ? .6 : .25];
const shoot = (extra, at = 14, r = 22) => ({ s: at, a: 1, r, noHit: 1, sp: 1, limb: null, pose: cast, at: { [at]: (S, f) => { for (const e of [].concat(extra)) S.shot(f, { ...e }); } }, ...(extra.mv || {}) });
const SP = {
  singh: { name: 'คำรามสิงห์', cd: 170, ai: 'far', ...shoot({ kind: 'roar', vx: 7.5, y: 78, r: 34, life: 60, dmg: 11, hs: 26, push: 7 }) },
  yak: { name: 'กระทืบแผ่นดิน', cd: 240, ai: 'far', s: 20, a: 6, r: 24, dmg: 8, reach: 70, lo: 0, hi: 40, kd: 1, up: 6, push: 4, sp: 1, limb: 'ff', armor: 1, pose: (f, ph) => [ph ? 'stomp1' : 'stomp0', ph ? .7 : .25],
    at: { 20: (S, f) => { S.shot(f, { kind: 'quake', vx: 7, y: 0, r: 26, life: 70, dmg: 11, kd: 1, up: 8, push: 2, ground: 1 }); S.shot(f, { kind: 'quake', vx: -7, y: 0, r: 26, life: 70, dmg: 11, kd: 1, up: 8, push: 2, ground: 1 }); S.ev('shake', { p: 14 }); S.ev('boom', { x: f.x, y: 0 }); } } },
  fox: { name: 'เงาเก้าหาง', cd: 190, ai: 'any', s: 24, a: 6, r: 22, dmg: 10, reach: 100, lo: 0, hi: 130, kd: 1, up: 7, push: 5, sp: 1, limb: 'ff', pose: (f, ph, t) => [ph === 0 ? (t < 18 ? 'cast0' : 'kick0') : 'round1', .6],
    at: { 4: (S, f) => { S.ev('poof', { x: f.x, y: 60, id: f.id }); f.inv = 18; f.hide = 14; }, 16: (S, f, o) => { f.x = clampX(o.x + o.face * -62); f.face = Math.sign(o.x - f.x) || 1; S.ev('poof', { x: f.x, y: 60, id: f.id }); } } },
  garuda: { name: 'โฉบเวหา', cd: 170, ai: 'mid', s: 14, a: 34, r: 14, dmg: 12, reach: 62, lo: -10, hi: 90, kd: 1, up: 6, push: 6, sp: 1, limb: 'ff', fly: 1, pose: (f, ph, t) => [ph === 0 ? 'jump' : ph === 1 && f.y > 0 ? 'dive' : 'crouch', .4],
    at: { 3: (S, f) => { f.vy = 13; f.vx = f.face * 2; }, 14: (S, f) => { f.vy = -7.5; f.vx = f.face * 11; } }, each: (S, f, o, t) => { if (t > 15 && f.y <= 0 && t < 48) { f.t = 48; f.vx = 0; S.ev('dust', { x: f.x }); } } },
  monkey: { name: 'ลูกหมุนลพบุรี', cd: 160, ai: 'mid', s: 9, a: 34, r: 12, dmg: 5, reach: 64, lo: 0, hi: 90, hs: 18, push: 2, every: 9, max: 3, sp: 1, pose: (f, ph, t) => ph === 1 ? ['ball', .6, { spin: (t - 9) * .42 }] : [ph ? 'idle' : 'crouch', .5, ph === 2 ? { spin: 0 } : {}], each: (S, f, o, t) => { f.vx = t > 9 && t < 43 ? f.face * 8.5 : 0; } },
  kinnari: { name: 'ขนนกพิรุณ', cd: 180, ai: 'far', ...shoot([-1, 0, 1].map(i => ({ kind: 'feather', vx: 8.5, vy: i * 1.5 + .2, y: 74 + i * 8, r: 13, life: 75, dmg: 5, hs: 20, push: 3 })), 13) },
  chalawan: { name: 'งับกลืนน้ำ', cd: 190, ai: 'near', s: 19, a: 6, r: 24, dmg: 16, reach: 104, lo: 30, hi: 110, kd: 1, up: 7, push: 3, sp: 1, unblock: 1, limb: null, gut: 1, bite: 1, pose: (f, ph) => [ph === 0 ? 'cast0' : 'cast1', ph ? .8 : .25], each: (S, f, o, t) => { f.vx = t > 15 && t < 25 ? f.face * 8 : 0; if (t === 19) S.ev('bite', { x: f.x + f.face * 70, y: 78, face: f.face }); } },
  horse: { name: 'ควบมังกร', cd: 180, ai: 'mid', s: 12, a: 26, r: 18, dmg: 13, reach: 48, lo: 10, hi: 110, kd: 1, up: 6, push: 8, sp: 1, armor: 1, limb: null, pose: (f, ph) => [ph === 0 ? 'crouch' : ph === 1 ? 'dash' : 'idle', .5], each: (S, f, o, t) => { f.vx = t > 12 && t < 38 && !f.conn ? f.face * 12 : 0; } },
  kraithong: { name: 'หอกสัตตโลหะ', cd: 170, ai: 'far', ...shoot({ kind: 'spear', vx: 14, y: 80, r: 16, life: 60, dmg: 11, hs: 26, push: 8 }, 17, 20) },
  thotsakan: { name: 'หมัดสิบกร', cd: 190, ai: 'near', s: 10, a: 34, r: 18, dmg: 3.2, reach: 100, lo: 30, hi: 125, hs: 16, push: 1.6, every: 6, max: 6, sp: 1, arms: 1, pose: (f, ph) => [ph === 0 ? 'cast0' : ph === 1 ? 'jab1' : 'idle', ph === 1 ? .8 : .35, ph === 1 ? { flurry: 1 } : {}], each: (S, f, o, t) => { f.vx = t > 10 && t < 44 ? f.face * 1.6 : 0; } },
};

// ---------- ไม้ตาย (เกจเต็ม 100) ----------
const SEQ = ['jab1', 'cross1', 'kick1', 'jab1', 'cross1', 'hook1', 'kick1', 'cross1', 'round1', 'upper1'];
const rush = (name, o = {}) => ({ name, s: 8, a: 26, r: 26, sup: 1, dmg: 0, noHit: 1, limb: null, ai: 'mid', rush: 1, weapon: o.weapon, fx: o.fx,
  pose: (f, ph, t) => f.lock ? [f.lock > 60 ? 'upper1' : SEQ[(f.lock / 6 | 0) % 9], .75, { limb: SEQ[(f.lock / 6 | 0) % 9][0] === 'k' || SEQ[(f.lock / 6 | 0) % 9][0] === 'r' ? 'ff' : SEQ[(f.lock / 6 | 0) % 9][0] === 'j' ? 'hf' : 'hb' }] : [ph === 0 ? 'charge' : ph === 1 ? 'dash' : 'idle', .4],
  each(S, f, o, t) {
    const dx = (o.x - f.x) * f.face;
    if (!f.lock) {
      if (t < 8 || t > 34) { f.vx = 0; return; } f.vx = f.face * 15;
      if (dx > -20 && dx < 76 && Math.abs(o.y - f.y) < 90 && !untouch(o)) {
        if (S.blocks(o, f)) { S.hit(f, o, { dmg: 9, gd: 40, push: 9, hs: 20, sp: 1, reach: 0 }); f.t = 35; f.vx = 0; }
        else { f.lock = 1; o.st = 'held'; o.t = 0; o.y = 0; f.vx = 0; }
      } return;
    }
    f.lock++; f.t = 20; f.vx = 0; o.x = clampX(f.x + f.face * 66); if (Math.abs(o.x - f.x) < 60) f.x = o.x - f.face * 66; o.face = -f.face; o.st = 'held'; o.t = 0; o.y = 4 + (f.lock % 6 < 3 ? 4 : 0);
    if (f.lock % 6 === 0 && f.lock <= 54) S.hit(f, o, { dmg: 2.1, hold: 1, sp: 1, raw: 1, light: 1 });
    if (f.lock === 64) { f.lock = 0; f.t = 35; o.st = 'hit'; S.hit(f, o, { dmg: 13, kd: 1, up: 13, push: 6, sp: 1, raw: 1, heavy: 1 }); }
  } });
const beam = (name, kind) => ({ name, s: 22, a: 44, r: 24, sup: 1, dmg: 4.4, reach: 700, lo: 30, hi: 112, hs: 20, push: 1.2, every: 6, max: 8, limb: null, ai: 'far', beam: kind, sp: 1, raw: 1, pose: (f, ph) => [ph === 0 ? 'charge' : ph === 1 ? 'cast1' : 'idle', .35] });
const rain = (name, kind) => ({ name, s: 18, a: 50, r: 14, sup: 1, noHit: 1, limb: null, ai: 'far', pose: (f, ph) => [ph === 2 ? 'idle' : 'win', .3], each: (S, f, o, t) => { if (t >= 18 && t < 66 && t % 5 === 3) { const i = (t - 18) / 5 | 0; S.shot(f, { kind, abs: 1, x: clampX(o.x + (S.rnd() - .5) * 170 - f.face * 60 + o.vx * 14), y: 420, vx: f.face * 3.2, vy: -13, r: 26, life: 60, dmg: 6.4, hs: 24, push: 1.5, sup: 1, up: i > 6 ? 7 : 3, raw: 1 }); } } });
const SU = {
  singh: rush('ราชสีห์คำรณ', { fx: 'lion' }), monkey: rush('ร้อยหมัดหนุมาน', { fx: 'clone' }), kraithong: rush('เพลงหอกปราบชาละวัน', { weapon: 'spear', fx: 'spear' }), fox: rush('ระบำจิ้งจอกเพลิง', { fx: 'flame' }),
  kinnari: rain('พิรุณแสงหิมพานต์', 'light'), garuda: rain('พายุขนนกครุฑ', 'wing'), horse: beam('ลมหายใจมังกร', 'dragon'), thotsakan: beam('สิบเศียรพิฆาต', 'ten'),
  yak: { name: 'กระบองถล่มภพ', s: 30, a: 6, r: 30, sup: 1, dmg: 36, reach: 210, lo: 0, hi: 130, kd: 1, up: 13, push: 5, sp: 1, raw: 1, heavy: 1, limb: null, weapon: 'club', ai: 'near', big: 1.55, armor: 1, pose: (f, ph, t) => [ph === 0 ? 'slam0' : t < 52 ? 'slam1' : 'idle', ph === 0 ? .2 : .7], at: { 30: (S, f) => { S.ev('shake', { p: 22 }); S.ev('boom', { x: f.x + f.face * 120, y: 0, big: 1 }); } }, each: (S, f, o, t) => { f.vx = t > 8 && t < 28 ? f.face * 5 : 0; } },
  chalawan: { name: 'ชาละวันกลืนฟ้า', s: 40, a: 4, r: 30, sup: 1, noHit: 1, limb: null, ai: 'any', jaws: 1, pose: (f, ph) => [ph === 0 ? 'charge' : 'win', .3], each: (S, f, o, t) => { if (t === 1) f.jx = o.x; if (t < 22) f.jx += Math.max(-7, Math.min(7, o.x - f.jx)); if (t === 40) { S.ev('jaws', { x: f.jx }); S.ev('shake', { p: 20 }); if (Math.abs(o.x - f.jx) < 78 && o.y < 170 && !untouch(o)) S.hit(f, o, { dmg: 35, kd: 1, up: 14, push: 1, sp: 1, raw: 1, heavy: 1 }); } } },
};
// spd เดิน, pow แรง, def อึด, tall ความสูงตัว
const CAST = {
  singh: { name: 'ลูกสิงห์', role: 'พระเอก พนักงานสถานี นอนน้อย', spd: 3.5, pow: 1, def: 1, tall: 146 },
  yak: { name: 'ลูกยักษ์', role: 'พี่จัดหนัก ช้าแต่หมัดหนัก', spd: 2.7, pow: 1.06, def: 1.02, tall: 162 },
  fox: { name: 'จิ้งจอกเก้าหาง', role: 'น้องเทรนด์ หายตัวไปโผล่ข้างหลัง', spd: 4, pow: .94, def: .92, tall: 146 },
  garuda: { name: 'ลูกครุฑ', role: 'พี่ฟิต จ้าวเวหา', spd: 3.9, pow: 1, def: 1, tall: 142 },
  monkey: { name: 'ลูกลิงลพบุรี', role: 'พี่ตัวช่วย เร็วที่สุดในสถานี', spd: 4.4, pow: 1.07, def: 1.1, tall: 136 },
  kinnari: { name: 'ลูกกินรี', role: 'ป้าน จดทุกหมัดที่ออก', spd: 3.5, pow: 1, def: .98, tall: 144 },
  chalawan: { name: 'ลูกชาละวัน', role: 'เจ๋ ใจเย็น งับไม่ปล่อย', spd: 3.2, pow: 1.14, def: 1.18, tall: 146 },
  horse: { name: 'ม้านิลมังกร', role: 'น้า พุ่งชนไม่หยุด', spd: 3.7, pow: 1.04, def: 1.02, tall: 150 },
  kraithong: { name: 'ลูกไกรทอง', role: 'เพื่อนบ้าน มือหอก', spd: 3.6, pow: 1.02, def: 1.03, tall: 142 },
  thotsakan: { name: 'ลูกทศกัณฐ์', role: 'เจ้าของฟิตเนส บอสใหญ่', spd: 3.1, pow: 1.1, def: 1.12, tall: 164 },
};
const IDS = Object.keys(CAST);
for (const id of IDS) { SP[id].k = 'sp'; SP[id].sp = 1; SU[id].k = 'su'; }

const clampX = x => Math.max(-WALL, Math.min(WALL, x));
const free = f => f.st === 'idle' || f.st === 'walk' || f.st === 'crouch' || f.st === 'guard' || f.st === 'dash';
const untouch = o => o.inv > 0 || o.st === 'down' || o.st === 'getup' || o.st === 'win' || (o.st === 'fly' && o.jug >= 5);
const height = f => f.st === 'crouch' || f.low || (f.st === 'atk' && (f.mv.low || (f.mv.p === 'ball'))) ? 92 : f.tall;

function fighter(id, x, face) {
  const c = CAST[id];
  return { id, ...c, x, y: 0, vx: 0, vy: 0, face, st: 'idle', t: 0, mv: null, hp: 100, red: 100, gauge: 0, gm: 100, cd: 0, inv: 0, jug: 0, combo: 0, comboD: 0, comboT: 0, walkT: 0, buf: null, dir: 0, dirT: 99, low: false, hide: 0, lock: 0, giant: 1, stun: 0 };
}

class Sim {
  constructor({ a, b, level = 1, seed = 1, rounds = 2, mode = 'duel', hpA = 100 }) {
    this.o = { a, b, rounds, mode, hpA }; this.seed = seed; this.level = level; this.wins = [0, 0]; this.round = 0; this.events = []; this.ai = [null, new AI(level)]; this.next();
  }
  rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; return this.seed / 4294967296; }
  ev(t, o = {}) { this.events.push({ t, ...o }); }
  next() {
    this.round++; const old = this.f;
    this.f = [fighter(this.o.a, -115, 1), fighter(this.o.b, 115, -1)];
    if (old) this.f.forEach((f, i) => f.gauge = old[i].gauge); else if (this.o.gaugeA) this.f[0].gauge = this.o.gaugeA;
    this.f[0].hp = this.f[0].red = this.o.hpA; this.shots = []; this.time = 60 * 60; this.phase = 'intro'; this.pt = 0; this.freeze = 0; this.cine = null; this.ev('round', { n: this.round });
  }
  shot(f, o) { if (!o.abs) { o.x = f.x + f.face * 48; o.vx *= f.face; o.y += f.y; } this.shots.push({ vy: 0, sp: 1, own: f, face: Math.sign(o.vx) || f.face, t: 0, ...o }); this.ev('shot', { kind: o.kind }); }
  blocks(d, a) {
    if (d.y > 0) return false; if (d.st === 'guard' || d.st === 'gstun') return true;
    return free(d) && (d.in?.g || (d.in?.x || 0) * Math.sign(a.x - d.x) < -.4);
  }
  hit(a, d, h, at) {
    const px = at ? at.x : (a.x + d.x) / 2 + a.face * 14, py = at ? Math.max(20, at.y) : Math.min(d.y + d.tall - 20, a.y + ((h.lo ?? 60) + (h.hi ?? 110)) / 2);
    const side = h.abs || at ? (at ? Math.sign(at.vx) || a.face : a.face) : a.face;
    if (h.grab) {
      if (d.y > 0 || d.st === 'hit' || d.st === 'gstun') return false;
      d.face = -a.face; this.hurt(a, d, h.dmg * a.pow, h); d.st = 'fly'; d.t = 0; d.vx = -a.face * 5.5; d.vy = 9; d.x = a.x + a.face * 20; d.jug = 5;
      this.ev('hit', { x: px, y: 80, pow: 3, id: a.id, grab: 1, on: this.f.indexOf(d) }); this.freeze = 8; return true;
    }
    if (!h.unblock && !h.hold && this.blocks(d, a)) {
      d.low = d.in?.y < -.4; d.st = 'gstun'; d.t = 0; d.stun = 12 + (h.dmg > 8 ? 6 : 0); d.gm -= h.gd || h.dmg * 1.7 + 2; d.vx = side * (h.push || 3) * 1.1; if (!at) a.vx = -a.face * 2.5;
      if (h.sp) this.hurt(a, d, h.dmg * .16, h, true); d.gauge = Math.min(100, d.gauge + 3); a.gauge = Math.min(100, a.gauge + 2); this.freeze = 4;
      if (d.gm <= 0) { d.gm = 60; d.st = 'dizzy'; d.stun = 85; this.ev('crush', { x: d.x, y: 90 }); } else this.ev('block', { x: px, y: py });
      return true;
    }
    if (d.st === 'atk' && d.mv.armor && d.t < d.mv.s + d.mv.a && !h.heavy && !h.unblock && !h.hold && d.armorN < 1 && d.hp > h.dmg * 2) { d.armorN++; this.hurt(a, d, h.dmg * .6, h); this.freeze = 5; this.ev('armor', { x: px, y: py }); return true; }
    const counter = d.st === 'atk' && d.t <= d.mv.s && !h.hold;
    const scale = h.raw ? 1 : Math.max(.45, Math.pow(.88, a.combo)); this.hurt(a, d, h.dmg * a.pow * scale * (counter ? 1.25 : 1), h);
    a.combo++; a.comboT = 50; const heavy = h.kd || h.dmg >= 9;
    this.ev('hit', { x: px, y: py, pow: h.heavy ? 5 : heavy ? 3 : h.light ? 1 : 2, id: a.id, on: this.f.indexOf(d), counter, kick: h.limb === 'ff', combo: a.combo });
    if (h.hold) { this.freeze = 1; if (d.hp <= 0) d.hp = .5; return true; }
    d.lock = 0; d.giant = 1; if (d.st === 'atk') d.mv = null; if (side) d.face = -side;
    d.gut = !!h.gut; d.t = 0; d.low = false;
    if (h.kd || d.y > 0 || d.st === 'fly' || d.hp <= 0) { const air = d.y > 0 || d.st === 'fly'; if (air) d.jug++; d.st = 'fly'; d.vy = Math.max(h.up || 5, air ? 5 : 0) + (d.hp <= 0 ? 2 : 0); d.vx = side * ((h.push || 3) * .8 + 1); d.y = Math.max(d.y, 1); }
    else { d.st = 'hit'; d.stun = h.hs || 18; d.vx = side * (h.push || 3); }
    this.freeze = h.heavy ? 14 : heavy ? 8 : h.light ? 2 : 5; if (heavy) this.ev('shake', { p: h.heavy ? 16 : 7 });
    return true;
  }
  hurt(a, d, n, h, chip) {
    d.hp = Math.max(chip ? .5 : 0, d.hp - n / d.def); a.gauge = Math.min(100, a.gauge + (h.raw || h.sup ? 0 : n * 1.15)); d.gauge = Math.min(100, d.gauge + n * .75); a.comboD = (a.combo ? a.comboD : 0) + n / d.def;
  }
  begin(f, mv) {
    f.st = 'atk'; f.mv = mv; f.t = 0; f.nHit = 0; f.conn = 0; f.nextHit = 0; f.armorN = 0; f.lock = 0; f.buf = null; f.low = false; f.giant = mv.big || 1; if (!mv.air) f.vx = 0;
    const o = this.other(f); if (!mv.air && o.st !== 'held') f.face = Math.sign(o.x - f.x) || f.face;
    if (mv.k === 'sp') { f.cd = f.cdMax = mv.cd; this.ev('special', { id: f.id, name: mv.name, i: this.f.indexOf(f) }); }
    else if (mv.k === 'su') { f.gauge = 0; f.inv = 12; this.cine = { f, t: 46 }; this.ev('super', { id: f.id, name: mv.name, i: this.f.indexOf(f) }); }
    else this.ev('swing', { p: mv.dmg });
  }
  other(f) { return f === this.f[0] ? this.f[1] : this.f[0]; }
  press(f, i) {                             // แปลงปุ่มที่กดเป็นท่า คืน true ถ้าออกท่าได้
    const b = f.buf?.b; if (!b) return false; const air = f.y > 0, fwd = i.x * f.face;
    if (b === 'u') { if (f.gauge >= 100 && !air) { this.begin(f, SU[f.id]); return true; } return false; }
    if (b === 's') { if (f.cd <= 0 && !air) { this.begin(f, SP[f.id]); return true; } return false; }
    if (b === 'j') { if (!air) { this.jump(f, i); return true; } return false; }
    if (air) { this.begin(f, b === 'p' ? N.airp : N.airk); return true; }
    if (b === 'p') this.begin(f, i.g ? N.throw : i.y < -.4 ? N.upper : fwd > .5 ? N.hook : N.jab); else this.begin(f, i.y < -.4 ? N.sweep : fwd > .5 ? N.round : N.kick);
    return true;
  }
  jump(f, i) { f.st = 'jump'; f.t = 0; f.vy = 11.6; f.y = .1; f.vx = Math.abs(i.x) > .35 ? Math.sign(i.x) * f.spd * 1.35 : 0; f.buf = null; this.ev('jump'); }
  update(f, i) {
    const o = this.other(f), fight = this.phase === 'fight'; f.in = fight ? i : i = { x: 0, y: 0, g: 0, tap: {} };
    f.t++; if (f.cd > 0) f.cd--; if (f.inv > 0) f.inv--; if (f.hide > 0) f.hide--; if (f.comboT > 0 && --f.comboT === 0 && (o.st === 'hit' || o.st === 'fly' || o.st === 'held' || o.st === 'down')) f.comboT = 1; if (f.comboT === 0) { f.combo = 0; }
    f.red += (f.hp - f.red) * (o.combo ? .01 : .08); if (f.gm < 100 && f.st !== 'gstun') f.gm = Math.min(100, f.gm + (f.st === 'guard' ? .08 : .35));
    for (const b of ['p', 'k', 's', 'u', 'j']) if (i.tap?.[b]) f.buf = { b, n: 9 }; if (f.buf && --f.buf.n <= 0) f.buf = null;
    const d = Math.abs(i.x) > .5 ? Math.sign(i.x) : 0; let dash = 0; f.dirT++; if (d !== f.dir) { if (d) { if (d === f.lastDir && f.dirT < 14) dash = d; f.lastDir = d; } f.dirT = 0; f.dir = d; }
    switch (f.st) {
      case 'idle': case 'walk': case 'crouch': case 'guard': case 'dash': {
        if (o.st !== 'fly' || o.y < 60) f.face = Math.sign(o.x - f.x) || f.face; f.low = false;
        if (this.press(f, i)) break;
        if (dash) { f.st = 'dash'; f.t = 0; f.dashD = dash; this.ev('dash', { x: f.x }); }
        if (f.st === 'dash') { if (f.t < 13) { f.vx = f.dashD * 8.6; break; } f.st = 'idle'; }
        if (i.y > .55) { this.jump(f, i); break; }
        const back = i.x * f.face < -.4, danger = (o.st === 'atk' && o.t < o.mv.s + o.mv.a && Math.abs(o.x - f.x) < Math.min(300, (o.mv.reach || 160) + 70)) || this.shots.some(s => s.own !== f && Math.abs(s.x - f.x) < 130);
        if (i.g || (back && danger)) { f.st = 'guard'; f.vx = 0; f.low = i.y < -.4; }
        else if (i.y < -.4) { f.st = 'crouch'; f.vx = 0; }
        else if (Math.abs(i.x) > .25) { f.st = 'walk'; f.vx = Math.sign(i.x) * f.spd * (back ? .8 : 1); f.walkT += .19; }
        else { f.st = 'idle'; f.vx = 0; }
        break;
      }
      case 'jump': f.vy -= G; if (f.t > 2) this.press(f, i); break;
      case 'atk': {
        const m = f.mv, act = f.t >= m.s && f.t < m.s + m.a; m.at?.[f.t]?.(this, f, o); m.each?.(this, f, o, f.t); if (f.st !== 'atk') break;
        if (m.air || (m.fly && f.t > 2 && f.y > 0)) f.vy -= m.fly && f.t > 14 ? 0 : G;
        if (!m.each && !m.air && !m.fly) f.vx = act && m.adv && !f.conn ? f.face * m.adv : f.vx * .7;
        if (act && !m.noHit && f.nHit < (m.max || 1) && f.t >= f.nextHit) {
          const dx = (o.x - f.x) * f.face, k = 1 + (f.tall / 146 - 1) * .35, oy = o.y, H = height(o);
          if (dx > -16 && dx < m.reach * k + 16 && f.y + m.lo < oy + H && f.y + m.hi > oy && !untouch(o) && this.hit(f, o, m)) { f.nHit++; f.conn = 1; f.nextHit = f.t + (m.every || 99); if (m.beam && f.nHit === (m.max || 1) && o.st === 'hit') { o.st = 'fly'; o.t = 0; o.vy = 8; o.y = 1; o.vx = f.face * 7; } }
        }
        if (f.conn && f.buf && f.t > m.s + 2 && !m.sup && !m.sp) { const b = f.buf.b, n = m.chain?.[b]; if (n && !(f.y > 0)) { this.begin(f, N[i.y < -.4 && b === 'k' ? 'sweep' : n]); break; } if ((b === 's' || b === 'u') && this.press(f, i)) break; }
        if (f.t >= m.s + m.a + m.r) { f.giant = 1; f.st = f.y > 0 ? 'jump' : 'idle'; f.mv = null; f.t = 9; }
        break;
      }
      case 'hit': case 'gstun': case 'dizzy': f.vx *= .86; if (f.t >= f.stun) { f.st = 'idle'; f.jug = 0; } break;
      case 'held': f.vx = f.vy = 0; if (f.t > 20) f.st = 'idle'; break;
      case 'fly': f.vy -= G * .95; break;
      case 'down': f.vx *= .8; if (f.hp > 0 && f.t > 26) { f.st = 'getup'; f.t = 0; f.inv = 30; f.jug = 0; } break;
      case 'getup': f.vx = 0; if (f.t > 15) f.st = 'idle'; break;
      default: f.vx *= .8;
    }
    f.x += f.vx; if (f.y > 0 || f.vy > 0) { f.y += f.vy; if (f.y <= 0) { f.y = 0; f.vy = 0; if (f.st === 'fly') { f.st = 'down'; f.t = 0; this.ev('land', { x: f.x, hard: 1 }); } else if (f.st === 'jump' || (f.st === 'atk' && f.mv.air)) { f.st = 'idle'; f.mv = null; f.vx = 0; this.ev('land', { x: f.x }); } } }
    f.x = clampX(f.x);
  }
  step(i0, i1) {
    this.events.length = 0; const [a, b] = this.f, em = { x: 0, y: 0, g: 0, tap: {} };
    if (!i0) i0 = this.ai[0] ? this.ai[0].think(this, a) : em; if (!i1) i1 = this.ai[1] ? this.ai[1].think(this, b) : em;
    if (this.cine) { this.keep(a, i0); if (--this.cine.t <= 0) this.cine = null; return; }
    if (this.freeze > 0) { this.freeze--; this.keep(a, i0); this.keep(b, i1); return; }
    this.pt++;
    if (this.phase === 'intro') { if (this.pt === 70) this.ev('fight'); if (this.pt > 96) { this.phase = 'fight'; this.pt = 0; } }
    this.update(a, i0); this.update(b, i1);
    // ตัวไม่ทับกัน
    const solid = f => f.st !== 'fly' && f.st !== 'down' && !f.hide; const gap = b.x - a.x;
    if (solid(a) && solid(b) && Math.abs(gap) < 50 && Math.abs(a.y - b.y) < 90) { const s = Math.sign(gap) || 1, m = (50 - Math.abs(gap)) / 2; a.x = clampX(a.x - s * m); b.x = clampX(b.x + s * m); if (Math.abs(a.x) >= WALL) b.x = clampX(a.x + s * 50); if (Math.abs(b.x) >= WALL) a.x = clampX(b.x - s * 50); }
    const D = 640; if (Math.abs(b.x - a.x) > D) { const s = Math.sign(b.x - a.x), e = (Math.abs(b.x - a.x) - D) / 2; a.x += s * e; b.x -= s * e; }
    for (const s of this.shots) {
      s.t++; s.x += s.vx; s.y += s.vy; const d = this.other(s.own); if (s.abs && s.y <= 4) { s.dead = 1; this.ev('splash', { x: s.x, kind: s.kind }); }
      const lo = s.ground ? 0 : s.y - s.r, hi = s.ground ? 30 : s.y + s.r;
      if (!s.dead && Math.abs(s.x - d.x) < s.r + 20 && hi > d.y && lo < d.y + height(d) && !untouch(d) && this.hit(s.own, d, s, s)) s.dead = 1;
      if (!s.sup) for (const q of this.shots) if (q.own !== s.own && !q.sup && !q.dead && !s.dead && Math.abs(q.x - s.x) < q.r + s.r && Math.abs(q.y - s.y) < q.r + s.r) { q.dead = s.dead = 1; this.ev('block', { x: s.x, y: s.y }); }
      if (s.t > s.life || Math.abs(s.x) > WALL + 160) s.dead = 1;
    }
    this.shots = this.shots.filter(s => !s.dead);
    if (this.phase === 'fight') {
      if (this.o.mode === 'train') { for (const f of this.f) if (f.st === 'idle' && f.t > 50 && !this.other(f).combo) f.hp = Math.min(100, f.hp + 1); if (a.hp < 12) a.hp = 12; if (b.hp < 12) b.hp = 12; a.gauge = 100; if (a.cd > 45) a.cd = 45; }
      else {
        this.time--; if (this.time > 0 && this.time <= 600 && this.time % 60 === 0) this.ev('tick');
        if (a.hp <= 0 || b.hp <= 0) this.over('ko'); else if (this.time <= 0) this.over('time');
      }
    } else if (this.phase === 'ko') {
      if (this.pt === 80) { const w = this.win; if (w >= 0) { const f = this.f[w]; if (f.y <= 0) { f.st = 'win'; f.t = 0; f.mv = null; f.vx = 0; } } }
      if (this.pt > 190) { this.pt = 0; if (Math.max(...this.wins) >= this.o.rounds) { this.phase = 'done'; this.ev('done', { win: this.wins[0] >= this.o.rounds && this.wins[0] >= this.wins[1] ? 0 : 1 }); } else this.next(); }
    }
  }
  keep(f, i) { for (const b of ['p', 'k', 's', 'u', 'j']) if (i.tap?.[b]) f.buf = { b, n: 9 }; }
  over(why) {
    const [a, b] = this.f; this.phase = 'ko'; this.pt = 0; this.win = Math.abs(a.hp - b.hp) < .01 ? -1 : a.hp > b.hp ? 0 : 1;
    if (this.win < 0) { this.wins[0]++; this.wins[1]++; if (this.wins[0] >= this.o.rounds && this.wins[0] === this.wins[1]) { this.wins[0]--; this.wins[1]--; } } else this.wins[this.win]++;
    this.ev(why, { win: this.win, perfect: this.win >= 0 && this.f[this.win].hp >= 100 });
  }
}

// ---------- คู่ต่อสู้อัตโนมัติ ----------
const LV = [{ think: 30, block: .12, act: .42, sp: .1, combo: .25, su: .25 }, { think: 20, block: .36, act: .62, sp: .25, combo: .5, su: .5 }, { think: 12, block: .62, act: .8, sp: .4, combo: .78, su: .8 }, { think: 7, block: .84, act: .93, sp: .5, combo: .95, su: 1 }];
class AI {
  constructor(l) { this.c = LV[l]; this.wait = 20; this.i = { x: 0, y: 0, g: 0, tap: {} }; this.seen = null; }
  think(S, f) {
    const c = this.c, o = S.other(f), i = this.i, r = () => S.rnd(), dx = (o.x - f.x) * (Math.sign(o.x - f.x) || 1), F = Math.sign(o.x - f.x) || 1; i.tap = {};
    if (S.phase !== 'fight') { i.x = i.y = i.g = 0; return i; }
    // เห็นการโจมตีแล้วตัดสินใจครั้งเดียวว่าจะรับไหม
    const shot = S.shots.find(s => s.own !== f && Math.abs(s.x - f.x) < 150 && (s.x - f.x) * s.vx <= 0 || (s.own !== f && s.abs)), atk = o.st === 'atk' && o.t >= 3 && o.t < o.mv.s + o.mv.a && dx < Math.min(330, (o.mv.reach || (o.mv.sup ? 330 : 60)) + 50) ? o.mv : null, th = shot || atk;
    if (th && th !== this.seen) { this.seen = th; if (r() < c.block) { this.wait = shot ? 26 : 18; i.x = 0; if (shot?.ground || atk?.unblock || atk?.jaws) { i.tap.j = 1; i.x = atk ? -F : 0; i.g = 0; } else { i.g = 1; i.y = atk?.low ? -1 : 0; } return i; } }
    if (!th) this.seen = null;
    if (f.st === 'atk' && f.conn) { if (f.t === f.mv.s + 3 && r() < c.combo) i.tap[f.gauge >= 100 && r() < c.su * .7 ? 'u' : f.cd <= 0 && f.mv.k !== 'jab' && r() < .35 ? 's' : r() < .7 ? 'p' : 'k'] = 1; return i; }
    if (f.st === 'jump') { if (f.vy < 1 && dx < 110 && r() < .2) i.tap[r() < .6 ? 'k' : 'p'] = 1; return i; }
    if (--this.wait > 0) return i;
    this.wait = c.think * (.6 + r() * .8); i.x = i.y = i.g = 0; const q = r(), open = o.st === 'dizzy' || (o.st === 'atk' && o.t > o.mv.s + o.mv.a);
    if (o.st === 'down' || o.st === 'getup') { i.x = dx < 90 ? -F : dx > 170 ? F : 0; return i; }
    if (q > c.act && !open) { i.x = r() < .4 ? -F : 0; i.g = r() < c.block * .5 ? 1 : 0; return i; }
    const sp = SP[f.id], su = SU[f.id], k = { near: dx < 115, mid: dx > 70 && dx < 300, far: dx > 150, any: 1 };
    if (f.gauge >= 100 && k[su.ai] && o.y < 40 && r() < c.su * .5) { i.tap.u = 1; return i; }
    if (f.cd <= 0 && k[sp.ai] && r() < c.sp) { i.tap.s = 1; return i; }
    const m = r();
    if (dx > 240) { i.x = F; if (m < .14) i.tap.j = 1; this.wait = Math.max(this.wait, 12); }
    else if (dx > 118) { if (m < .62) { i.x = F; this.wait = 8; } else if (m < .8) { i.x = F; i.tap.j = 1; } else if (m < .9) i.x = -F; else if (m < .95 && dx < 135) i.tap.k = 1; }
    else if (dx > 88) { if (m < .4) i.tap.k = 1; else if (m < .55) { i.tap.k = 1; i.y = -1; } else if (m < .85) { i.x = F; this.wait = 5; } else i.x = -F; }
    else if (o.st === 'guard' && m < .4) { i.g = 1; i.tap.p = 1; }
    else if (o.y > 30) { i.y = -1; i.tap.p = 1; }
    else if (m < .55) i.tap.p = 1; else if (m < .68) i.tap.k = 1; else if (m < .78) { i.y = -1; i.tap.k = 1; } else if (m < .86) { i.x = F; i.tap.p = 1; } else i.x = -F;
    return i;
  }
}
return { Sim, AI, CAST, IDS, SP, SU, N, WALL };
})();
if (typeof module !== 'undefined') module.exports = Core;
