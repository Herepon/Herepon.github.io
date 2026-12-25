// หน้าจอ กระดานไพ่ และโหมดเล่น
{
const $ = s => document.querySelector(s), KEY = 'khu-hu-v1', { CHARS, IDS, WORLDS, LEVELS } = Core, STAR = 'M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z';
const S = Object.assign({ st: [], race: 0, ape: 0, snd: true, back: 0, met: {}, how: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* เล่นต่อได้โดยไม่บันทึก */ } };
const star = on => `<svg class="s${on ? ' on' : ''}" viewBox="0 0 24 24"><path d="${STAR}"/></svg>`, stars = n => [0, 1, 2].map(i => star(i < n)).join(''), total = () => S.st.reduce((a, b) => a + (b || 0), 0);
const BACKS = [['ชาด', '#c8402f', '#ffd98a', 0], ['ครามทะเล', '#1f5fa8', '#bfe6ff', 20], ['ดอกบัว', '#c24a86', '#ffe0ee', 45], ['ใบตอง', '#2f7d3a', '#e6f5b0', 75], ['ทองลงกา', '#4a2470', '#ffcf3f', 105]];
// ลายประจำยามในตาข่ายข้าวหลามตัด
const backURL = i => { const [, a, b] = BACKS[i], pet = (r, s) => [0, 90, 180, 270].map(d => `<path transform="rotate(${d + r} 50 60)" d="M50 60C${50 - s} ${60 - s} ${50 - s * .7} ${60 - s * 1.7} 50 ${60 - s * 2.2}C${50 + s * .7} ${60 - s * 1.7} ${50 + s} ${60 - s} 50 60"/>`).join(''); return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120"><defs><pattern id="p" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 0L20 10L10 20L0 10Z" fill="none" stroke="${b}" stroke-opacity=".35"/><circle cx="10" cy="10" r="1.8" fill="${b}" fill-opacity=".5"/></pattern></defs><rect width="100" height="120" rx="12" fill="${b}"/><rect x="4" y="4" width="92" height="112" rx="9" fill="${a}"/><rect x="8" y="8" width="84" height="104" rx="6" fill="url(#p)" stroke="${b}" stroke-width="1.5"/><circle cx="50" cy="60" r="29" fill="${a}" stroke="${b}" stroke-width="2.5"/><g fill="${b}" fill-opacity=".6">${pet(45, 8)}</g><g fill="${b}">${pet(0, 11)}</g><circle cx="50" cy="60" r="5.500" fill="${a}" stroke="${b}" stroke-width="2"/></svg>`)}")`; };
const TINT = ['#ffe3a0', '#c9ecd8', '#ffd0c0', '#cfe2ff', '#ecd6f6', '#e4efb4'], tint = k => { const c = k.split('_')[0]; return CHARS[c] ? CHARS[c].c : TINT[Core.PROPS.indexOf(k.replace('2', '')) % 6]; };   // ไพ่แฝดใช้พื้นสีเดียวกัน
const imgs = {}, load = k => imgs[k] ||= new Promise(ok => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(true), () => ok(true)); i.onerror = () => { delete imgs[k]; ok(false); }; i.src = `c/${k}.webp`; });
let G = null, E = [], busy = false, skip = null, queued = -1, mem = null, cap = '';
const sleep = (ms, can) => new Promise(ok => { const id = setTimeout(end, ms / (window.__fast || 1)); function end() { clearTimeout(id); skip = null; ok(); } if (can) skip = end; });

