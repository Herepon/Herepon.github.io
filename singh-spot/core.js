// กติกา: เลือกจุดต่าง ตรวจการแตะ ให้ดาว (ไม่ยุ่งกับหน้าจอ ทดสอบแยกได้)
const Core = (() => {
const TIERS = [{ n: 'ง่าย', d: 5, t: 120 }, { n: 'กลาง', d: 7, t: 130 }, { n: 'ยาก', d: 9, t: 140 }];
// สุ่มจุดต่าง n จุดที่ไม่ทับกัน ระดับง่ายเน้นจุดเด่น ระดับยากเน้นจุดเล็ก และเลี่ยงชุดที่เพิ่งเล่น
function pick(sc, n, tier, last = [], rnd = Math.random) {
  const order = sc.d.map((_, i) => i).sort((a, b) => sc.d[b].v - sc.d[a].v), rank = []; order.forEach((i, k) => { rank[i] = k / (order.length - 1); });
  let best = [];
  for (let go = 0; go < 80 && best.length < n; go++) {
    const out = []; let pool = order.slice();
    while (out.length < n && pool.length) {
      const w = pool.map(i => { const r = rank[i]; let q = tier === 0 ? (r < .65 ? 1 : .12) : tier === 2 ? .35 + r : 1; if (last.includes(i)) q *= .3; return q; });
      let s = rnd() * w.reduce((a, b) => a + b, 0), k = 0; while (k < pool.length - 1 && (s -= w[k]) > 0) k++;
      const i = pool[k]; out.push(i); const c = sc.d[i].c; pool = pool.filter(j => j !== i && !c.includes(j) && !sc.d[j].c.includes(i));
    }
    if (out.length > best.length) best = out;
  }
  return best;
}
// แตะที่ x,y ในพิกัดภาพ 1200x900: คืนจุดที่ใกล้ที่สุดในระยะ pad
function hit(sc, ids, x, y, pad) {
  let b = -1, bd = 1e9; for (const i of ids) for (const [rx, ry, w, h] of sc.d[i].r) { const dx = Math.max(rx - x, 0, x - rx - w), dy = Math.max(ry - y, 0, y - ry - h), d = Math.hypot(dx, dy); if (d <= pad && d < bd) { bd = d; b = i; } }
  return b;
}
const stars = g => Math.max(1, 3 - (g.hints > 0 ? 1 : 0) - (g.miss > 2 ? 1 : 0) - (g.extra ? 1 : 0));
return { TIERS, pick, hit, stars };
})();
if (typeof module !== 'undefined') module.exports = Core;
