// กติกาทั้งหมด: แจกไพ่ เปิดไพ่ จับคู่ พลังตัวละคร และลูกลิงคู่แข่ง (ไม่ยุ่งกับหน้าจอ ทดสอบแยกได้)
const Core = (() => {
const CHARS = {
  singh: { n: 'ลูกสิงห์', p: 'คำรามสิงห์', d: 'เปิดให้ดูทุกใบแวบหนึ่ง', c: '#5a6fd8', at: 1 },
  monkey: { n: 'ลูกลิงลพบุรี', p: 'มือไวลพบุรี', d: 'หยิบไพ่มาหงายค้างไว้หนึ่งใบ', c: '#e8a11c', at: 2 },
  garuda: { n: 'ลูกครุฑ', p: 'โฉบเวหา', d: 'บินโฉบเปิดให้ดูสี่ใบ', c: '#3f8fd0', at: 3 },
  kinnari: { n: 'ลูกกินรี', p: 'ขนนกชี้ทาง', d: 'ปักขนนกบนไพ่ที่เข้าชุดกัน', c: '#e58ab0', at: 5 },
  yak: { n: 'ลูกยักษ์', p: 'กระทืบแผ่นดิน', d: 'ไพ่ในแถวเดียวกันกระเด้งเปิดให้ดู', c: '#c9563c', at: 6 },
  horse: { n: 'ม้านิลมังกร', p: 'ควบมังกร', d: 'เพิ่มจำนวนครั้งที่พลาดได้อีก 3', c: '#f0c23c', at: 8 },
  fox: { n: 'จิ้งจอกเก้าหาง', p: 'เงาเก้าหาง', d: 'พลาดสองครั้งถัดไปไม่เสียอะไร', c: '#58b8a8', at: 10 },
  kraithong: { n: 'ลูกไกรทอง', p: 'หอกสัตตโลหะ', d: 'พุ่งหอกเปิดให้ดูทั้งแนวตั้ง', c: '#62b0e8', at: 12 },
  chalawan: { n: 'ลูกชาละวัน', p: 'งับกลืนน้ำ', d: 'งับไพ่ออกจากกระดานหนึ่งชุด', c: '#e8b45a', at: 14 },
  thotsakan: { n: 'ลูกทศกัณฐ์', p: 'สิบกรหยิบไพ่', d: 'สองตาถัดไปเปิดไพ่ได้เพิ่มอีกใบ', c: '#e06a86', at: 16 },
};
const IDS = Object.keys(CHARS);
const PROPS = 'durian mango pineapple coconut slice krathong lotus drum kite tea rocket planet duck turtle frog cat rabbit robot teddy mortar cake crab fire trophy donut mushroom bird butterfly lantern'.split(' '), SOLO = ['mortar', 'fire'];
const WORLDS = [{ n: 'งานวัด', bg: 'fair', d: 'จับคู่ไพ่ให้ครบ' }, { n: 'ตลาดน้ำ', bg: 'market', d: 'น้ำพัดไพ่สลับที่ จับตาดูให้ดี' }, { n: 'ป่าหิมพานต์', bg: 'forest', d: 'ระวังไพ่ฝาแฝดคนละสี' }, { n: 'สถานีอวกาศ', bg: 'space', d: 'ต้องหาให้ครบสามใบ' }, { n: 'กรุงลงกา', bg: 'lanka', d: 'ไพ่ติดโซ่และทุกอย่างรวมกัน' }];
// n = จำนวนชุด g = ใบต่อชุด sw = สลับที่ทุกกี่ตา tw = คู่แฝด lk = ชุดที่ติดโซ่ m = พลาดได้ s = พลาดไม่เกินเท่านี้ได้สามดาว
const L = (n, o = {}) => ({ n, g: 2, sw: 0, tw: 0, lk: 0, ...o });
const LEVELS = [
  L(3), L(4), L(5), L(6), L(6), L(7), L(8), L(8),
  L(6, { sw: 4 }), L(7, { sw: 4 }), L(8, { sw: 4 }), L(8, { sw: 3 }), L(9, { sw: 3 }), L(10, { sw: 3 }), L(10, { sw: 3 }), L(10, { sw: 2 }),
  L(6, { tw: 2 }), L(8, { tw: 2 }), L(8, { tw: 3 }), L(9, { tw: 3 }), L(10, { tw: 4 }), L(10, { tw: 4 }), L(11, { tw: 5 }), L(12, { tw: 5 }),
  L(3, { g: 3 }), L(4, { g: 3 }), L(5, { g: 3 }), L(5, { g: 3 }), L(6, { g: 3 }), L(6, { g: 3, tw: 1 }), L(7, { g: 3 }), L(8, { g: 3, tw: 2 }),
  L(8, { lk: 2 }), L(9, { lk: 2, tw: 2 }), L(10, { lk: 3, sw: 4 }), L(6, { g: 3, lk: 1, sw: 5 }), L(12, { lk: 3, tw: 3 }), L(12, { lk: 3, sw: 3, tw: 2 }), L(8, { g: 3, lk: 2, tw: 2 }), L(15, { lk: 4, sw: 3, tw: 4 }),
];
const MISS = /*MISS*/[[4,1],[5,2],[6,2],[7,3],[7,3],[9,4],[10,5],[10,3],[7,2],[8,3],[9,4],[9,4],[9,4],[12,5],[12,5],[12,5],[7,2],[9,4],[8,3],[9,3],[10,4],[10,4],[10,4],[12,4],[7,3],[8,4],[9,5],[10,5],[14,7],[14,7],[16,9],[18,10],[9,4],[8,3],[10,5],[13,7],[12,5],[12,5],[17,9],[15,7]]/*END*/;
MISS.forEach(([m, s], i) => { LEVELS[i].m = m; LEVELS[i].s = s; });
const shuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const friends = lv => IDS.filter(k => CHARS[k].at <= lv + 1);        // ตัวละครที่พบแล้วเมื่อถึงด่านนี้ (นับจาก 0)

function deal(cfg, rnd = Math.random) {
  cfg = { g: 2, ...cfg };
  const pool = shuf(cfg.friends || IDS, rnd), first = cfg.first, nc = Math.min(pool.length, Math.max(1, Math.round(cfg.n * .42)));
  const ch = [...new Set([...(first ? [first] : []), ...pool])].slice(0, nc), keys = [], pr = shuf(PROPS, rnd); let tw = cfg.tw || 0;
  const add = (a, b) => { if (keys.length < cfg.n) keys.push(a); if (tw > 0 && b && keys.length < cfg.n) { keys.push(b); tw--; } };
  const ct = Math.min(ch.length, Math.ceil(tw / 2));                  // แฝดครึ่งหนึ่งเป็นตัวละครคนละสีหน้า ที่เหลือเป็นของคนละสี
  ch.forEach((c, i) => { keys.push(c + '_n'); if (i < ct && keys.length < cfg.n) { keys.push(c + '_ko'); tw--; } }); keys.length = Math.min(keys.length, cfg.n);
  if (tw > 0) pr.sort((a, b) => SOLO.includes(a) - SOLO.includes(b)); for (const p of pr) add(p, SOLO.includes(p) ? null : p + '2');
  const cards = []; keys.forEach((k, u) => { for (let i = 0; i < cfg.g; i++) cards.push({ id: cards.length, key: k, u, ch: k.includes('_') ? k.split('_')[0] : null, st: 'down', lock: 0, mark: 0 }); });
  if (cfg.lk) shuf(keys.map((_, i) => i), rnd).slice(0, cfg.lk).forEach((u, i) => cards.forEach(c => { if (c.u === u) c.lock = Math.min(2 + i, cfg.n - cfg.lk); }));
  return { ...cfg, cards, slots: shuf(cards.map(c => c.id), rnd), cols: 4, open: [], miss: 0, got: 0, tries: 0, shield: 0, ten: 0, over: null, turn: 0, score: [0, 0], rnd };
}
const downs = G => G.cards.filter(c => c.st === 'down' && !c.lock), slotOf = (G, id) => G.slots.indexOf(id);
const can = (G, id) => { const c = G.cards[id]; return !G.over && c && c.st === 'down' && !c.lock; };
function take(G, ids, ev, by) { ids.forEach(i => { G.cards[i].st = 'gone'; }); G.got++; if (G.vs) G.score[G.turn]++; ev.push({ t: 'match', ids, by, ch: G.cards[ids[0]].ch, turn: G.turn }); const free = []; G.cards.forEach(c => { if (c.lock && c.st === 'down' && --c.lock === 0) free.push(c.id); }); if (G.cards.some(c => c.lock) || free.length) ev.push({ t: 'lock', free }); }
const peek = (G, ids) => ids.filter(i => G.cards[i].st === 'down' && !G.cards[i].lock);
function power(G, ch, ids, ev) {
  const e = { t: 'power', ch, ids }, D = downs(G), row = i => slotOf(G, i) / G.cols | 0, col = i => slotOf(G, i) % G.cols; if (!G.cards.some(c => c.st !== 'gone')) return; ev.push(e);
  if (ch === 'singh') e.peek = D.map(c => c.id);
  if (ch === 'garuda') e.peek = shuf(D, G.rnd).slice(0, 4).map(c => c.id);
  if (ch === 'yak') { const s = new Set(ids.map(row)); e.rows = [...s]; e.peek = peek(G, G.slots.filter(i => s.has(row(i)))); }
  if (ch === 'kraithong') { const s = new Set(ids.map(col)); e.colz = [...s]; e.peek = peek(G, G.slots.filter(i => s.has(col(i)))); }
  if (ch === 'monkey') { const h = G.cards.filter(c => c.st === 'held').map(c => c.u), c = shuf(D.filter(c => !h.includes(c.u)), G.rnd)[0]; if (c) { c.st = 'held'; e.hold = c.id; } }
  if (ch === 'kinnari' || ch === 'chalawan') {
    const us = shuf([...new Set(D.map(c => c.u))].filter(u => D.filter(c => c.u === u).length === G.g && !D.some(c => c.u === u && c.mark)), G.rnd).sort((a, b) => ch === 'chalawan' ? !!D.find(c => c.u === a).ch - !!D.find(c => c.u === b).ch : 0);
    if (us.length) { const q = D.filter(c => c.u === us[0]).map(c => c.id); if (ch === 'kinnari') { q.forEach(i => { G.cards[i].mark = 1; }); e.mark = q; } else { e.eat = q; take(G, q, ev, 'eat'); } }
  }
  if (ch === 'horse') { e.plus = 1; G.miss -= G.vs ? 0 : 3; if (G.vs) G.score[G.turn]++; }
  if (ch === 'fox') G.shield += 2;
  if (ch === 'thotsakan') G.ten += 2;
}
function endTry(G, ev) {
  G.tries++; if (G.ten) G.ten--; G.open = [];
  if (G.cards.every(c => c.st === 'gone')) { G.over = 'win'; ev.push({ t: 'win' }); return; }
  if (G.m && G.miss >= G.m) { G.over = 'lose'; ev.push({ t: 'lose' }); return; }
  if (G.sw && G.tries % G.sw === 0) { const D = shuf(downs(G), G.rnd).slice(0, 2); if (D.length === 2) { const [a, b] = D.map(c => slotOf(G, c.id)); [G.slots[a], G.slots[b]] = [G.slots[b], G.slots[a]]; ev.push({ t: 'swap', ids: D.map(c => c.id) }); } }
}
// เปิดไพ่หนึ่งใบ คืนรายการเหตุการณ์ให้หน้าจอเล่นตามลำดับ
function flip(G, id) {
  if (!can(G, id)) return []; const c = G.cards[id], ev = [{ t: 'flip', id }]; c.st = 'up'; G.open.push(id);
  const same = G.cards.filter(q => q.u === c.u && (q.st === 'up' || q.st === 'held')).map(q => q.id);
  if (same.length === G.g) { const rest = G.open.filter(i => !same.includes(i)); rest.forEach(i => { G.cards[i].st = 'down'; }); take(G, same, ev, 'pair'); if (rest.length) ev.push({ t: 'back', ids: rest }); if (c.ch && !G.plain) power(G, c.ch, same, ev); endTry(G, ev); return ev; }
  const cnt = {}; G.open.forEach(i => { const u = G.cards[i].u; cnt[u] = (cnt[u] || 0) + 1; });
  if (G.open.length - Math.max(...Object.values(cnt)) > (G.ten ? 1 : 0)) {
    const ids = G.open.slice(); ids.forEach(i => { G.cards[i].st = 'down'; }); let safe = false; if (G.shield) { G.shield--; safe = true; } else G.miss++;
    ev.push({ t: 'miss', ids, safe }); if (G.vs && !safe) { G.turn ^= 1; G.ten = 0; ev.push({ t: 'turn', turn: G.turn }); } endTry(G, ev);
  }
  return ev;
}
const stars = G => G.miss <= G.s ? 3 : G.miss <= (G.s + G.m) / 2 ? 2 : 1;
// คู่แข่ง: จำไพ่ที่เห็นได้ไม่ครบทุกใบ keep = โอกาสที่จะจำได้
function see(mem, G, ids, keep) { ids.forEach(i => { if (G.rnd() < keep) mem.add(i); }); }
function think(mem, G) {
  const D = downs(G), up = G.cards.filter(c => c.st === 'up' || c.st === 'held'), K = D.filter(c => mem.has(c.id)); D.filter(c => c.mark).forEach(c => K.push(c));
  const M = D.filter(c => c.mark), full = u => up.filter(c => c.u === u).length + K.filter((c, i) => c.u === u && K.indexOf(c) === i).length >= G.g;
  if (G.open.length) { const us = G.open.map(i => G.cards[i].u); for (const u of us) { const c = K.find(c => c.u === u); if (c) return c.id; } if (G.cards[G.open[0]].mark && M.length) return M[0].id; }
  else { const c = K.find(c => full(c.u)); if (c) return c.id; }
  const un = D.filter(c => !mem.has(c.id)); const P = un.length ? un : D; return P.length ? P[G.rnd() * P.length | 0].id : -1;
}
return { CHARS, IDS, PROPS, SOLO, WORLDS, LEVELS, friends, deal, flip, can, stars, see, think, shuf, downs };
})();
if (typeof module !== 'undefined') module.exports = Core;