// ---------- หน้าแรก ----------
const nextLv = () => { const i = LEVELS.findIndex((_, i) => !S.st[i]); return i < 0 ? LEVELS.length - 1 : i; };
function home() {
  G = null; Fx.clear(); $('#play').hidden = true; $('#veil').hidden = true; $('#home').hidden = false; const n = nextLv(), T = total();
  $('#go').textContent = S.st.length ? `เล่นต่อ ด่าน ${n + 1}` : 'เริ่มเล่น'; $('#raceB').textContent = S.race ? 'สถิติ ' + S.race + ' ชุด' : 'เล่นไม่รู้จบ'; $('#apeB').textContent = S.ape ? 'ชนะ ' + S.ape + ' ครั้ง' : 'แข่งความจำ'; $('#tot').innerHTML = star(1) + T + '/' + LEVELS.length * 3;
  $('#map').innerHTML = WORLDS.map((w, k) => `<div class="wd" style="background-image:url(w_${w.bg}.webp)"><div><h3>${w.n}</h3><p>${w.d}</p><div class="lvs">${[0, 1, 2, 3, 4, 5, 6, 7].map(j => { const i = k * 8 + j; return `<button class="lv${i === n ? ' now' : ''}" data-i="${i}" ${i > n ? 'disabled' : ''} aria-label="ด่าน ${i + 1}">${i + 1}<div>${stars(S.st[i] || 0)}</div></button>`; }).join('')}</div></div></div>`).join('');
  $('#pals').innerHTML = IDS.map(k => { const c = CHARS[k], ok = c.at <= n + 1; return `<div class="pal${ok ? '' : ' no'}" style="--c:${c.c}"><i><img src="c/${k}_n.webp" alt="" loading="lazy"></i><div><b>${ok ? c.n : 'ยังไม่พบ'}</b>${ok ? `<em>${c.p}</em><small>${c.d}</small>` : `<small>จะเจอในด่าน ${c.at}</small>`}</div></div>`; }).join('');
  if (T < BACKS[S.back][3]) S.back = 0; $('#backs').innerHTML = BACKS.map(([nm, , , need], i) => `<button class="bkb${i === S.back ? ' on' : ''}" data-i="${i}" ${T < need ? 'disabled' : ''}><i style='background-image:${backURL(i)}'></i>${T < need ? need + ' ดาว' : nm}</button>`).join('');
}
function dlg(h) { $('#box').innerHTML = h; $('#veil').hidden = false; $('#box button')?.focus({ preventScroll: true }); }
const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = () => { Sound.boot(); Sound.play('tap'); f(); }; }, shut = () => { $('#veil').hidden = true; };
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };

