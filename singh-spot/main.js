// หน้าจอ การแตะ ซูม และโหมดเล่น
{
const $ = s => document.querySelector(s), KEY = 'singh-spot-v1', T = Core.TIERS, STAR = 'M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z';
const S = Object.assign({ st: {}, best: {}, last: {}, rush: 0, snd: true, calm: false, how: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* เล่นต่อได้โดยไม่บันทึก */ } };
const star = on => `<svg class="s${on ? ' on' : ''}" viewBox="0 0 24 24"><path d="${STAR}"/></svg>`, stars = n => [0, 1, 2].map(i => star(i < n)).join(''), got = (id, t) => (S.st[id] || [])[t] || 0, mmss = s => { s = Math.max(0, Math.ceil(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
const imgs = {}, load = u => imgs[u] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[u]; no(new Error(u)); }; i.src = u; });
const NS = 'http://www.w3.org/2000/svg', el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
const panes = [...document.querySelectorAll('.pane')], lays = panes.map(p => p.querySelector('.lay')), cvs = panes.map(p => p.querySelector('canvas')), svgs = panes.map(p => p.querySelector('svg'));
let G = null, z = 1, px = 0, py = 0, PW = 400, PH = 300, tok = 0, blink = 0;

// ---------- หน้าแรก ----------
const nextLv = () => { for (let t = 0; t < 3; t++) for (const s of SCENES) if (!got(s.id, t) && (!t || got(s.id, t - 1))) return [s, t]; return null; };
function home() {
  G = null; clearInterval(blink); $('#play').hidden = true; $('#veil').hidden = true; $('#home').hidden = false; const n = nextLv();
  $('#go').textContent = n ? (Object.keys(S.st).length ? 'เล่นต่อ' : 'เริ่มเล่น') : 'สุ่มฉาก'; $('#rushBest').textContent = S.rush ? 'สถิติ ' + S.rush + ' จุด' : 'เล่นไม่รู้จบ';
  $('#tot').innerHTML = star(1) + SCENES.reduce((a, s) => a + [0, 1, 2].reduce((b, t) => b + got(s.id, t), 0), 0) + '/' + SCENES.length * 9;
  $('#grid').innerHTML = SCENES.map((s, i) => `<button class="sc" data-i="${i}"><img src="s/${s.id}_t.webp" alt="" width="400" height="300"><span>${s.n}</span><div class="st">${[0, 1, 2].map(t => `<u>${stars(got(s.id, t))}</u>`).join('')}</div></button>`).join('');
}
function dlg(h) { $('#box').innerHTML = h; $('#veil').hidden = false; $('#box button:not(:disabled)')?.focus({ preventScroll: true }); }
const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = () => { Sound.boot(); Sound.play('tap'); f(); }; }, shut = () => { $('#veil').hidden = true; };
function pickLevel(s) {
  dlg(`<img src="s/${s.id}_t.webp" alt=""><h2>${s.n}</h2><div class="col">${T.map((t, i) => { const lock = i && !got(s.id, i - 1), b = S.best[s.id + i]; return `<button class="lv" id="lv${i}" ${lock ? 'disabled' : ''}><div><b>${t.n}</b><small>${lock ? 'ผ่านระดับ' + T[i - 1].n + 'ก่อน' : 'หา ' + t.d + ' จุด' + (b ? ' · เร็วสุด ' + mmss(b) : '')}</small></div><div>${stars(got(s.id, i))}</div></button>`; }).join('')}<button class="flat" id="x">กลับ</button></div>`);
  T.forEach((_, i) => on('lv' + i, () => start(s, i))); on('x', shut);
}

