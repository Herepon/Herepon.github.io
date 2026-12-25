// กติกาแข่งรถทั้งหมด ไม่ยุ่งกับภาพและเสียง (รันใน node เพื่อจำลองการแข่งได้)  หน่วย = เมตร วินาที
const Core = (() => {
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, mod = (a, n) => ((a % n) + n) % n;
const LAPS = 3, G = 21, DIFF = [{ n: 'ชิล', v: 25, ai: .885, as: .8, rs: .0024, rl: -.13, rh: .06 }, { n: 'มันส์', v: 29, ai: .925, as: .55, rs: .002, rl: -.12, rh: .07 }, { n: 'โหด', v: 33, ai: .962, as: .4, rs: .0016, rl: -.105, rh: .08 }];
// ความเร็ว อัตราเร่ง การเลี้ยว น้ำหนัก (1-5)
const HERO = {
  singh: { n: 'ลูกสิงห์', car: 'ราชสีห์คำราม', st: [4, 3, 4, 3], ult: 'สิงหนาท', ud: 'คำรามคลื่นกระแทก รถรอบตัวหมุนติ้ว แล้วพุ่งแซง', c: '#ffb43a' },
  yak: { n: 'ลูกยักษ์', car: 'อสูรล้อโต', st: [5, 2, 2, 5], ult: 'ร่างยักษ์', ud: 'ตัวโตเต็มถนน ใครขวางโดนเหยียบแบน', c: '#5dff8a' },
  fox: { n: 'จิ้งจอกเก้าหาง', car: 'เปลวชมพู', st: [3, 5, 4, 2], ult: 'ไฟจิ้งจอก', ud: 'ยิงดวงไฟห้าดวง ตามติดรถข้างหน้าทีละคัน', c: '#ff5fc0' },
  garuda: { n: 'ลูกครุฑ', car: 'ปีกแดงผงาด', st: [5, 3, 3, 3], ult: 'ครุฑเหินฟ้า', ud: 'กางปีกบินข้ามทุกคน ไม่มีอะไรแตะได้', c: '#ff6a2a' },
  monkey: { n: 'ลูกลิงลพบุรี', car: 'ไผ่ซน', st: [3, 5, 5, 1], ult: 'แยกร่างป่วน', ud: 'ร่างแยกสามคันวิ่งชนและฉกไอเทมมาให้', c: '#59e6f5' },
  kinnari: { n: 'ลูกกินรี', car: 'กลีบบัวฟ้า', st: [3, 4, 5, 2], ult: 'เพลงสะกดใจ', ud: 'เสียงเพลงทำให้รถใกล้ ๆ เคลิ้ม ส่ายไปมาและช้าลง', c: '#7fdcff' },
  chalawan: { n: 'ลูกชาละวัน', car: 'เรือจระเข้', st: [4, 2, 3, 5], ult: 'คลื่นถล่มคุ้ง', ud: 'โต้คลื่นยักษ์กวาดทั้งถนน', c: '#3fe0b0' },
  horse: { n: 'ม้านิลมังกร', car: 'นิลสายฟ้า', st: [4, 4, 2, 3], ult: 'ก้าวสายฟ้า', ud: 'วาร์ปไปข้างหน้าสามจังหวะติด', c: '#5fffe8' },
  kraithong: { n: 'ลูกไกรทอง', car: 'หอกพญา', st: [4, 4, 3, 3], ult: 'หอกสัตตโลหะ', ud: 'พุ่งหอกสามเล่ม ทะลุทุกคันที่ขวางเลน', c: '#ff8a4a' },
  thotsakan: { n: 'ลูกทศกัณฐ์', car: 'ราชรถลงกา', st: [4, 3, 3, 4], ult: 'จักรสิบทิศ', ud: 'จักรทองสิบวงหมุนรอบรถ ใครเข้าใกล้กระเด็น', c: '#c07aff' },
};
const IDS = Object.keys(HERO);
const ITEM = { chili: 'พริกขี้หนู', coco: 'มะพร้าวกลิ้ง', durian: 'ทุเรียน', chat: 'ฉัตรคุ้มกัน', bolt: 'แก้วเมขลา' }, ITEMS = Object.keys(ITEM);

// ---------- สนาม: จุดคุม [x, z, สูง] ----------
const TRACKS = [
  { id: 'forest', n: 'ป่าหิมพานต์', sub: 'ทางโค้งใต้ต้นไม้ยักษ์', w: 7.5, off: 3.5, pts: [[0, 40, 0], [0, -30, 0], [4, -95, 2], [40, -150, 7], [105, -165, 11], [160, -130, 9], [165, -70, 5], [128, -28, 3], [118, 22, 4], [160, 62, 7], [222, 78, 9], [250, 130, 6], [215, 182, 2], [150, 190, 0], [92, 160, 0], [40, 150, 1], [8, 105, 0]], pads: [.075, .36, .62, .87], ramps: [.27, .735], orbs: [.13, .41, .66, .92], gems: [.04, .19, .33, .47, .55, .8], haz: 'log', hz: [.225, .505, .83] },
  { id: 'market', n: 'ตลาดน้ำอวกาศ', sub: 'สะพานไม้เหนือน้ำยามเย็น', w: 7, off: 1.6, pts: [[0, 50, 3], [0, -30, 3], [-10, -100, 3], [-60, -145, 4], [-120, -125, 6], [-140, -65, 7], [-190, -30, 6], [-245, -55, 4], [-290, -20, 3], [-285, 45, 3], [-230, 75, 5], [-170, 60, 8], [-120, 85, 8], [-105, 145, 5], [-55, 175, 3], [-8, 135, 3]], pads: [.08, .3, .53, .84], ramps: [.18, .6], orbs: [.12, .37, .65, .91], gems: [.04, .22, .33, .45, .56, .78], haz: 'boat', hz: [.26, .5, .72] },
  { id: 'lanka', n: 'กรุงลงกาเพลิง', sub: 'ลาวาเดือดรอบวังทอง', w: 7.5, off: 2.5, pts: [[0, 60, 4], [0, -40, 4], [8, -120, 5], [55, -175, 9], [120, -165, 14], [140, -105, 16], [100, -60, 13], [90, -5, 9], [135, 35, 7], [200, 20, 8], [255, 45, 10], [265, 110, 8], [215, 150, 5], [160, 125, 4], [105, 135, 4], [75, 190, 5], [20, 185, 5], [0, 130, 4]], pads: [.07, .25, .54, .79], ramps: [.12, .58], orbs: [.16, .4, .63, .93], gems: [.03, .21, .34, .47, .69, .86], haz: 'fire', hz: [.29, .44, .74, .84] },
  { id: 'naga', n: 'สันหลังพญานาค', sub: 'ซิ่งบนตัวพญานาคกลางทะเลดาว', w: 7, off: 1, pts: [[0, 60, 10], [0, -40, 10], [-12, -120, 14], [-65, -170, 24], [-130, -150, 32], [-150, -85, 30], [-115, -35, 22], [-125, 25, 16], [-185, 45, 18], [-245, 15, 26], [-305, 40, 32], [-320, 105, 28], [-275, 155, 18], [-205, 150, 10], [-150, 115, 8], [-95, 130, 12], [-70, 185, 16], [-20, 175, 14], [0, 120, 11]], pads: [.06, .23, .41, .59, .83], ramps: [.1, .47, .78], orbs: [.15, .38, .64, .92], gems: [.03, .19, .32, .44, .55, .7, .88], haz: 'star', hz: [.27, .52, .73] },
];
function build(def) {
  const P = def.pts.map(p => [p[0], p[2], p[1]]), n = P.length, raw = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n; i++) for (let j = 0; j < 40; j++) { const q = [P[mod(i - 1, n)], P[i], P[(i + 1) % n], P[(i + 2) % n]]; raw.push([0, 1, 2].map(k => cr(q[0][k], q[1][k], q[2][k], q[3][k], j / 40))); }
  let L = 0; const acc = [0]; for (let i = 0; i < raw.length; i++) { const a = raw[i], b = raw[(i + 1) % raw.length]; L += Math.hypot(b[0] - a[0], b[2] - a[2]); acc.push(L); }
  const N = Math.round(L / 1.5), ds = L / N, X = [], Y = [], Z = []; let j = 0; for (let i = 0; i < N; i++) { const s = i * ds; while (acc[j + 1] < s) j++; const k = (s - acc[j]) / (acc[j + 1] - acc[j]), a = raw[j], b = raw[(j + 1) % raw.length]; X.push(mix(a[0], b[0], k)); Y.push(mix(a[1], b[1], k)); Z.push(mix(a[2], b[2], k)); }
  const sm = (A, m) => { for (; m--;) { const B = A.slice(); for (let i = 0; i < N; i++) A[i] = (B[mod(i - 1, N)] + 2 * B[i] + B[(i + 1) % N]) / 4; } }; sm(X, 14); sm(Z, 14); sm(Y, 24);
  const A = [], K = [], I = []; for (let i = 0; i < N; i++) { const a = mod(i - 1, N), b = (i + 1) % N; A.push(Math.atan2(Z[b] - Z[a], X[b] - X[a])); I.push((Y[b] - Y[a]) / (2 * ds)); } for (let i = 0; i < N; i++) { let q = A[(i + 1) % N] - A[mod(i - 1, N)]; q = mod(q + Math.PI, TAU) - Math.PI; K.push(q / (2 * ds)); } sm(K, 8);
  const at = (s, o = {}) => { const q = mod(s, L) / ds, i = Math.floor(q) % N, b = (i + 1) % N, k = q - Math.floor(q); let da = mod(A[b] - A[i] + Math.PI, TAU) - Math.PI; o.x = mix(X[i], X[b], k); o.y = mix(Y[i], Y[b], k); o.z = mix(Z[i], Z[b], k); o.a = A[i] + da * k; o.k = mix(K[i], K[b], k); o.i = mix(I[i], I[b], k); o.b = clamp(o.k * 9, -.22, .22); return o; };
  const W = def.w, t = { ...def, L, N, ds, at, W, E: W + def.off, X, Y, Z, A, K };
  // พิกัดบนสนาม -> โลก (ถนนเอียงเข้าหาโค้ง)
  t.pos = (s, d, h, o) => { at(s, o); const c = Math.cos(o.a), n = Math.sin(o.a); o.y += -d * Math.sin(o.b) + h; o.x += -n * d; o.z += c * d; return o; };
  t.pads = def.pads.map((f, i) => ({ s: f * L, d: [-2.6, 2.6, 0, -2.6, 2.6][i] })); t.ramps = def.ramps.map(f => ({ s: f * L })); t.orbs = def.orbs.flatMap((f, r) => [-4.5, -1.5, 1.5, 4.5].map(d => ({ s: f * L, d, t: 0 })));
  t.gems = def.gems.flatMap((f, r) => Array.from({ length: 6 }, (_, i) => ({ s: f * L + i * 3.4, d: Math.sin(r * 2.1 + i * .45) * 4.4, t: 0 }))); t.hz = def.hz.map((f, i) => ({ s: f * L, i, d: 0, on: 0, y: 0 })); return t;
}

class Race {
  constructor(o) { // o: track, hero, diff, seed, grid
    this.o = o; let sd = ((o.seed || 1) * 48271 + 90001) % 2147483646 + 1; for (let i = 0; i < 5; i++) sd = sd * 16807 % 2147483647; this.R = () => (sd = sd * 16807 % 2147483647) / 2147483647; this.t = -4.2; this.T = o.T || build(TRACKS[o.track]); this.D = DIFF[o.diff]; this.E = []; this.shots = []; this.traps = []; this.over = false; const R = this.R;
    for (const g of [...this.T.orbs, ...this.T.gems]) g.t = 0;
    let ids = IDS.filter(i => i !== o.hero); for (let i = ids.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0;[ids[i], ids[j]] = [ids[j], ids[i]]; } ids = (o.grid || [...ids.slice(0, 7), o.hero]); this.k = ids.map((id, i) => this.kart(id, i)); this.me = this.k.find(k => k.id === o.hero); this.me.ai = o.auto ? 1 : 0; this.rank();
  }
  kart(id, i) { const S = HERO[id].st, L = this.T.L; return { id, i, ai: 1, prog: -5 - i * 3.6, s: 0, d: i % 2 ? 2.6 : -2.6, th: 0, v: 0, h: 0, vy: 0, st: 0, dr: 0, ch: 0, tier: 0, bt: 0, bk: 0, spin: 0, inv: 0, sh: 0, item: '', roll: 0, g: 0, ut: 0, un: 0, charm: 0, shock: 0, gems: 0, trick: 0, air: 0, lap: -1, best: 0, lt: 0, fin: 0, place: i + 1, off: 0, wall: 0, slip: 0, top: .965 + S[0] * .012, acc: .75 + S[1] * .1, han: .86 + S[2] * .055, wt: .6 + S[3] * .2, sk: this.R() * .045 - .02 - (this.o.grid ? 0 : i * .002), lane: this.R() * 6 - 3, think: this.R() * 3, use: 1 + this.R() * 3, dd: 0, stun: 0, clones: [] }; }
  ev(e, k, x) { this.E.push({ e, k, ...x }); }
  rank() { const A = this.k.slice().sort((a, b) => (b.fin ? 1e6 - b.fin : b.prog) - (a.fin ? 1e6 - a.fin : a.prog)); A.forEach((k, i) => { k.place = i + 1; }); this.order = A; }
  gauge(k, n) { if (k.ut > 0) return; const b = k.g; k.g = Math.min(100, k.g + n * (1 + (k.place - 1) * .05)); if (b < 100 && k.g >= 100) this.ev('full', k); }
  boost(k, t, p, why) { k.bt = Math.max(k.bt, t); k.bk = Math.max(k.bt > 0 ? k.bk : 0, p); this.ev('boost', k, { why, p }); }
  safe(k) { return k.inv > 0 || (k.ut > 0 && ['yak', 'garuda', 'horse', 'chalawan'].includes(k.id)); }
  hit(k, by, why) {
    if (k.fin || this.safe(k)) return false; if (k.sh > 0) { k.sh = 0; k.inv = .8; this.ev('block', k); return false; }
    k.spin = 1.15; k.inv = 2.6; k.v *= .3; k.dr = 0; k.ch = 0; k.bt = 0; k.gems = Math.max(0, k.gems - 3); this.ev('hit', k, { by, why }); if (by && by !== k) this.gauge(by, 10); return true;
  }
  gap(a, b) { const L = this.T.L; return mod(b.s - a.s + L / 2, L) - L / 2; } // b อยู่หน้า a กี่เมตรบนสนาม
  near(k, n, ahead = 1) { return this.k.filter(q => q !== k && !q.fin).map(q => [q, this.gap(k, q)]).filter(q => ahead ? q[1] > 2 && q[1] < 160 : 1).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1])).slice(0, n).map(q => q[0]); }
  give(k) { const p = k.place, R = this.R(); const w = p <= 2 ? { chili: 2, coco: 2, durian: 4, chat: 3, bolt: 0 } : p <= 5 ? { chili: 4, coco: 4, durian: 2, chat: 2, bolt: .6 } : { chili: 6, coco: 3, durian: 1, chat: 2, bolt: 2.4 }; let q = R * Object.values(w).reduce((a, b) => a + b); for (const i of ITEMS) if ((q -= w[i]) <= 0) return i; return 'chili'; }
  useItem(k) {
    if (!k.item || k.roll > 0 || k.spin > 0) return; const it = k.item; k.item = ''; this.ev('use', k, { it });
    if (it === 'chili') this.boost(k, 1.7, .42, 'chili'); if (it === 'chat') k.sh = 9; if (it === 'durian') this.traps.push({ s: mod(k.s - 3.4, this.T.L), d: k.d, by: k, t: 0 });
    if (it === 'coco') this.shots.push({ kind: 'coco', by: k, s: k.s + 2.5, d: k.d, v: 50, tg: this.near(k, 1)[0], t: 0, life: 5, hit: new Set() });
    if (it === 'bolt') for (const q of this.k) if (q !== k && !q.fin && q.place < k.place && !this.safe(q)) { if (q.sh > 0) { q.sh = 0; this.ev('block', q); } else { q.shock = 2.6; q.v *= .62; q.bt = 0; this.ev('shock', q, { by: k }); } }
  }
  useUlt(k) {
    if (k.g < 100 || k.ut > 0 || k.spin > 0 || k.h > 1.5) return; k.g = 0; k.un = 0; this.ev('ult', k); const T = { singh: 1.6, yak: 5.5, fox: 2, garuda: 4.4, monkey: 6, kinnari: 4.5, chalawan: 4.6, horse: 2.4, kraithong: 1.5, thotsakan: 6.5 }; k.ut = k.ul = T[k.id];
    if (k.id === 'singh') { this.boost(k, 2.4, .4, 'ult'); for (const q of this.k) if (q !== k && Math.abs(this.gap(k, q)) < 26) this.hit(q, k, 'roar'); }
    if (k.id === 'garuda') { k.vy = 8; k.h = Math.max(k.h, .1); } if (k.id === 'monkey') k.clones = [0, 1, 2].map(i => ({ s: k.s, d: k.d, w: [-4.4, 0, 4.4][i], hit: 0 }));
  }
  ultTick(k, dt) {
    const p = k.ut; k.ut = Math.max(0, k.ut - dt); const el = k.ul - k.ut, every = q => { if (el >= q * (k.un + 1) || (!k.un && el < dt * 2)) { k.un++; return true; } return false; };
    const touch = (r, why, lo = -r) => { for (const q of this.k) if (q !== k) { const g = this.gap(k, q); if (g > lo && g < r && Math.abs(q.d - k.d) < r && q.h < 2.5) this.hit(q, k, why); } };
    if (k.id === 'yak') touch(3.4, 'stomp'); else if (k.id === 'thotsakan') touch(5.6, 'chakra'); else if (k.id === 'chalawan') { for (const q of this.k) if (q !== k) { const g = this.gap(k, q); if (g > -2 && g < 10 && this.hit(q, k, 'wave')) q.dd = (q.d > k.d ? 1 : -1) * 6; } }
    else if (k.id === 'kinnari') { for (const q of this.k) if (q !== k && !q.fin && Math.abs(this.gap(k, q)) < 48 && !this.safe(q)) { if (q.charm <= 0) this.ev('charm', q, { by: k }); q.charm = .6; } }
    else if (k.id === 'fox') { if (k.un < 5 && every(.3)) { const c = this.near(k, 5), tg = (c.length ? c : this.near(k, 5, 0))[(k.un - 1) % Math.max(1, c.length || 5)]; this.shots.push({ kind: 'fire', by: k, s: k.s + 2, d: k.d + (k.un - 3) * .8, v: 54, tg, t: 0, life: 4, hit: new Set() }); this.ev('shoot', k, { it: 'fire' }); } }
    else if (k.id === 'kraithong') { if (k.un < 3 && every(.42)) { const tg = this.near(k, 3)[k.un - 1] || this.near(k, 1)[0]; this.shots.push({ kind: 'spear', by: k, s: k.s + 2, d: k.d, v: 82, tg, t: 0, life: 2.4, hit: new Set() }); this.ev('shoot', k, { it: 'spear' }); } }
    else if (k.id === 'horse') { if (k.un < 3 && every(.72)) { const f = k.s; k.prog += 10; k.s = mod(k.prog, this.T.L); k.v = Math.max(k.v, this.D.v * 1.25); k.th *= .2; this.ev('warp', k, { f }); touch(3, 'warp', -15); } }
    else if (k.id === 'monkey') for (const c of k.clones) { const to = mod(k.s + 7 + Math.abs(c.w) * .5, this.T.L), g = mod(to - c.s + this.T.L / 2, this.T.L) - this.T.L / 2; c.s = mod(c.s + g * Math.min(1, dt * 5), this.T.L); const tg = this.near(c, 1, 0)[0]; const td = tg && tg !== k && Math.abs(this.gap(c, tg)) < 14 ? tg.d : k.d + c.w; c.d = clamp(c.d + clamp(td - c.d, -7 * dt, 7 * dt), -this.T.W, this.T.W); for (const q of this.k) if (q !== k && Math.abs(this.gap(c, q)) < 2.2 && Math.abs(q.d - c.d) < 1.8 && this.hit(q, k, 'clone')) { if (q.item && !k.item) { k.item = q.item; q.item = ''; this.ev('steal', k, { by: q }); } } }
    if (!k.ut) { k.clones = []; this.ev('ultend', k); }
  }
  think(k, dt) { // ขับโดยคอมพิวเตอร์
    const T = this.T, a = T.at(k.s + 6 + k.v * .45), b = T.at(k.s + 14 + k.v * .9); k.think -= dt; if (k.think < 0) { k.think = 1.2 + this.R() * 2.4; k.lane = this.R() * 7 - 3.5; const ob = T.orbs.find(o => o.t <= 0 && this.gap(k, o) > 5 && this.gap(k, o) < 60 && this.R() < .3); if (ob && !k.item) k.lane = ob.d - clamp((a.k + b.k) * 60, -4, 4); }
    let d = clamp((a.k + b.k) * 48, -3.2, 3.2) + k.lane * .55; for (const q of [...this.traps, ...T.hz.filter(h => h.on || h.warn).map(h => ({ s: h.s, d: h.d, w: 3 }))]) { const g = this.gap(k, q); if (g > 0 && g < 26 && Math.abs(q.d - k.d) < (q.w || 2) + 1) d = q.d + (k.d >= q.d ? 1 : -1) * ((q.w || 2) + 2.2); }
    d = clamp(d, -T.W + 2, T.W - 2); const want = clamp(Math.atan2(d - k.d, 15), -.5, .5), c = T.at(k.s), tr = this.turn(k); let st = clamp((want - k.th) * 3.2 + c.k * k.v / tr, -1, 1);
    const cv = (c.k + a.k) / 2, dr = k.v > 17 && Math.abs(cv) > (k.dr ? .012 : .02) && Math.abs(k.d) < T.W - 1 && k.ch < 2.6 - k.sk * 9; k.use -= dt; let use = false, ult = false; if (k.use < 0 && k.item && !k.roll) { const near = this.near(k, 1)[0]; use = k.item === 'coco' ? !!near : k.item === 'chili' ? Math.abs(b.k) < .013 : true; if (use) k.use = 2 + this.R() * 5; } if (k.g >= 100 && this.R() < dt * .5) { const n = this.near(k, 1, 0)[0], g = n ? Math.abs(this.gap(k, n)) : 99; ult = ['garuda', 'horse', 'yak', 'chalawan'].includes(k.id) ? k.place > 1 && Math.abs(b.k) < .02 : g < 20; }
    return { st, dr, use, ult, dir: Math.sign(cv) };
  }
  turn(k) { return (1.32 * k.han) / (1 + Math.max(0, k.v - 24) * .012); }
  step(dt, inp) {
    this.t += dt; const T = this.T, L = T.L, go = this.t >= 0; if (!go) { const n = Math.ceil(-this.t); if (n !== this.cn && n <= 3) { this.cn = n; this.ev('count', null, { n }); } if (inp.dr && !this.pd) this.me.pre = this.t; this.pd = inp.dr; return; } if (this.cn) { this.cn = 0; this.ev('go'); for (const k of this.k) if (k.ai ? this.R() < .35 : k.pre > -.45) this.boost(k, 1.3, .4, 'start'); }
    for (const o of T.orbs) o.t -= dt; for (const o of T.gems) o.t -= dt;
    // ของกีดขวางประจำสนาม
    for (const h of T.hz) { const p = mod(this.t + h.i * 1.7, 5.2); if (T.haz === 'log' || T.haz === 'boat') { h.on = 1; h.d = Math.sin(this.t * (T.haz === 'log' ? .8 : .6) + h.i * 2) * (T.W - 1.5); h.vd = Math.cos(this.t * .8 + h.i * 2); } else { h.warn = p > 2.6 && p < 3.6; h.on = p >= 3.6 && p < 4.7 ? 1 : 0; const c = Math.floor((this.t + h.i * 1.7) / 5.2); h.d = Math.sin(c * 2.4 + h.i * 3) * 3.6; if (h.on && !h.was) this.ev('haz', null, { h }); h.was = h.on; } }
    for (const k of this.k) this.drive(k, dt, k.ai || k.fin ? this.think(k, dt) : inp);
    // ชนกัน
    for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const a = this.k[i], b = this.k[j], g = this.gap(a, b), d = b.d - a.d; if (Math.abs(g) < 2.3 && Math.abs(d) < 1.65 && Math.abs(a.h - b.h) < 1.4) { const w = b.wt / (a.wt + b.wt), sx = d >= 0 ? 1 : -1, o = 1.65 - Math.abs(d); a.dd -= sx * o * 6 * w; b.dd += sx * o * 6 * (1 - w); a.d -= sx * o * .4 * w; b.d += sx * o * .4 * (1 - w); if (Math.abs(d) < 1) { const f = g > 0 ? a : b, r = f === a ? b : a, dv = f.v - r.v; if (dv > 0) { f.v -= dv * .5; r.v += dv * .4; } } if (!a.bump && !b.bump && (a === this.me || b === this.me)) this.ev('bump', a, { b }); a.bump = b.bump = .4; } }
    // ของที่ยิงและวาง
    for (const s of this.shots) { s.t += dt; const dd = s.v * dt; s.s = mod(s.s + dd, L); const tg = s.tg; if (tg && !s.hit.has(tg)) { const g = this.gap(s, tg); if (g > -3) s.d += clamp(tg.d - s.d, -1, 1) * Math.min(Math.abs(tg.d - s.d), (s.kind === 'spear' ? (g < 45 ? 14 : 4) : g < 40 ? 13 : 5) * dt); if (s.kind !== 'spear') s.v = mix(s.v, Math.max(46, tg.v + 20), dt); } for (const k of this.k) if (k !== s.by && !s.hit.has(k) && Math.abs(this.gap(s, k)) < 1.5 + dd / 2 && Math.abs(s.d - k.d) < 1.5 && k.h < 2) { s.hit.add(k); this.hit(k, s.by, s.kind); if (s.kind !== 'spear') s.dead = 1; } if (s.kind === 'coco') for (const q of this.traps) if (Math.abs(this.gap(s, q)) < 1.5 && Math.abs(s.d - q.d) < 1.4) { s.dead = q.dead = 1; this.ev('pop', null, { s: q.s, d: q.d }); } if (s.t > s.life) s.dead = 1; }
    this.shots = this.shots.filter(s => !s.dead); for (const q of this.traps) { q.t += dt; for (const k of this.k) if ((k !== q.by || q.t > 1) && k.h < 1 && Math.abs(this.gap(q, k)) < 1.5 && Math.abs(k.d - q.d) < 1.35) { q.dead = 1; if (this.safe(k)) this.ev('pop', null, { s: q.s, d: q.d }); else this.hit(k, q.by, 'durian'); break; } if (q.t > 45) q.dead = 1; } this.traps = this.traps.filter(q => !q.dead);
    this.rank(); if (this.me.fin && !this.over) this.over = true;
  }
  drive(k, dt, c) {
    const T = this.T, L = T.L, R = T.at(k.s, this.tmp ||= {}), S = this.D, me = k === this.me; for (const q of ['bt', 'inv', 'sh', 'charm', 'shock', 'bump', 'wall']) k[q] = Math.max(0, (k[q] || 0) - dt); if (k.ut > 0) this.ultTick(k, dt);
    if (k.roll > 0) { k.roll -= dt; if (k.roll <= 0) { k.roll = 0; k.item = this.give(k); this.ev('got', k, { it: k.item }); } } if (c.use) this.useItem(k); if (c.ult) this.useUlt(k); this.gauge(k, dt * 1.5);
    // ความเร็ว
    const fly = k.id === 'garuda' && k.ut > 0, big = k.id === 'yak' && k.ut > 0; k.off = Math.abs(k.d) > T.W && k.h < .2 ? 1 : 0; let top = S.v * k.top * (1 + k.gems * .006); if (k.ai && !k.fin) { const g = this.me.prog - k.prog; top *= S.ai + k.sk + clamp(g * S.rs, S.rl, S.rh); } if (k.fin) top *= .72; if (k.off && k.bt <= 0 && !big) top *= .62; if (k.shock > 0) top *= .66; if (k.charm > 0) top *= .74; if (fly) top *= 1.24; if (big) top *= 1.09; if (k.id === 'chalawan' && k.ut > 0) top *= 1.18; if (k.id === 'kinnari' && k.ut > 0) top *= 1.16; if (k.id === 'thotsakan' && k.ut > 0) top *= 1.08; if (k.bt > 0) top *= 1 + k.bk;
    if (k.spin > 0) { k.spin -= dt; k.v *= Math.exp(-1.6 * dt); if (k.spin <= 0) k.spin = 0; } else k.v += (top - k.v) * (1 - Math.exp(-(k.v > top ? 1.5 : (k.bt > 0 ? 4.2 : .95 * k.acc)) * dt));
    // เลี้ยวและดริฟต์
    const st0 = k.spin > 0 ? 0 : clamp(c.st + (k.charm > 0 ? Math.sin(this.t * 5 + k.i) * .75 : 0), -1, 1); k.st += (st0 - k.st) * (1 - Math.exp(-(11) * dt)); const tr = this.turn(k), ground = k.h <= .02;
    if (c.dr && !k.dr && ground && k.spin <= 0 && k.v > 13 && Math.abs(k.st) > .22) { k.dr = Math.sign(c.dir || k.st); k.ch = 0; k.tier = 0; this.ev('drift', k); } if (k.dr && (!c.dr || k.spin > 0 || k.v < 10)) { if (k.tier && k.spin <= 0) this.boost(k, [0, .7, 1.25, 2][k.tier], [0, .24, .32, .4][k.tier], 'drift' + k.tier); else this.ev('driftend', k); k.dr = 0; k.ch = 0; k.tier = 0; }
    let w = k.st * tr; if (k.dr) { const q = k.st * k.dr; w = k.dr * tr * (.92 + q * .62); k.ch += dt * (.75 + Math.max(0, q) * .55) * (.9 + k.han * .1); const t = k.ch > 2.5 ? 3 : k.ch > 1.45 ? 2 : k.ch > .65 ? 1 : 0; if (t > k.tier) { k.tier = t; this.ev('tier', k, { n: t }); } this.gauge(k, dt * 9); k.slip += (k.dr * .42 - k.slip) * Math.min(1, dt * 7); } else k.slip *= Math.exp(-7 * dt);
    const ds = k.v * Math.cos(k.th) * dt / clamp(1 - R.k * k.d, .6, 1.6), as = k.ai || k.fin ? 0 : S.as * (k.dr ? .25 : 1); k.th += w * dt - R.k * ds * (1 - as * .75); if (!k.ai) k.th *= Math.exp(-dt * as * (Math.abs(k.st) < .15 ? 3 : .5)); k.th = clamp(k.th, -.95, .95); k.prog += ds; k.dd *= Math.exp(-5 * dt); k.d += (k.v * Math.sin(k.th) + k.dd) * dt; k.s = mod(k.prog, L);
    const E = T.E - .8; if (Math.abs(k.d) > E && !fly) { const g = Math.sign(k.d), im = Math.max(0, Math.sin(k.th) * g); k.d = g * E; k.dd = -g * 2.4; k.th = -g * .05 + k.th * .1; if (!k.wall) { k.v *= 1 - im * .55 - .06; this.ev('wall', k, { im, g }); if (im > .3 && k.dr) { k.dr = 0; k.ch = 0; k.tier = 0; } } k.wall = .25; } if (fly) k.d = clamp(k.d, -E, E);
    // กระโดด บิน
    if (fly) { k.h += (4.6 - k.h) * Math.min(1, dt * 3.4); k.vy = 0; } else { if (k.h > 0 || k.vy > 0) { k.vy -= G * dt; k.h += k.vy * dt; k.air += dt; if (c.dr && !k.pdr && k.air > .08 && !k.trick && k.spin <= 0) { k.trick = 1; this.ev('trick', k); } if (k.h <= 0) { k.h = 0; k.vy = 0; this.ev('land', k, { a: k.air }); if (k.trick || k.ai) this.boost(k, 1, .3, 'trick'); k.air = 0; k.trick = 0; } } } k.pdr = c.dr;
    // ของบนถนน
    const near = (o, r, w) => Math.abs(this.gap(k, o)) < r + k.v * dt * .5 && Math.abs(o.d - k.d) < w; if (k.h < 1.2) { for (const p of T.pads) if (near(p, 2, 1.9) && k.pad !== p) { k.pad = p; this.boost(k, .95, .34, 'pad'); } if (k.pad && Math.abs(this.gap(k, k.pad)) > 8) k.pad = null; for (const p of T.ramps) if (k.h <= .02 && k.v > 12 && Math.abs(this.gap(k, p)) < 1 + k.v * dt && k.ramp !== p) { k.ramp = p; k.vy = 7.6 + k.v * .05; k.h = .05; k.air = 0; if (k.dr) { if (k.tier) this.boost(k, [0, .7, 1.25, 2][k.tier], .3, 'drift' + k.tier); k.dr = 0; k.ch = 0; k.tier = 0; } this.ev('jump', k); } if (k.ramp && Math.abs(this.gap(k, k.ramp)) > 20) k.ramp = null; for (const h of T.hz) if (h.on && near(h, 1.6, T.haz === 'boat' || T.haz === 'log' ? 1.9 : 2.3)) this.hit(k, null, T.haz); }
    if (k.h < 2.2) { for (const o of T.orbs) if (o.t <= 0 && near(o, 1.2, 1.35)) { o.t = 3.5; this.ev('orb', k, { o }); if (!k.item && !k.roll) k.roll = me ? .9 : .6; } for (const o of T.gems) if (o.t <= 0 && near(o, 1, 1.3)) { o.t = 9; k.gems = Math.min(10, k.gems + 1); this.gauge(k, 4); this.ev('gem', k, { o }); } }
    const lap = Math.floor(k.prog / L); if (lap > k.lap && !k.fin) { if (lap > 0) { const q = this.t - k.lt; k.best = k.best ? Math.min(k.best, q) : q; k.lt = this.t; } k.lap = lap; if (lap >= LAPS) { k.fin = this.t; this.fins = (this.fins || 0) + 1; this.ev('fin', k, { n: this.fins }); } else this.ev('lap', k, { n: lap }); }
  }
}
const POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
return { TAU, clamp, mix, mod, LAPS, DIFF, HERO, IDS, ITEM, ITEMS, TRACKS, build, Race, POINTS, wrap: a => mod(a + Math.PI, TAU) - Math.PI, W: 1, L: 1 };
})();
if (typeof module !== 'undefined') module.exports = Core;