// ---------- เริ่มเกม ----------
const bg = w => { $('#play').style.backgroundImage = `url(bg_${WORLDS[w].bg}.webp)`; };
async function setup(cfg) {
  shut(); G = Core.deal(cfg); const g = G; busy = true; queued = -1; $('#home').hidden = true; $('#play').hidden = false; bg(cfg.w || 0); build(); hud();
  const keys = [...new Set(g.cards.map(c => c.key))], ch = [...new Set(g.cards.map(c => c.ch).filter(Boolean))].map(c => c + '_atk'); const ok = await Promise.all(keys.map(load)); ch.forEach(load); if (G !== g) return false;
  if (ok.includes(false)) { dlg('<h2>โหลดภาพไม่สำเร็จ</h2><p>ต่อเน็ตแล้วลองอีกครั้ง</p><div class="col"><button class="big" id="r">ลองใหม่</button><button class="flat" id="h">หน้าแรก</button></div>'); on('r', () => cfg.again()); on('h', home); return false; }
  await sleep(450); if (G !== g) return false; busy = false; return true;
}
const TW = { 0: ['จับคู่ไพ่', 'แตะไพ่สองใบ ถ้าเหมือนกันก็เก็บได้ ถ้าไม่เหมือนให้จำตำแหน่งไว้', ['slice', 'slice']], 8: ['น้ำพัดไพ่', 'ทุกสองสามตา ไพ่สองใบจะสลับที่กัน มองตามให้ทัน', ['?', '?']], 16: ['ไพ่ฝาแฝด', 'รูปเดียวกันแต่คนละสี หรือตัวละครหลับตา นับเป็นคนละคู่', ['duck', 'duck2']], 24: ['หาให้ครบสาม', 'ด่านในอวกาศต้องเปิดเจอไพ่เหมือนกันสามใบในตาเดียว', ['rocket', 'rocket', 'rocket']], 32: ['ไพ่ติดโซ่', 'ตัวเลขบอกว่าต้องจับคู่ใบอื่นอีกกี่ชุด โซ่ถึงจะหลุด', ['?', '?']] };
function level(i) {
  const first = IDS.find(k => CHARS[k].at === i + 1), start = () => setup({ ...LEVELS[i], w: i / 8 | 0, lv: i, friends: Core.friends(i), first, mode: 'lv', look: 1, again: () => level(i) });
  const pal = () => { if (first && !S.met[first]) { const c = CHARS[first]; dlg(`<div class="hero" style="--c:${c.c}"><img src="c/${first}_n.webp" alt=""></div><h2>${c.n}มาช่วย</h2><p>จับคู่${c.n}ได้ จะใช้ <b>${c.p}</b><br>${c.d}</p><button class="big" id="ok">เริ่มด่าน ${i + 1}</button>`); on('ok', () => { S.met[first] = 1; save(); start(); }); } else start(); };
  const t = TW[i]; if (t && !S.how[i]) { dlg(`<h2>${t[0]}</h2><div class="demo">${t[2].map(k => k === '?' ? `<i class="q" style='background-image:${backURL(S.back)}'></i>` : `<i style="background:${tint(k)}"><img src="c/${k}.webp" alt=""></i>`).join('')}</div><p>${t[1]}</p><button class="big" id="ok">เข้าใจแล้ว</button>`); on('ok', () => { S.how[i] = 1; save(); pal(); }); } else pal();
}
const RACE = r => ({ n: Math.min(10, 3 + r), tw: r > 3 ? Math.min(4, r - 3) : 0, sw: r > 5 ? 4 : 0 });
async function race(old) { const r = old ? old.round + 1 : 0, g = { ...RACE(r), mode: 'race', friends: IDS.filter(k => k !== 'fox'), w: r % 5, round: r, rem: old ? Math.min(90, old.rem + 8) : 45, sum: old ? old.sum : 0, combo: old ? old.combo : 0, look: old ? old.look : 1, again: () => race() }; await setup(g); }
function versus(ape) { mem = new Set(); setup({ n: 10, mode: 'vs', vs: 1, ape, w: Math.random() * 5 | 0, look: 0, again: () => versus(ape) }); }