// ---------- เริ่มด่าน ----------
async function setup(sc, ids) {
  const my = ++tok; const [a, b] = await Promise.all([load(`s/${sc.id}.webp`), load(`s/${sc.id}_d.webp`)]); if (my !== tok) return false;
  const c = cvs.map(v => v.getContext('2d')); c.forEach(x => x.drawImage(a, 0, 0)); G.side = {};
  for (const i of ids) { const d = sc.d[i], s = G.side[i] = Math.random() < .5 ? 0 : 1, [x, y, w, h] = d.a; c[s].drawImage(b, d.s[0], d.s[1], w, h, x, y, w, h); }   // สุ่มว่าภาพไหนถูกเปลี่ยน
  svgs.forEach(s => s.replaceChildren()); return true;
}
async function begin(sc, ids) {
  G.sc = sc; G.ids = ids; G.left = [...ids]; G.run = false; clearInterval(blink); $('#home').hidden = true; $('#play').hidden = false; $('#play').classList.remove('revw'); $('#rev').hidden = true; zoomTo(1, 0, 0); layout(); hud();
  const g = G; try { if (!await setup(sc, ids) || G !== g) return; } catch { dlg('<h2>โหลดภาพไม่สำเร็จ</h2><p>ต่อเน็ตแล้วลองอีกครั้ง</p><div class="col"><button class="big" id="r">ลองใหม่</button><button class="flat" id="h">หน้าแรก</button></div>'); on('r', () => { shut(); begin(sc, ids); }); on('h', home); return; }
  if (!S.how) return how(() => { G.run = true; }); G.run = true;
}
function start(sc, tier) { shut(); const t = T[tier], ids = Core.pick(sc, t.d, tier, S.last[sc.id]); S.last[sc.id] = ids; save(); G = { mode: 'lv', tier, t: 0, max: t.t, rem: t.t, calm: S.calm, hints: 0, hmax: 3, miss: 0, combo: 0, lastFind: -99, n: ids.length }; begin(sc, ids); }
function rush() { shut(); G = { mode: 'rush', t: 0, max: 60, rem: 60, calm: false, hints: 0, hmax: 1, miss: 0, combo: 0, lastFind: -99, score: 0, round: 0, bag: [] }; rushNext(); }
function rushNext() { const g = G; g.round++; if (!g.bag.length) { g.bag = SCENES.map((_, i) => i).sort(() => Math.random() - .5); if (SCENES[g.bag[0]] === g.sc) g.bag.push(g.bag.shift()); } const sc = SCENES[g.bag.shift()], ids = Core.pick(sc, 3, g.round < 4 ? 0 : g.round < 9 ? 1 : 2, S.last[sc.id]); S.last[sc.id] = ids; load(`s/${SCENES[g.bag[0] ?? 0].id}.webp`).catch(() => {}); load(`s/${SCENES[g.bag[0] ?? 0].id}_d.webp`).catch(() => {}); begin(sc, ids); }
function how(f) { const I = d => `<svg viewBox="0 0 24 24">${d}</svg>`; dlg(`<h2>วิธีเล่น</h2><ul class="how"><li>${I('<path d="M9 11V5a2 2 0 1 1 4 0v5l5 1.2a2.5 2.5 0 0 1 2 2.8L19 22H10l-5-7a1.7 1.7 0 0 1 2.6-2.2z"/>')}<span>สองภาพต่างกันบางจุด แตะจุดที่ต่าง แตะภาพไหนก็ได้</span></li><li>${I('<path d="M3 3h7v2.5H7.3l3.7 3.7-1.8 1.8L5.5 7.3V10H3zM21 21h-7v-2.5h2.7L13 14.8l1.8-1.8 3.7 3.7V14H21z"/>')}<span>ถ่างสองนิ้วเพื่อซูม สองภาพขยับไปพร้อมกัน</span></li><li>${I('<path d="M10 2a8 8 0 1 0 4.9 14.3l5 5 2.1-2.1-5-5A8 8 0 0 0 10 2zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/>')}<span>หาไม่เจอ กดแว่นขยายให้ช่วยใบ้</span></li></ul><button class="big" id="ok" style="width:100%">เข้าใจแล้ว</button>`); on('ok', () => { S.how = true; save(); shut(); f(); }); }