// ---------- กระดาน ----------
const FEATHER = '<svg viewBox="0 0 24 40"><path fill="#8fe0ff" d="M12 1c9 11 8 21 0 31C4 22 3 12 12 1z"/><path stroke="#fff" stroke-width="1.6" fill="none" d="M12 5v34"/></svg>', CHAIN = '<svg viewBox="0 0 100 120" preserveAspectRatio="none"><g fill="none" stroke="#dfe6ea" stroke-width="7" stroke-dasharray="13 5"><path d="M4 8L96 112M96 8L4 112"/></g><g fill="none" stroke="#7d8a92" stroke-width="2.500"><path d="M4 8L96 112M96 8L4 112"/></g></svg>';
function build() {
  const b = $('#board'), url = backURL(S.back); b.className = ''; b.innerHTML = G.cards.map(c => `<button class="cd" data-id="${c.id}"><div class="in"><div class="bk" style='background-image:${url}'></div><div class="fr${c.ch ? ' ch' : ''}" style="--c:${tint(c.key)}"><img src="c/${c.key}.webp" alt=""></div></div><div class="tag l">${CHAIN}<b></b></div><div class="tag m">${FEATHER}</div></button>`).join('');
  E = [...b.children]; layout(); G.cards.forEach(c => paint(c.id));
}
function layout() {
  if (!G || $('#play').hidden) return; const b = $('#board'), W = b.clientWidth, H = b.clientHeight, n = G.cards.length, gap = n > 20 ? 6 : 9; let best = [0, 1];
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c); let w = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r * 5 / 6, 150); if (c * r !== n) w *= .93; if (w > best[0]) best = [w, c]; }
  const w = best[0], c = best[1], h = w * 1.2, r = Math.ceil(n / c), y0 = (H - r * h - (r - 1) * gap) / 2; G.cols = c;
  G.pos = G.slots.map((_, s) => { const q = s / c | 0, m = q === r - 1 ? n - c * (r - 1) : c; return [(W - m * w - (m - 1) * gap) / 2 + (s % c) * (w + gap), y0 + q * (h + gap)]; });
  E.forEach(e => { e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.setProperty('--r', w * .11 + 'px'); }); place();
}
const place = () => G.slots.forEach((id, s) => { E[id].style.transform = `translate(${G.pos[s][0]}px,${G.pos[s][1]}px)`; });
function paint(id) { const c = G.cards[id], e = E[id], s = e.classList; s.toggle('up', c.st === 'up'); s.toggle('held', c.st === 'held'); s.toggle('gone', c.st === 'gone'); s.toggle('lk', c.lock > 0); s.toggle('mk', !!c.mark && c.st === 'down'); if (c.lock) e.querySelector('.l b').textContent = c.lock; const s1 = G.slots.indexOf(id); e.setAttribute('aria-label', `ไพ่แถว ${(s1 / G.cols | 0) + 1} ใบที่ ${s1 % G.cols + 1}` + (c.lock ? ' ติดโซ่' : '')); }
function hud() {
  const g = G, m = $('#mid'), L = g.look; $('#look').hidden = g.mode === 'vs'; $('#ln').textContent = L; $('#look').disabled = !L; m.classList.toggle('low', g.mode === 'lv' && g.m - g.miss < 3);
  if (g.mode === 'lv') m.innerHTML = `<small>ด่าน ${g.lv + 1} · เก็บแล้ว ${g.got}/${g.n} ชุด</small><b>พลาดได้อีก ${Math.max(0, g.m - g.miss)}</b>`;
  if (g.mode === 'race') { m.innerHTML = `<small>รอบ ${g.round + 1} · เก็บได้ ${g.sum} ชุด</small><b id="ck"></b><div id="tb"><i></i></div>`; clock(); }
  if (g.mode === 'vs') m.innerHTML = `<div class="vs">${[0, 1].map(i => `<div class="p${i}${g.turn === i ? ' on' : ''}">${g.ape ? ['คุณ', 'ลูกลิง'][i] : 'คนที่ ' + (i + 1)}<b>${g.score[i]}</b></div>`).join('')}</div>`;
  const C = []; if (g.shield) C.push(`<span class="y">เงาคุ้มกัน ${g.shield}</span>`); if (g.ten) C.push(`<span class="z">เปิดได้เพิ่มหนึ่งใบ อีก ${g.ten} ตา</span>`); if (g.sw && !g.ten) { const k = g.sw - g.tries % g.sw; C.push(`<span>${k === 1 ? 'ตานี้ไพ่จะสลับที่' : 'สลับที่ในอีก ' + k + ' ตา'}</span>`); } if (g.g === 3 && !g.ten) C.push(`<span>หาให้ครบสามใบ</span>`); $('#chips').innerHTML = C.join('');
}
const clock = () => { const c = $('#ck'); if (!c) return; c.textContent = Math.ceil(G.rem) + ' วินาที'; $('#tb i').style.transform = `scaleX(${Math.min(1, G.rem / 60)})`; $('#mid').classList.toggle('low', G.rem < 10); };

// ---------- เล่นเหตุการณ์ตามลำดับ ----------
const SAY = { racehorse: 'เพิ่มเวลาอีก 8 วินาที', vshorse: 'ได้แต้มเพิ่มอีกหนึ่ง', vsfox: 'พลาดสองครั้งถัดไปไม่เสียตา' };
async function show(ids, ms) { ids.forEach(i => E[i].classList.add('peek')); Sound.play('flip'); await sleep(ms); }
const hide = ids => ids.forEach(i => E[i] && E[i].classList.remove('peek'));
async function tap(id) {
  const g = G; if (!g || !Core.can(g, id)) { if (g && g.cards[id]?.lock && !busy) { Sound.play('lock'); toast(`ต้องจับคู่ใบอื่นอีก ${g.cards[id].lock} ชุด`); } return; } busy = true; const ev = Core.flip(g, id); if (g.ape) Core.see(mem, g, [id], .5);
  for (const e of ev) {
    if (e.t === 'flip') { E[e.id].classList.add('up'); Sound.play('flip'); await sleep(ev.length > 1 ? 330 : 120); }
    if (e.t === 'match') {
      if (e.by === 'pair') { g.combo = (g.combo || 0) + 1; Sound.play('match', g.combo - 1); e.ids.forEach(i => { E[i].classList.add('ok'); const [x, y] = Fx.mid(E[i]); Fx.burst(x, y, 12, 190, k => ({ c: ['#ffcf3f', '#fff', '#ff6b5a'][k % 3] })); }); }
      if (g.mode === 'race') { g.sum++; g.rem = Math.min(90, g.rem + 2.5); } hud(); if (e.by === 'pair') await sleep(480); if (G !== g) return; e.ids.forEach(i => { paint(i); E[i].classList.add('done'); });
    }
    if (e.t === 'back') { await sleep(250); if (G !== g) return; e.ids.forEach(paint); }
    if (e.t === 'lock') { g.cards.forEach(c => { if (c.lock) paint(c.id); }); e.free.forEach(i => { paint(i); E[i].classList.add('pop'); }); if (e.free.length) Sound.play('lock'); }
    if (e.t === 'power') {
      const C = [...(e.peek || []), ...(e.hold != null ? [e.hold] : []), ...(e.mark || []), ...(e.eat || [])].map(i => E[i]), B = $('#board').getBoundingClientRect(), cw = E[0].offsetWidth, chh = E[0].offsetHeight; Sound.play(e.ch);
      Fx.power(e.ch, C, (e.rows || []).map(r => [B.top + G.pos[r * G.cols][1] + chh / 2]), (e.colz || []).map(c => [B.left + G.pos[c][0] + cw / 2]), SAY[g.mode + e.ch]); if (e.plus && g.mode === 'race') g.rem = Math.min(90, g.rem + 8); if (e.eat) e.eat.forEach(i => E[i].classList.add('eat'));
      await sleep(1230); if (G !== g) return; Fx.clear(); if (e.hold != null) { Sound.play('flip'); paint(e.hold); } if (e.mark) e.mark.forEach(paint); if (e.eat) e.eat.forEach(paint); hud();
      if (g.ape && e.peek) Core.see(mem, g, e.peek, .3); if (e.peek && e.peek.length) { await show(e.peek, 750 + Math.min(12, e.peek.length) * 75); if (G !== g) return; hide(e.peek); await sleep(230); }
    }
    if (e.t === 'miss') { g.combo = 0; await sleep(120); if (G !== g) return; e.ids.forEach(i => E[i].classList.add('bad')); Sound.play(e.safe ? 'safe' : 'miss'); if (e.safe) toast('เงาเก้าหางคุ้มกันไว้'); hud(); await sleep(640, true); if (G !== g) return; e.ids.forEach(i => { E[i].classList.remove('bad'); paint(i); }); await sleep(120); }
    if (e.t === 'turn') { hud(); toast(g.ape ? (e.turn ? 'ตาลูกลิง' : 'ตาคุณ') : 'ตาคนที่ ' + (e.turn + 1)); await sleep(520, true); }
    if (e.t === 'swap') { await sleep(150); if (G !== g) return; Sound.play('swap'); e.ids.forEach(i => { E[i].classList.add('sw'); }); place(); e.ids.forEach(paint); await sleep(780); if (G !== g) return; e.ids.forEach(i => E[i].classList.remove('sw')); }
    if (G !== g) return; if (e.t === 'win' || e.t === 'lose') { hud(); await sleep(260); if (G === g) finish(e.t); return; }
  }
  if (G !== g) return; hud(); busy = false; const q = queued; queued = -1; if (g.ape && g.turn === 1) return ape(); if (q >= 0) tap(q);
}
async function ape() { const g = G; busy = true; await sleep(620); while (G === g && !$('#veil').hidden) await sleep(300); if (G !== g || g.over) return; const id = Core.think(mem, g); if (id < 0) return; tap(id); }
async function look() { const g = G; if (!g || busy || g.over || !g.look) return; g.look--; busy = true; hud(); const ids = Core.downs(g).map(c => c.id); await show(ids, 1500); if (G !== g) return; hide(ids); await sleep(230); busy = false; }