// ---------- แถบบน ----------
function hud() {
  const g = G; $('#where').textContent = g.mode === 'rush' ? 'แข่งเวลา · เจอแล้ว ' + g.score : g.sc.n + ' · ' + T[g.tier].n; $('#pips').innerHTML = g.ids.map((_, i) => `<i class="${i < g.ids.length - g.left.length ? 'on' : ''}"></i>`).join(''); $('#pips').setAttribute('aria-label', `เจอ ${g.ids.length - g.left.length} จาก ${g.ids.length}`);
  $('#hn').textContent = g.hmax - g.hints; $('#hint').disabled = g.hints >= g.hmax; $('#bar').style.visibility = g.calm ? 'hidden' : ''; clock();
}
function clock() { const g = G, s = g.calm ? g.t : g.rem; $('#clock').textContent = mmss(s); if (!g.calm) { $('#bar i').style.transform = `scaleX(${Math.max(0, Math.min(1, g.rem / g.max))})`; } $('#play').classList.toggle('low', !g.calm && g.rem < 11); }
let prev = 0; function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.1, (now - prev) / 1000); prev = now; step(dt); }
function step(dt) { const g = G; if (!g || !g.run) return; g.t += dt; if (!g.calm) { const a = Math.ceil(g.rem); g.rem -= dt; if (Math.ceil(g.rem) !== a && g.rem < 10 && g.rem > 0) Sound.play('tick'); if (g.rem <= 0) return over(); } if ((g.ck = (g.ck || 0) + dt) > .1) { g.ck = 0; clock(); } }

// ---------- จัดวางและซูม ----------
function layout() { if ($('#play').hidden) return; const b = $('#panes'), W = b.clientWidth - 8, H = b.clientHeight, a = Math.min(W, (H - 8) / 2 * 4 / 3), c = Math.min((W - 8) / 2, H * 4 / 3), col = a >= c; b.classList.toggle('col', col); PW = Math.floor(col ? a : c); PH = PW * 3 / 4; for (const p of panes) { p.style.width = PW + 'px'; p.style.height = PH + 'px'; } zoomTo(z, px, py); }
function zoomTo(k, x, y) { z = Math.max(1, Math.min(5, k)); px = Math.min(0, Math.max(PW - PW * z, x)); py = Math.min(0, Math.max(PH - PH * z, y)); if (z < 1.02) z = 1, px = py = 0; for (const l of lays) l.style.transform = `translate(${px}px,${py}px) scale(${z})`; $('#fit').hidden = z === 1; }
const P = new Map(); let ges = null;
const at = (e, i) => { const r = panes[i].getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
panes.forEach((p, i) => {
  p.addEventListener('pointerdown', e => { Sound.boot(); if (e.button) return; try { p.setPointerCapture(e.pointerId); } catch { /* นิ้วปล่อยไปแล้ว */ } P.set(e.pointerId, { i, q: at(e, i) }); const L = [...P.values()]; if (L.length === 1) ges = { tap: true, q: L[0].q, px, py }; else if (L.length === 2) { const [a, b] = L; ges = { d: Math.hypot(a.q[0] - b.q[0], a.q[1] - b.q[1]) || 1, m: [(a.q[0] + b.q[0]) / 2, (a.q[1] + b.q[1]) / 2], z, px, py }; } });
  p.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o || !ges) return; o.q = at(e, o.i); const L = [...P.values()]; if (L.length === 1 && ges.q) { const dx = o.q[0] - ges.q[0], dy = o.q[1] - ges.q[1]; if (Math.hypot(dx, dy) > 9) ges.tap = false; if (!ges.tap && z > 1) zoomTo(z, ges.px + dx, ges.py + dy); } else if (L.length === 2 && ges.d) { const [a, b] = L, k = Math.max(1, Math.min(5, ges.z * Math.hypot(a.q[0] - b.q[0], a.q[1] - b.q[1]) / ges.d)), m = [(a.q[0] + b.q[0]) / 2, (a.q[1] + b.q[1]) / 2]; zoomTo(k, m[0] - (ges.m[0] - ges.px) * k / ges.z, m[1] - (ges.m[1] - ges.py) * k / ges.z); } });
  const end = e => { const o = P.get(e.pointerId); if (!o) return; P.delete(e.pointerId); if (e.type === 'pointerup' && ges?.tap && !P.size) tap((o.q[0] - px) / z / PW * 1200, (o.q[1] - py) / z / PH * 900, i); const L = [...P.values()]; ges = L.length ? { tap: false, q: L[0].q, px, py } : null; };
  p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end);
  p.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = at(e, i), k = Math.max(1, Math.min(5, z * Math.exp(-e.deltaY * .0025))); zoomTo(k, x - (x - px) * k / z, y - (y - py) * k / z); }, { passive: false });
});
for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false }); $('#play').addEventListener('touchmove', e => e.preventDefault(), { passive: false });