// ---------- จบเกม ----------
function finish(t) {
  const g = G; if (g.mode === 'race') { if (t === 'win') { Sound.play('star', 1); toast('ครบแล้ว บวก 8 วินาที'); return setTimeout(() => { if (G === g) race(g); }, 900 / (window.__fast || 1)); } }
  if (g.mode === 'lv' && t === 'win') { const n = Core.stars(g), old = total(), i = g.lv; S.st[i] = Math.max(S.st[i] || 0, n); for (let k = 0; k < i; k++) S.st[k] ||= 1; save(); Fx.confetti(); Sound.play('win'); for (let k = 0; k < n; k++) setTimeout(() => Sound.play('star', k), 900 + k * 220);
    const nb = BACKS.find(b => b[3] > old && b[3] <= total()), miss = Math.max(0, g.miss); dlg(`<h2>${['ผ่านแล้ว', 'เก่งมาก', 'ความจำเยี่ยม'][n - 1]}</h2><div class="bs">${stars(n)}</div><p>พลาดสุทธิ ${miss} ครั้ง${n < 3 ? ` ถ้าไม่เกิน ${g.s} จะได้สามดาว` : ''}${nb ? `<br><b>ได้ลายหลังไพ่ใหม่ ${nb[0]}</b>` : ''}</p><div class="col">${i + 1 < LEVELS.length ? '<button class="big" id="n">ด่านต่อไป</button>' : '<p>ครบทุกด่านแล้ว เก่งจริง ๆ</p>'}<div class="row"><button class="flat" id="r">เล่นอีกครั้ง</button><button class="flat" id="h">หน้าแรก</button></div></div>`); $('#box').querySelectorAll('.bs .s').forEach((e, k) => { e.style.animationDelay = .15 + k * .2 + 's'; }); on('n', () => level(i + 1)); on('r', () => level(i)); on('h', home); return; }
  if (g.mode === 'lv') { Sound.play('lose'); dlg(`<h2>พลาดครบแล้ว</h2><p>เหลืออีก ${g.n - g.got} ชุดเอง ลองใหม่ได้เลย ปุ่มรูปตาช่วยแอบดูได้หนึ่งครั้ง</p><div class="col"><button class="big" id="r">ลองอีกครั้ง</button><button class="flat" id="h">หน้าแรก</button></div>`); on('r', () => level(g.lv)); on('h', home); return; }
  if (g.mode === 'race') { const best = g.sum > S.race; if (best) { S.race = g.sum; save(); Fx.confetti(); Sound.play('win'); } else Sound.play('lose'); dlg(`<h2>${best ? 'สถิติใหม่' : 'หมดเวลา'}</h2><p>เก็บได้ <b>${g.sum}</b> ชุด ถึงรอบ ${g.round + 1}${best ? '' : `<br>สถิติเดิม ${S.race} ชุด`}</p><div class="col"><button class="big" id="r">แข่งอีกครั้ง</button><button class="flat" id="h">หน้าแรก</button></div>`); on('r', () => race()); on('h', home); return; }
  const [a, b] = g.score, w = a === b ? 'เสมอกัน' : g.ape ? (a > b ? 'คุณชนะลูกลิง' : 'ลูกลิงชนะ') : `คนที่ ${a > b ? 1 : 2} ชนะ`; if (g.ape && a > b) { S.ape++; save(); } if (g.ape && a < b) Sound.play('monkey'); else { Fx.confetti(); Sound.play('win'); }
  dlg(`${g.ape ? `<div class="hero" style="--c:${CHARS.monkey.c}"><img src="c/monkey_${a > b ? 'ko' : 'n'}.webp" alt=""></div>` : ''}<h2>${w}</h2><p>${a} ต่อ ${b}</p><div class="col"><button class="big" id="r">เล่นอีกครั้ง</button><button class="flat" id="h">หน้าแรก</button></div>`); on('r', g.again); on('h', home);
}
let prev = 0; function step(dt) { const g = G; if (!g || g.mode !== 'race' || g.over || busy || !$('#veil').hidden) return; const a = Math.ceil(g.rem); g.rem -= dt; if (Math.ceil(g.rem) !== a) { clock(); if (g.rem < 6 && g.rem > 0) Sound.play('tick'); } if (g.rem <= 0) { g.over = 'time'; finish('time'); } }
(function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.1, (now - prev) / 1000 || 0); prev = now; step(dt); })(0);