// ---------- แตะหาจุดต่าง ----------
const ringAt = (d, cls) => { const g = el('g', { class: cls || '' }), [x, y, w, h] = d.r[0], a = { cx: x + w / 2, cy: y + h / 2, rx: Math.max(30, w * .62 + 12), ry: Math.max(30, h * .62 + 12) }; if (cls === 'gone') g.append(el('ellipse', { ...a, class: 'miss' })); else g.append(el('ellipse', { ...a, class: 'ok' }), el('ellipse', { ...a, class: 'ok2' })); return g; };
let tt; function toast(t, bad) { const e = $('#toast'); e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => { e.className = ''; }, 1500); }
function tap(x, y, side) {
  const g = G; if (!g || !g.run) return; const pad = Math.max(10, 20 / (PW * z / 1200)), i = Core.hit(g.sc, g.left, x, y, pad);
  if (i < 0) {
    if (Core.hit(g.sc, g.ids.filter(k => !g.left.includes(k)), x, y, pad) >= 0 || g.t < (g.lock || 0)) return;
    g.miss++; g.combo = 0; g.lock = g.t + .5; const s = 24 / z + 8, m = el('path', { class: 'no', d: `M${x - s} ${y - s}L${x + s} ${y + s}M${x + s} ${y - s}L${x - s} ${y + s}` }); svgs[side].append(m); setTimeout(() => m.remove(), 1000); panes[side].classList.remove('shake'); void panes[side].offsetWidth; panes[side].classList.add('shake'); Sound.play('miss'); if (!g.calm) { g.rem -= 5; toast('ไม่ใช่จุดนี้ −5 วินาที', true); clock(); } return;
  }
  g.left.splice(g.left.indexOf(i), 1); svgs.forEach(s => { s.querySelector('.hr')?.remove(); s.append(ringAt(g.sc.d[i], 'new')); }); g.combo = g.t - g.lastFind < 7 ? g.combo + 1 : 0; g.lastFind = g.t; Sound.play('find', g.mode === 'rush' ? Math.min(8, g.combo) : g.ids.length - g.left.length - 1);
  let add = 0; if (g.mode === 'rush') { g.score++; add = Math.max(3, 8 - (g.round / 4 | 0)); } else if (!g.calm && g.combo > 0) add = 3; if (add) g.rem = Math.min(g.max, g.rem + add); toast(g.sc.d[i].t + (add ? ` +${add} วินาที` : '')); hud();
  if (!g.left.length) { g.run = false; setTimeout(() => { if (G !== g) return; g.mode === 'rush' ? rushNext() : win(); }, g.mode === 'rush' ? 650 : 1100); }
}
$('#hint').onclick = () => { const g = G; if (!g || !g.run || g.hints >= g.hmax || svgs[0].querySelector('.hr')) return; Sound.boot(); g.hints++; Sound.play('hint'); zoomTo(1, 0, 0); const [x, y, w, h] = g.sc.d[g.left[Math.random() * g.left.length | 0]].r[0], r = Math.max(105, Math.max(w, h) * .75), o = r * .35, cx = x + w / 2 + (Math.random() * 2 - 1) * o, cy = y + h / 2 + (Math.random() * 2 - 1) * o; svgs.forEach(s => { const e = el('circle', { class: 'hr', cx, cy, r }); s.append(e); setTimeout(() => e.remove(), 5000); }); hud(); };