// ---------- ปุ่ม ----------
$('#board').addEventListener('pointerdown', e => { const c = e.target.closest('.cd'); if (!c || !G) return; e.preventDefault(); hit(+c.dataset.id); });
$('#board').addEventListener('click', e => { if (e.detail === 0) { const c = e.target.closest('.cd'); if (c && G) hit(+c.dataset.id); } });   // กดจากแป้นพิมพ์
function hit(id) { Sound.boot(); if (G.ape && G.turn === 1) return; if (busy) { if (skip || !G.open.length || G.open.length < 2) { queued = id; if (skip) skip(); } return; } tap(id); }
$('#look').onclick = () => { Sound.boot(); look(); };
$('#pause').onclick = () => { Sound.boot(); if (!$('#veil').hidden || !G || G.over) return; const g = G; dlg(`<h2>พักก่อน</h2><div class="col"><button class="big" id="c">เล่นต่อ</button><button class="flat" id="r">เริ่มใหม่</button><button class="flat" id="s">เสียง: ${S.snd ? 'เปิด' : 'ปิด'}</button><button class="flat" id="h">หน้าแรก</button></div>`); on('c', shut); on('r', () => g.again()); on('h', home); on('s', () => { setSnd(!S.snd); $('#s').textContent = 'เสียง: ' + (S.snd ? 'เปิด' : 'ปิด'); }); };
function setSnd(v) { S.snd = v; save(); Sound.set(v); $('#snd').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/>${v ? '<path d="M15.500 8a5 5 0 0 1 0 8M18 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>'}</svg>`; $('#snd').setAttribute('aria-pressed', v); }
$('#snd').onclick = () => { Sound.boot(); setSnd(!S.snd); }; on('go', () => level(nextLv())); on('race', () => race()); on('duo', () => versus(0)); on('ape', () => versus(1));
$('#map').onclick = e => { const b = e.target.closest('.lv'); if (b && !b.disabled) { Sound.boot(); Sound.play('tap'); level(+b.dataset.i); } };
$('#backs').onclick = e => { const b = e.target.closest('.bkb'); if (b && !b.disabled) { S.back = +b.dataset.i; save(); Sound.boot(); Sound.play('flip'); home(); } };
addEventListener('resize', layout); document.addEventListener('gesturestart', e => e.preventDefault());
setSnd(S.snd); home(); window.khu = { get G() { return G; }, get busy() { return busy; }, S, step, level, race, versus, hit, home, E: () => E };
if (document.body.dataset.pwa && 'serviceWorker' in navigator) { const say = t => { $('#air').textContent = t; $('#air').hidden = false; }; navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => say('เก็บเกมไว้ในเครื่องแล้ว เล่นโหมดเครื่องบินได้')).catch(() => {}); }
}