// ---------- จบด่าน ----------
function win() {
  const g = G, id = g.sc.id, n = Core.stars(g), a = S.st[id] ||= [0, 0, 0], k = id + g.tier, rec = !S.best[k] || g.t < S.best[k]; if (n > a[g.tier]) a[g.tier] = n; if (rec) S.best[k] = g.t; save(); Sound.play('win'); [0, 1, 2].slice(0, n).forEach(i => setTimeout(() => Sound.play('star', i), 900 + i * 220));
  const nx = g.tier < 2 ? [g.sc, g.tier + 1] : nextLv(); const why = [g.hints && 'ใช้ตัวช่วย', g.miss > 2 && 'แตะพลาดเกิน 2 ครั้ง', g.extra && 'ขอเวลาเพิ่ม'].filter(Boolean);
  dlg(`<div class="bs">${[0, 1, 2].map(i => star(i < n).replace('<svg', `<svg style="animation-delay:${.2 + i * .2}s"`)).join('')}</div><h2>${n === 3 ? 'ตาไวสุดยอด' : 'เจอครบแล้ว'}</h2><p>ใช้เวลา ${mmss(g.t)}${rec ? ' สถิติใหม่' : ' · เร็วสุด ' + mmss(S.best[k])}${why.length ? '<br>ดาวหายเพราะ' + why.join(' และ') : ''}</p><div class="col">${nx ? `<button class="big" id="n">${nx[0] === g.sc ? 'ระดับ' + T[nx[1]].n + ' หา ' + T[nx[1]].d + ' จุด' : 'ไปฉาก' + nx[0].n}</button>` : ''}<div class="row"><button class="flat" id="v">ดูภาพเทียบ</button><button class="flat" id="r">เล่นอีกรอบ</button></div><button class="flat" id="h">หน้าแรก</button></div>`);
  on('n', () => start(...nx)); on('r', () => start(g.sc, g.tier)); on('h', home); on('v', () => review(win0));
  const win0 = () => { $('#veil').hidden = false; };
}
function over() {
  const g = G; g.run = false; g.rem = 0; clock(); Sound.play('lose');
  if (g.mode === 'rush') { const rec = g.score > S.rush; if (rec) { S.rush = g.score; save(); } dlg(`<h2>${rec ? 'สถิติใหม่' : 'หมดเวลา'}</h2><p>เจอทั้งหมด ${g.score} จุด${rec ? '' : ' · สถิติ ' + S.rush + ' จุด'}</p><div class="col"><button class="big" id="r">แข่งอีกครั้ง</button><div class="row"><button class="flat" id="v">ดูเฉลย</button><button class="flat" id="h">หน้าแรก</button></div></div>`); on('r', rush); }
  else { dlg(`<h2>หมดเวลา</h2><p>เหลืออีก ${g.left.length} จุดเท่านั้น</p><div class="col">${g.extra ? '' : '<button class="big" id="m">ขอเวลาเพิ่ม 40 วินาที</button>'}<button class="${g.extra ? 'big' : 'flat'}" id="r">เริ่มใหม่</button><div class="row"><button class="flat" id="v">ดูเฉลย</button><button class="flat" id="h">หน้าแรก</button></div></div>`); on('m', () => { g.extra = true; g.rem = 40; g.run = true; shut(); clock(); }); on('r', () => start(g.sc, g.tier)); }
  on('h', home); on('v', () => { document.getElementById('m')?.remove(); review(() => { $('#veil').hidden = false; }); });
}
// ดูเฉลย: ภาพบนสลับไปมาระหว่างสองแบบ จุดต่างจะกะพริบให้เห็น
function review(back) {
  shut(); const g = G; zoomTo(1, 0, 0); $('#play').classList.add('revw'); $('#rev').hidden = false; $('#revT').textContent = 'ภาพแรกกำลังสลับไปมา จุดที่กะพริบคือจุดต่าง'; svgs.forEach(s => { s.replaceChildren(); g.ids.forEach(i => s.append(ringAt(g.sc.d[i], g.left.includes(i) ? 'gone' : ''))); }); layout();
  const a = document.createElement('canvas'); a.width = 1200; a.height = 900; a.getContext('2d').drawImage(cvs[0], 0, 0); let k = 0; clearInterval(blink); blink = setInterval(() => { cvs[0].getContext('2d').drawImage(++k % 2 ? cvs[1] : a, 0, 0); }, 700);
  $('#revB').onclick = () => { Sound.play('tap'); clearInterval(blink); cvs[0].getContext('2d').drawImage(a, 0, 0); $('#play').classList.remove('revw'); $('#rev').hidden = true; layout(); back(); };
}
function pause() { const g = G; if (!g || !g.run) return; g.run = false; P.clear(); ges = null; dlg(`<h2>หยุดพัก</h2><p>${g.mode === 'rush' ? 'เจอแล้ว ' + g.score + ' จุด' : 'เหลืออีก ' + g.left.length + ' จุด'}</p><div class="col"><button class="big" id="c">เล่นต่อ</button><div class="row"><button class="flat" id="r">เริ่มใหม่</button><button class="flat" id="h">หน้าแรก</button></div><button class="flat" id="w">วิธีเล่น</button></div>`); on('c', () => { shut(); g.run = true; }); on('r', () => g.mode === 'rush' ? rush() : start(g.sc, g.tier)); on('h', home); on('w', () => how(() => { g.run = true; })); }

// ---------- ปุ่มและเริ่มเกม ----------
const sndIco = () => { $('#snd').innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z"/>${S.snd ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' : '<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'}</svg>`; $('#snd').setAttribute('aria-label', S.snd ? 'ปิดเสียง' : 'เปิดเสียง'); };
Sound.set(S.snd); sndIco(); $('#snd').onclick = () => { S.snd = !S.snd; Sound.set(S.snd); Sound.boot(); sndIco(); save(); }; $('#calm').checked = S.calm; $('#calm').onchange = e => { S.calm = e.target.checked; save(); };
on('go', () => { const n = nextLv(); n ? start(...n) : start(SCENES[Math.random() * SCENES.length | 0], 2); }); on('rush', rush); $('#pause').onclick = () => { Sound.play('tap'); pause(); }; $('#fit').onclick = () => zoomTo(1, 0, 0); $('#grid').onclick = e => { const b = e.target.closest('.sc'); if (b) { Sound.boot(); Sound.play('tap'); pickLevel(SCENES[b.dataset.i]); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('resize', layout); new ResizeObserver(layout).observe($('#panes')); addEventListener('keydown', e => { if (e.key === 'Escape') G?.run ? pause() : !G && shut(); });
home(); requestAnimationFrame(frame);
window.spot = { get G() { return G; }, S, step, start, rush, home, view: () => ({ z, px, py, PW, PH }) };
if (document.body.dataset.pwa && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { const a = $('#air'); a.hidden = false; a.textContent = matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'พร้อมเล่นในโหมดเครื่องบินแล้ว' : 'เก็บเกมไว้ในเครื่องแล้ว กดแชร์แล้วเลือกเพิ่มไปยังหน้าจอโฮม เพื่อเล่นในโหมดเครื่องบิน'; }).catch(() => {});
}
