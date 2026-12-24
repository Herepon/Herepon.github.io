// วาดตัวละครทั้ง 10 ด้วยเวกเตอร์ ขยับได้ทุกข้อต่อ (อ้างอิงจากภาพแบบตัวละครของเจ้าของเกม)
const Art = (() => {
const INK = '#1d1930', TAU = Math.PI * 2;
let c, tint = null;                       // tint = สีทับทั้งตัว ใช้ตอนโดนตีและเงาตามตัว
const col = v => tint || v;
const cache = new Map();
const P2 = d => { let p = cache.get(d); if (!p) cache.set(d, p = new Path2D(d)); return p; };
function path(d, fill, lw = 5, stroke = INK) {
  const p = P2(d);
  if (fill) { c.fillStyle = col(fill); c.fill(p); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = col(stroke); c.stroke(p); }
}
const line = (d, w = 5, s = INK) => path(d, null, w, s);
function ell(x, y, rx, ry, fill, lw = 5, shade = 0, stroke = INK) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col(fill); c.fill();
  if (shade && !tint) { const a = Math.acos(.3); c.beginPath(); c.ellipse(x, y, rx, ry, 0, -a, a); c.fillStyle = `rgba(20,10,50,${shade})`; c.fill(); }
  if (lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.lineWidth = lw; c.strokeStyle = col(stroke); c.stroke(); }
}
function box(x, y, w, h, r, fill, lw = 5) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col(fill); c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = col(INK); c.stroke(); }
}
// ตา: ex = n ปกติ, atk ดุ, hurt เจ็บ, ko หมดสติ, win ดีใจ
function eyes(x1, x2, y, ex, o = {}) {
  const r = o.r || 8;
  for (const [x, s] of [[x1, 1], [x2, -1]]) {
    if (ex === 'ko') { line(`M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18`, 6); continue; }
    if (ex === 'hurt') { line(`M${x - 9 * s} ${y - 8}l${17 * s} 8l${-17 * s} 8`, 6); continue; }
    if (ex === 'win') { line(`M${x - 11} ${y + 4}q11 -17 22 0`, 6); continue; }
    if (o.white) { ell(x, y, r * 1.75, r * 1.85, '#fff', 4); ell(x + 3, y + 1, r * .85, r * 1.05, o.iris || INK, 0); if (o.iris) ell(x + 3, y + 1, r * .4, r * .6, INK, 0); }
    else ell(x, y, r, r * 1.3, INK, 0);
    ell(x + 4, y - 4, r * .34, r * .42, '#fff', 0);
    if (o.lid && ex === 'n') { c.beginPath(); c.rect(x - 12, y - 13, 24, 9); c.fillStyle = col(o.lid); c.fill(); line(`M${x - 11} ${y - 4}h22`, 4); }
    const by = y - (o.white ? 21 : 19), a = ex === 'atk' ? 9 : (o.brow ?? 3);
    line(`M${x - 14 * s} ${by - a}L${x + 13 * s} ${by + a}`, 6, o.browC || INK);
  }
}
const mouth = (x, y, ex, w = 14) => ex === 'atk' ? path(`M${x - w} ${y - 4}q${w} -5 ${w * 2} 0q-2 17 ${-w} 17t${-w} -17z`, '#7a1f38', 4)
  : ex === 'hurt' || ex === 'ko' ? ell(x, y + 3, w * .6, w * .7, '#7a1f38', 4) : ex === 'win' ? path(`M${x - w} ${y - 3}h${w * 2}q-3 17 ${-w} 17t${-w} -17z`, '#fff', 4) : null;

// ---------- หัว (หน่วยเท่าภาพต้นแบบขยาย 3 เท่า ศูนย์กลางที่กลางหน้า หันขวา) ----------
const HEAD = {
  singh(ex, t) {
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .1, w = Math.sin(t * .09 + i * 1.7) * 3, r = 108 + (i % 2) * 8 + w; c.save(); c.rotate(a); path(`M74 -13L${r | 0} 0L74 13z`, '#c9bfee', 4); c.restore(); }
    ell(0, 0, 83, 83, '#b9b0e4', 5, .13); ell(-48, -68, 14, 13, '#ffb7c9'); ell(54, -66, 14, 13, '#ffb7c9');
    ell(6, 2, 65, 66, '#eeebfb', 5, .13);
    eyes(-18, 38, -8, ex, { brow: -5, lid: '#eeebfb' });
    if (ex === 'n') line('M-28 12q10 6 20 0M30 12q10 6 20 0', 3, '#b9b0e4');
    ell(12, 38, 32, 26, '#fff', 4); path('M3 24h20l-10 11z', INK, 2); if (!mouth(14, 44, ex, 12)) line('M14 35v7M3 51q11 -13 22 0', 4);
  },
  yak(ex) {
    path('M-66 -46l-26 -4l6 24l22 12zM66 -46l26 -4l-6 24l-22 12z', '#4fae52', 5);
    path('M-70 -30Q-70 -66 0 -66T70 -30Q74 30 34 62Q0 84 -34 62Q-74 30 -70 -30z', '#6cc566', 5); shadeP('M24 -64Q70 -58 70 -30Q74 30 34 62L24 70z');
    path('M-70 -48Q0 -88 70 -48L60 -72Q0 -106 -60 -72z', '#f0c23e'); path('M-42 -82L-32 -108H32L42 -82Q0 -94 -42 -82z', '#f0c23e'); path('M-26 -112L-16 -138H16L26 -112z', '#f0c23e'); path('M-14 -142L0 -192L14 -142z', '#f0c23e');
    line('M-18 -98h36M-14 -126h28M-24 -72q24 -7 48 0', 6, '#8ff0b0'); ell(0, -206, 7, 7, '#8ff0d8', 0);
    eyes(-22, 38, -10, ex, { brow: 7 }); line('M-46 20h18M48 20h18', 5, '#ff8f8f'); ell(10, 24, 12, 9, '#58b053', 4);
    if (!mouth(10, 48, ex, 22)) line('M-16 50Q10 60 38 50', 5); path('M-10 50l5 16l6 -14zM22 52l6 14l5 -16z', '#fff', 3);
  },
  fox(ex) {
    path('M-62 -34L-64 -112L-14 -66z', '#f08a35'); path('M62 -34L64 -112L14 -66z', '#f08a35'); path('M-52 -54L-55 -92L-28 -66zM52 -54L55 -92L28 -66z', '#ffd9bd', 0);
    path('M-68 -20Q-68 -68 0 -68T68 -20Q70 20 8 74Q-68 20 -68 -20z', '#f08a35'); shadeP('M22 -66Q68 -62 68 -20Q70 20 22 62z');
    path('M-66 2Q-30 6 -4 50L6 72Q-58 48 -66 2z', '#fff', 4); path('M67 2Q40 6 20 50L8 72Q64 48 67 2z', '#fff', 4);
    ell(-38, 34, 7, 6, '#ff9cc4', 0); eyes(-20, 40, -8, ex, { brow: 1, lid: '#f08a35' }); ell(11, 50, 12, 10, INK, 0); if (ex !== 'n') mouth(9, 66, ex, 9);
  },
  garuda(ex, t) {
    const w = Math.sin(t * .15) * 6; path(`M-60 -30q-32 ${-10 + w} -44 ${12 + w}M-60 -24q-26 ${6 - w} -34 ${28 - w}`, null, 15); path(`M-60 -30q-32 ${-10 + w} -44 ${12 + w}M-60 -24q-26 ${6 - w} -34 ${28 - w}`, null, 8, '#3a72e0');
    line('M-4 -72l-9 -18M2 -72l6 -20', 5); ell(0, 0, 70, 73, '#ffd34a', 5, .15); path('M-69 -36Q0 -48 69 -36V-16Q0 -26 -69 -16z', '#3a72e0');
    eyes(-18, 42, 2, ex, { brow: 7 }); ell(14, 32, 36, 29, '#fff0c2', 4); path('M-4 20h38l-19 26z', '#f28a34', 4); if (ex !== 'n') mouth(14, 50, ex, 8);
  },
  monkey(ex) {
    ell(-72, 4, 21, 24, '#8a5230'); ell(-72, 4, 11, 13, '#f0c090', 0); ell(74, 4, 17, 24, '#8a5230'); ell(76, 4, 8, 13, '#f0c090', 0);
    ell(0, 0, 70, 76, '#8a5230', 5, .13); path('M-46 -20Q-44 -48 -16 -44Q10 -36 28 -44Q58 -46 58 -16Q60 66 8 66Q-48 62 -46 -20z', '#f7cfa1', 4); shadeP('M26 -43Q58 -46 58 -16Q60 60 26 64z');
    path('M-50 -60Q4 -74 56 -58L54 -34Q6 -48 -46 -36z', '#2b2c4a', 4); ell(-18, -51, 9.5, 9.5, '#59e6f5', 0); ell(30, -50, 9.5, 9.5, '#59e6f5', 0);
    eyes(-16, 38, 2, ex, { brow: -2 }); line('M4 24v7M16 24v7', 4); if (!mouth(11, 46, ex, 16)) path('M-6 42h34q-4 18 -17 18t-17 -18z', '#fff', 4);
  },
  kinnari(ex, t) {
    path('M-62 60V-20Q-62 -70 0 -70T62 -20V60Q40 72 30 40H-30Q-40 72 -62 60z', '#25203a'); path('M-48 -22Q-48 -48 4 -48T56 -22Q58 58 4 60T-48 -22z', '#f9d6b3', 4); shadeP('M24 -47Q56 -44 56 -22Q58 48 24 58z');
    path('M-34 -52L-28 -72H30L36 -52z', '#f0c23e', 4); path('M-24 -76L0 -148L26 -76z', '#f0c23e', 4); line('M-14 -92h20M-9 -110h14', 3, '#b58420'); ell(2, -62, 6, 6, '#8fe9f5', 0);
    eyes(-14, 34, 4, ex, { brow: -3 }); ell(-30, 26, 8, 7, '#ffb0a8', 0); ell(48, 26, 6, 7, '#ffa098', 0); if (!mouth(12, 38, ex, 11)) line('M2 36q10 11 20 0', 5);
  },
  chalawan(ex, t) {
    const o = ex === 'atk' ? 26 : ex === 'hurt' || ex === 'ko' ? 12 : 0;
    path('M-88 10Q-88 -48 -34 -48L-20 -30V56Q-88 56 -88 10z', '#5cb551'); path(`M-44 36L80 ${22 + o}Q92 ${54 + o} 60 ${56 + o}H-24Q-60 56 -44 36z`, '#86d67a');
    path('M-42 -10Q-42 -24 10 -30Q84 -40 88 -8Q92 22 72 30H-42z', '#6cc95f'); shadeP('M38 -33Q84 -38 88 -8Q92 22 72 30H38z');
    path('M-30 30l8 13l9 -13l9 13l9 -13l9 13l9 -13l9 13l9 -13l9 13l9 -13z', '#fff', 3); if (o) path(`M-10 ${40 + o}l8 -13l9 13l9 -13l9 13l9 -13l9 13z`, '#fff', 3);
    line('M-10 -14l8 -7l8 7l8 -7l8 7l8 -7l8 7', 3, '#4a9a44'); ell(70, -26, 10, 7, '#6cc95f', 4); ell(72, -26, 3, 3, INK, 0);
    for (const x of [-58, -16]) { ell(x, -58, 24, 24, '#6cc95f'); if (ex === 'ko' || ex === 'hurt') line(`M${x - 10} -66l20 16M${x + 10} -66l-20 16`, 6); else { ell(x, -56, 15, 14, '#fff', 4); ell(x + 5, -54, 6, 8, INK, 0); path(`M${x - 17} -60Q${x} -80 ${x + 17} -60z`, '#5cb551', 4); } }
  },
  horse(ex, t) {
    const w = Math.sin(t * .1) * 4; for (let i = 0; i < 5; i++) path(`M-46 ${-74 + i * 27}q${-38 - w} ${-6} ${-40 - w} 26q22 6 44 2z`, '#2fd8cb', 4);
    path('M-38 -72l-8 -28l-16 -14l20 6l2 -22l8 28l8 28zM28 -72l8 -28l-4 -30l14 20l18 -8l-14 18l-8 32z', '#f3c13d', 4);
    path('M-52 -30Q-52 -80 2 -80T56 -30L46 50Q40 84 6 84T-38 50z', '#2b2d42'); shadeP('M24 -77Q56 -70 56 -30L46 50Q42 76 24 80z');
    ell(8, 48, 41, 32, '#555a75', 4); ell(-6, 42, 5, 7, INK, 0); ell(24, 42, 5, 7, INK, 0); if (!mouth(9, 60, ex, 15)) line('M-10 62q19 9 38 0', 4);
    line(`M-28 52Q-60 40 -80 ${66 + w}M46 52Q74 40 88 ${66 + w}`, 6, '#2fd8cb'); eyes(-20, 38, -16, ex, { white: 1, brow: 6, browC: '#2fd8cb', r: 7 });
  },
  kraithong(ex, t) {
    const w = Math.sin(t * .13) * 7; for (const [lw, s] of [[15, INK], [8, '#ee4a3a']]) line(`M-60 -44q-30 -4 -54 ${-20 + w}M-60 -38q-30 8 -56 ${2 - w}`, lw, s);
    ell(-62, 0, 14, 17, '#dba06d', 4); ell(64, 0, 11, 16, '#dba06d', 4); path('M-60 -40Q-60 60 4 66Q66 60 62 -40z', '#edb683'); shadeP('M26 -40H62Q66 48 26 62z');
    path('M-62 -40Q-60 -90 0 -90T64 -40Q30 -52 14 -46L4 -56L-6 -46Q-34 -52 -62 -40z', '#221d2e'); path('M-64 -50Q0 -58 66 -50V-30Q0 -38 -64 -30z', '#ee4a3a', 4); for (let i = -2; i < 3; i++) ell(i * 23 + 4, -43 + Math.abs(i), 3.5, 3.5, '#ffd95a', 0);
    eyes(-16, 38, -2, ex, { brow: 2 }); if (!mouth(12, 38, ex, 13)) line('M0 34q12 12 24 0', 5);
  },
  thotsakan(ex, t) {
    path('M-70 -30l-34 -22l8 32l28 18zM70 -30l34 -22l-8 32l-28 18z', '#62c892');
    const mini = (x, y, r) => { ell(x, y, r, r, '#74d6a4', 4); ell(x - r * .35, y - 2, 2.6, 2.6, INK, 0); ell(x + r * .4, y - 2, 2.6, 2.6, INK, 0); line(`M${x - r * .4} ${y + r * .3}q${r * .4} ${r * .4} ${r * .8} 0`, 3); };
    path('M-14 -222L0 -252L14 -222z', '#f0c23e', 4); mini(0, -204, 17); path('M-34 -164L-22 -186H22L34 -164z', '#f0c23e', 4); mini(-34, -142, 19); mini(34, -142, 19); mini(0, -148, 20);
    path('M-66 -78L-54 -120H54L66 -78Q0 -92 -66 -78z', '#f0c23e'); for (let i = -2; i < 3; i++) ell(i * 22, -100, 6, 6, '#ff8fc8', 0);
    path('M-76 -24Q-76 -76 0 -76T76 -24Q80 38 34 66Q0 86 -34 66Q-80 38 -76 -24z', '#74d6a4'); shadeP('M26 -74Q76 -66 76 -24Q80 38 34 66L26 70z');
    eyes(-20, 42, -14, ex, { white: 1, brow: 8, iris: '#e0383e', r: 9 }); if (ex === 'n' || ex === 'win' || ex === 'atk') { path('M-26 34Q12 48 52 28Q42 60 12 60T-26 34z', '#fff', 5); path('M-10 42l5 14l7 -11zM24 43l8 13l5 -17z', '#fff', 3); } else mouth(10, 46, ex, 18);
  },
};
function shadeP(d) { if (tint) return; c.fillStyle = 'rgba(20,10,50,.14)'; c.fill(P2(d)); }

// ---------- ชุดของแต่ละตัว ----------
const LOOK = {
  singh: { s: 1, hy: 70, hand: '#f6f3ff', jk: '#e8edf8', yoke: '#3f72cf', arm: '#e8edf8', cuff: '#3f72cf', leg: '#d9e0f0', pad: '#4a86ec', shoe: '#fff', stripe: '#4a86ec', sole: '#27345e', belt: '#2b2f4d', buckle: '#5cc8ff', collar: '#b9b0e4', glow: '#8fb6ff' },
  yak: { s: 1.12, hy: 68, hand: '#6cc566', jk: '#f0c23e', yoke: '#e04a3c', arm: '#f0c23e', cuff: '#c93630', leg: '#e6b430', pad: '#e04a3c', shoe: '#fff', stripe: '#e04a3c', sole: '#a63a26', belt: '#8a4322', buckle: '#8ff0b0', collar: '#c93630', glow: '#ffd23f' },
  fox: { s: 1, hy: 72, hand: '#fff3e8', jk: '#4b3078', yoke: '#ff62ac', arm: '#4b3078', cuff: '#ff62ac', leg: '#41296b', pad: '#ff62ac', shoe: '#fff', stripe: '#ff62ac', sole: '#ff62ac', belt: '#2d1c4d', buckle: '#ff8cc6', collar: '#fff', glow: '#ff6fd0' },
  garuda: { s: .97, hy: 70, hand: '#ffd34a', jk: '#ee4434', yoke: '#fff', arm: '#ee4434', cuff: '#b92a24', leg: '#e03c2e', pad: '#fff', shoe: '#fff', stripe: '#e6dccf', sole: '#a12420', belt: '#8c1f1d', buckle: '#fff0a8', collar: '#fff', glow: '#ff9a3c' },
  monkey: { s: .92, hy: 72, hand: '#f7cfa1', jk: '#2b8a78', yoke: '#ffb03a', arm: '#2b8a78', cuff: '#ffb03a', leg: '#24786a', pad: '#ffb03a', shoe: '#fff', stripe: '#ffb03a', sole: '#36603a', belt: '#ffd23f', buckle: '#2b2c4a', collar: '#e79226', glow: '#ffc247' },
  kinnari: { s: .98, hy: 64, hand: '#f9d6b3', jk: '#3d78e0', yoke: '#f0c23e', arm: '#3d78e0', cuff: '#f0c23e', leg: '#ffa22e', pad: null, shoe: null, stripe: '', sole: '', belt: '#2a56b0', buckle: '#8fe9f5', collar: '#e0a92c', glow: '#7fd8ff' },
  chalawan: { s: 1.02, hy: 60, hand: '#6cc95f', jk: '#efe6d2', yoke: '#1f8f7f', arm: '#efe6d2', cuff: '#1f8f7f', leg: '#e4d9c0', pad: '#1f8f7f', shoe: '#fff', stripe: '#1f8f7f', sole: '#6f6a58', belt: '#8a6a42', buckle: '#4fe0a0', collar: '#1c7a6d', glow: '#5fe39a' },
  horse: { s: 1.04, hy: 84, hand: '#3c4058', jk: '#30344c', yoke: '#2fd8cb', arm: '#30344c', cuff: '#2fd8cb', leg: '#2a2d43', pad: '#2fd8cb', shoe: '#2fd8cb', stripe: '#16897f', sole: '#17555a', belt: '#1f2136', buckle: '#2fd8cb', collar: '#2fd8cb', glow: '#39f0e0' },
  kraithong: { s: .98, hy: 64, hand: '#edb683', jk: '#2f66cc', yoke: '#ee4a3a', arm: '#2f66cc', cuff: '#ee4a3a', leg: '#2858b5', pad: '#ee4a3a', shoe: '#fff', stripe: '#ee4a3a', sole: '#31408c', belt: '#1c3d82', buckle: '#ff8a4a', collar: '#c93630', glow: '#ff6a4a' },
  thotsakan: { s: 1.14, hy: 72, hand: '#74d6a4', jk: '#65309c', yoke: '#f0c23e', arm: '#65309c', cuff: '#f0c23e', leg: '#582888', pad: '#f0c23e', shoe: '#fff', stripe: '#f0c23e', sole: '#3a1d5c', belt: '#33175a', buckle: '#ffb3dd', collar: '#e0a92c', glow: '#c46bff' },
};

// ---------- ท่าทาง ----------
// [สะโพกx, สะโพกy, เอน, เงยหัว, มือหน้าx,y, มือหลังx,y, เท้าหน้าx,y, เท้าหลังx,y, หมุนทั้งตัว, ลดระดับ]
const POSE = {
  idle: [0, -52, .1, 0, 40, -6, 26, 4, 24, 0, -24, 0, 0, 0],
  crouch: [-4, -32, .22, 0, 38, -2, 26, 6, 26, 0, -26, 0, 0, 0],
  guard: [-6, -48, -.04, -.06, 34, -24, 28, -12, 22, 0, -28, 0, 0, 0],
  cguard: [-6, -30, .06, 0, 34, -22, 28, -10, 24, 0, -28, 0, 0, 0],
  jump: [0, -56, .12, 0, 34, -8, -22, 8, 20, -26, -14, -14, 0, 0],
  jab0: [-4, -50, .02, 0, 18, 4, 24, 0, 24, 0, -24, 0, 0, 0], jab1: [10, -50, .26, .04, 76, -8, 14, 4, 34, 0, -26, 0, 0, 0],
  cross0: [-4, -50, 0, 0, 30, -4, 2, 6, 24, 0, -24, 0, 0, 0], cross1: [15, -49, .36, .02, 18, 2, 80, -8, 36, 0, -28, -5, 0, 0],
  upper0: [0, -34, .38, .1, 6, 30, 24, 2, 26, 0, -24, 0, 0, 0], upper1: [12, -62, -.12, -.22, 42, -62, -10, 18, 28, 0, -12, -8, 0, 0],
  hook0: [-10, -48, -.18, 0, 30, -4, -36, -18, 24, 0, -26, 0, 0, 0], hook1: [20, -44, .56, .02, 4, 14, 74, 6, 42, 0, -28, -4, 0, 0],
  kick0: [-4, -52, -.08, 0, 30, -8, 20, 4, 24, -34, -20, 0, 0, 0], kick1: [4, -53, -.32, .08, 22, -4, -24, 8, 92, -72, -12, 0, 0, 0],
  round0: [-4, -50, .1, 0, 30, -10, -28, 0, 24, 0, -30, -14, 0, 0], round1: [6, -55, -.56, .2, 14, 6, -36, 4, 90, -106, -10, 0, 0, 0],
  sweep0: [-6, -30, .2, 0, 30, 0, -20, 10, 16, -8, -24, 0, 0, 0], sweep1: [-10, -26, -.22, .12, 18, 8, -34, 22, 92, -5, -14, 0, 0, 0],
  airp: [4, -56, .5, .1, 26, 0, 66, 26, 10, -26, -24, -20, 0, 0], airk: [2, -58, -.12, .05, 22, -4, -28, 6, 74, -16, -2, -34, .12, 0],
  throw0: [12, -48, .3, 0, 64, -2, 58, 8, 34, 0, -24, 0, 0, 0], throw1: [-6, -50, -.44, -.1, -30, -62, -36, -48, 26, 0, -26, 0, 0, 0],
  hit: [-8, -48, -.34, -.28, 22, 14, -14, 12, 24, 0, -28, 0, 0, 0], gut: [-10, -44, .5, .22, 18, 24, 12, 26, 18, 0, -28, 0, 0, 0],
  fly: [0, -52, -.2, -.3, 26, -34, -20, -30, 26, -18, 4, -8, -1.15, 24], down: [0, -52, 0, -.05, 24, 34, -22, 30, 14, 0, -12, -6, -1.52, 32],
  getup: [0, -28, .5, .1, 26, 22, -8, 26, 22, 0, -26, 0, 0, 0],
  win: [0, -54, -.06, -.1, 38, -56, -36, -56, 20, 0, -20, 0, 0, 0], win2: [0, -50, .02, .05, 46, -30, -18, 10, 22, 0, -22, 0, 0, 0],
  cast0: [-8, -44, -.2, -.1, -16, 8, -30, 6, 24, 0, -28, 0, 0, 0], cast1: [12, -48, .34, -.06, 66, -4, 62, 10, 36, 0, -26, 0, 0, 0],
  stomp0: [0, -56, -.1, 0, 30, -40, -30, -36, 26, -46, -16, 0, 0, 0], stomp1: [4, -36, .3, .1, 34, 26, -34, 24, 30, 0, -28, 0, 0, 0],
  dash: [14, -42, .72, -.3, 34, 14, -34, 18, 34, -6, -44, -14, 0, 0], ball: [0, -44, 1, .5, 20, 24, 14, 28, 18, -22, 4, -18, 0, 0],
  dive: [0, -56, .3, -.1, -30, -24, -36, -10, 62, -6, 30, -22, .3, 0], spin: [0, -50, .1, 0, 60, 0, -60, 0, 24, 0, -20, 0, 0, 0],
  slam0: [-4, -56, -.3, -.2, 0, -66, -8, -64, 28, 0, -24, 0, 0, 0], slam1: [16, -38, .7, .1, 64, 34, 58, 40, 40, 0, -28, 0, 0, 0],
  charge: [0, -48, .02, -.05, -20, 30, -30, 26, 26, 0, -28, 0, 0, 0],
};
const lerp = (a, b, k) => a + (b - a) * k;
function ik(ax, ay, bx, by, l1, l2, dir) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01;
  if (d > l1 + l2) return [ax + dx * l1 / (l1 + l2), ay + dy * l1 / (l1 + l2)];
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), b = Math.atan2(dy, dx) + a * dir;
  return [ax + Math.cos(b) * l1, ay + Math.sin(b) * l1];
}
const M = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
function tube(pts, w, color) { M(...pts); c.lineWidth = w + 6; c.strokeStyle = col(INK); c.stroke(); c.lineWidth = w; c.strokeStyle = col(color); c.stroke(); }

function arm(L, sx, sy, hx, hy, big, back) {
  const [ex, ey] = ik(sx, sy, hx, hy, 27, 27, 1), a = Math.atan2(hy - ey, hx - ex);
  tube([sx, sy, ex, ey, hx, hy], 15, L.arm); if (back && !tint) { c.lineWidth = 15; c.strokeStyle = 'rgba(20,10,50,.2)'; c.stroke(); }
  c.save(); c.translate(hx, hy); c.rotate(a); c.scale(big, big);
  box(-14, -9.5, 8, 19, 2, L.cuff, 3); ell(1, 0, 12, 11.5, L.hand, 3.2, 0); if (back && !tint) ell(1, 0, 10.4, 10, 'rgba(20,10,50,.14)', 0);
  line('M7 -5q4 1 4 4M8 2q3 1 2 4M-4 -8q5 3 9 0', 2); c.restore();
}
function leg(L, hx, hy, fx, fy, big, back) {
  const ay = fy - 10, [kx, ky] = ik(hx, hy, fx, ay, 25, 23, -1), sh = Math.atan2(ay - ky, fx - kx), air = Math.min(1, Math.max(0, -fy / 26));
  const shade = w => { if (back && !tint) { c.lineWidth = w; c.strokeStyle = 'rgba(20,10,50,.2)'; c.stroke(); } };
  const bird = !L.shoe;
  tube([hx, hy, kx, ky, fx, ay], bird ? 6 : 17, L.leg); shade(bird ? 6 : 17);
  if (L.pad) { c.save(); c.translate(kx, ky); c.rotate(sh - Math.PI / 2 + .3); box(-6, -8, 16, 15, 4, L.pad, 3); ell(3, 0, 2, 2, INK, 0); c.restore(); }
  c.save(); c.translate(fx, ay); c.rotate(air * (sh - Math.PI / 2)); c.scale(big, big);
  if (bird) { c.lineCap = 'round'; for (const [w, s] of [[11, INK], [5.5, L.leg]]) line('M0 -2L0 5L18 8M0 5L10 9M0 5L-9 9', w, s); }
  else { path('M-11 -11H9Q12 -3 22 -1Q27 1 27 8H-12z', L.shoe, 3.2); path('M-11 -4H11L15 0H-11z', L.stripe, 0); box(-13, 6, 41, 6, 2.5, L.sole, 3); if (back) shadeP('M-11 -11H9Q12 -3 22 -1Q27 1 27 8H-12z'); }
  c.restore();
}
function torso(id, L, t) {
  if (id === 'kinnari') path(`M-25 -8L-36 26Q-20 32 -8 28T18 28T38 25L27 -8z`, '#f4f8ff', 3.5), line('M-34 20q9 6 18 1t18 1t18 0t17 -1', 3, '#4a86ec');
  path('M-25 2L-23 -38Q-22 -51 -10 -52H12Q23 -51 24 -38L27 2Q0 11 -25 2z', L.jk, 3.5); shadeP('M8 -52H12Q23 -51 24 -38L27 2Q18 6 8 6z');
  path('M-23 -36Q-22 -51 -10 -52H12Q23 -51 24 -37L20 -30L8 -34H-10L-19 -30z', L.yoke, 3);
  if (id === 'horse') for (let i = 0; i < 3; i++) { box(-10, -28 + i * 7, 27, 5, 2, '#555a75', 2.5); ell(4, -25.5 + i * 7, 2, 1.6, '#5ff5ea', 0); }
  else if (id !== 'kraithong' && id !== 'yak') box(-6, -26, 17, 10, 2.5, '#23253f', 2.5), ell(-1, -21, 2.2, 2.2, L.buckle, 0), line('M4 -22.500h4M4 -19.500h4', 1.8, L.buckle);
  if (id === 'singh') path('M4 -49l7 0l2 8l-1 16l-5 5l-4 -5l0 -16z', '#2f5fc0', 2.5);
  if (id === 'kraithong' || id === 'yak') { path('M-20 -47L-10 -51L26 -7L15 -5z', '#e23b30', 3); line('M-12 -46L19 -8', 2.5, '#ffd95a'); }
  if (id === 'yak') path('M-23 -46l-9 -14l-3 12l-9 -2l8 14z', '#f0c23e', 3), path('M22 -46l6 -13l4 10l8 0l-7 13z', '#f0c23e', 3);
  if (id === 'garuda') line('M-4 -51L6 -34L16 -51', 4, '#3a72e0'), ell(6, -30, 6.5, 6.5, '#ffd23f', 2.5);
  if (id === 'kinnari') { path('M-22 -50Q0 -44 23 -50L19 -34Q0 -26 -18 -34z', '#f0c23e', 3); for (const x of [-9, 1, 11]) ell(x, -40, 3, 3.6, '#e0383e', 1.5); }
  if (id === 'thotsakan') { path('M-15 -51L3 -32L20 -51z', '#f0c23e', 3); ell(4, -27, 7.5, 7.5, '#ffd23f', 3); line('M4 -31v8', 2.2, '#8f5a08'); for (const s of [-1, 1]) { ell(s * 22, -48, 11, 6, '#f0c23e', 3); line(`M${s * 22 - 7} -42v6M${s * 22 - 2} -41v7M${s * 22 + 3} -41v7M${s * 22 + 8} -42v6`, 2.5, '#f0c23e'); } }
  if (id === 'fox') for (let i = 0; i < 6; i++) ell(-12 + i * 6, -50 + Math.sin(i / 5 * 3.1) * 4, 4.4, 4.4, '#fff', 2);
  path('M-26 -7Q0 1 28 -7L28 2Q0 11 -26 2z', L.belt, 3); box(1, -5, 13, 9, 2.5, L.buckle, 2.5);
  box(-12, -59, 26, 9, 4, L.collar, 3);
}
function backFx(id, t, vis) {
  const s = Math.sin(t * .08), f = Math.sin(t * .3);
  c.lineCap = 'round';
  if (id === 'singh') { const d = `M-20 -4Q-54 4 -52 ${-34 + s * 7}`; line(d, 11); line(d, 5.5, '#e4e0f7'); ell(-52, -42 + s * 7, 8, 10, '#b9b0e4', 3); }
  if (id === 'monkey') { const d = `M-20 -2C-56 8 -64 ${-40 + s * 4} -42 ${-46 + s * 5}`; line(d, 12); line(d, 6.5, '#8a5230'); }
  if (id === 'chalawan') path(`M-18 -12Q-44 10 -66 ${-10 + s * 6}Q-52 22 -14 10z`, '#5cb551', 3.5);
  if (id === 'fox') for (let i = 0; i < 9; i++) { c.save(); c.translate(-14, -8); c.rotate(-2.75 + i * .2 + Math.sin(t * .07 + i * .7) * .07 - vis * (4 - i) * .05); const l = 74 + vis * 22; path(`M0 0Q${l * .5 | 0} -13 ${l | 0} 0Q${l * .5 | 0} 13 0 0z`, ['#ff7a3c', '#ff62ac', '#a35cff'][i % 3], 3); path('M26 0Q46 -6 66 0Q46 6 26 0z', '#ffe9f6', 0); c.restore(); }
  if (id === 'garuda') { c.save(); c.translate(-14, -40); c.rotate(f * .1 * (1 + vis * 4) + vis * .4); for (const [d, k] of [['M0 6Q-30 -34 -66 -28Q-60 -14 -46 -10Q-60 -6 -56 4Q-46 8 -40 8Q-46 16 -38 20Q-16 22 0 14z', '#f28a34']]) path(d, k, 3.5); line('M-10 4L-48 -18M-12 9L-42 0', 2.5, '#b75a18'); c.restore(); path('M-44 -14q-9 14 0 24q8 -10 0 -24z', '#67e4f5', 0); }
  if (id === 'kinnari') { c.save(); c.globalAlpha *= .9; c.translate(-12, -38); c.rotate(f * .13 * (1 + vis * 3)); path('M0 4Q-20 -44 -62 -38Q-78 -10 -52 2Q-62 22 -44 30Q-18 34 0 10z', '#6fc7ee', 3.5); line('M-6 2L-54 -26M-8 6L-46 14', 2.5, '#d8f6ff'); c.restore(); }
  if (id === 'thotsakan') path(`M-20 -50Q${-52 + s * 4} 0 ${-50 + s * 8} 46Q-20 54 20 46L16 -50z`, '#c9322c', 3.5);
}
function weapon(id, W, hx, hy, a) {
  c.save(); c.translate(hx, hy); c.rotate(a);
  if (W === 'spear') { box(-46, -3, 108, 6, 3, '#9b5a2c', 3); path('M60 -9L92 0L60 9L66 0z', '#e8f1fa', 3); path('M58 -6l-10 -7M58 6l-10 7', null, 5, '#ee4a3a'); }
  if (W === 'club') { path('M-14 -5H34L92 -17Q104 0 92 17L34 5H-14z', '#7c4a2a', 3.5); for (const [x, w] of [[48, 9], [64, 12], [80, 15]]) line(`M${x} ${-w}V${w}`, 6, '#f0c23e'); path('M92 -16l14 -8l-4 14l12 10l-12 10l4 14l-14 -8z', '#f0c23e', 3); }
  c.restore();
}

class View {                               // สภาพการวาดของนักสู้ 1 ตัว
  constructor(id) { this.id = id; this.p = POSE.idle.slice(); this.t = Math.random() * 100 | 0; this.size = 1; this.vis = 0; this.trail = []; this.tip = null; }
  tick(f) {
    this.t++;
    const [name, k, o = {}] = poseOf(f), T = (POSE[name] || POSE.idle).slice(), b = Math.sin(this.t * .1);
    if (name === 'idle' || name === 'guard' || name === 'crouch') { T[1] += b * 1.6; T[5] += b * 2; T[7] -= b * 2; }
    if (name === 'charge') { T[4] += Math.sin(this.t * 1.7) * 2; T[0] += Math.sin(this.t * 2.1) * 1.5; }
    if (o.walk != null) { const w = o.walk; T[8] = 8 + Math.cos(w) * 27; T[9] = Math.min(0, -Math.sin(w) * 13 * o.dir); T[10] = -4 - Math.cos(w) * 27; T[11] = Math.min(0, Math.sin(w) * 13 * o.dir); T[1] -= Math.abs(Math.sin(w)) * 4; T[2] += .06 * o.dir; }
    if (o.spin != null) T[12] = this.p[12] = o.spin;
    if (o.flurry) { const s = f.t % 6 < 3; T[4] = s ? 78 : 26; T[6] = s ? 22 : 82; T[5] = -14 + (f.t * 7 % 30); T[7] = -14 + (f.t * 11 % 30); }
    for (let i = 0; i < 14; i++) this.p[i] = lerp(this.p[i], T[i], o.spin != null && i === 12 ? 1 : k);
    this.size = lerp(this.size, f.giant || 1, .2); this.vis = lerp(this.vis, f.st === 'atk' ? 1 : 0, .15); this.limb = o.limb; this.ex = o.ex || 'n'; this.weapon = o.weapon;
  }
  // วาดที่เท้า (0,0) หันขวา
  draw(ctx, { tint: tn = null, ghost = false } = {}) {
    c = ctx; tint = tn; const L = LOOK[this.id], p = this.p, S = L.s * this.size;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.scale(S, S);
    const hx = p[0], hy = p[1];
    c.translate(hx, hy + p[13]); c.rotate(p[12]); c.translate(-hx, -hy);
    const nx = hx + Math.sin(p[2]) * 50, ny = hy - Math.cos(p[2]) * 50, shx = nx - Math.sin(p[2]) * 8, shy = ny + Math.cos(p[2]) * 9;
    const hf = [shx + 5 + p[4], shy + p[5]], hb = [shx - 6 + p[6], shy + p[7]];
    c.save(); c.translate(hx, hy); c.rotate(p[2]); backFx(this.id, this.t, this.vis); c.restore();
    const bl = this.limb === 'hb' ? 1.4 : 1, fl = this.limb === 'hf' ? 1.4 : 1, kl = this.limb === 'ff' ? 1.4 : 1;
    arm(L, shx - 8, shy, hb[0], hb[1], bl, true); leg(L, hx - 9, hy, p[10], p[11], 1, true); leg(L, hx + 8, hy, p[8], p[9], kl, false);
    c.save(); c.translate(hx, hy); c.rotate(p[2]); torso(this.id, L, this.t); c.restore();
    c.save(); c.translate(nx, ny - 4); c.rotate(p[2] * .35 + p[3]); c.translate(2, -L.hy * .62); c.scale(.62, .62); HEAD[this.id](this.ex, this.t); c.restore(); c.lineCap = 'round';
    if (this.weapon) weapon(this.id, this.weapon, hf[0], hf[1], Math.atan2(p[5] + 10, p[4] + 6) * .8);
    arm(L, shx + 9, shy + 1, hf[0], hf[1], fl, false);
    c.restore(); tint = null;
    const t = this.limb === 'hb' ? hb : this.limb === 'ff' ? [p[8], p[9] - 8] : hf; this.tip = [t[0] * S, t[1] * S];
  }
}
// เลือกท่าจากสถานะของนักสู้: [ชื่อท่า, ความเร็วเข้าท่า, ตัวเลือก]
function poseOf(f) {
  const m = f.mv, t = f.t;
  switch (f.st) {
    case 'walk': return ['idle', .45, { walk: f.walkT, dir: f.vx * f.face >= 0 ? 1 : -1 }];
    case 'dash': return ['dash', .4];
    case 'jump': return ['jump', .3];
    case 'crouch': return ['crouch', .4];
    case 'guard': return [f.low ? 'cguard' : 'guard', .5];
    case 'gstun': return [f.low ? 'cguard' : 'guard', .6, { ex: 'hurt' }];
    case 'hit': return [f.gut ? 'gut' : 'hit', .5, { ex: 'hurt' }];
    case 'dizzy': return ['gut', .15, { ex: 'ko' }];
    case 'held': return ['hit', .5, { ex: 'hurt' }];
    case 'fly': return ['fly', .4, { ex: 'hurt' }];
    case 'down': return ['down', .5, { ex: f.hp > 0 ? 'hurt' : 'ko' }];
    case 'getup': return ['getup', .25];
    case 'win': return [f.id === 'thotsakan' || f.id === 'horse' ? 'win2' : 'win', .16, { ex: 'win' }];
    case 'atk': {
      const ph = t < m.s ? 0 : t < m.s + m.a ? 1 : 2, o = { ex: 'atk', limb: ph === 1 ? m.limb : null, weapon: m.weapon };
      if (m.pose) { const q = m.pose(f, ph, t); return [q[0], q[1] || .5, { ...o, ...q[2] }]; }
      return ph === 0 ? [m.p + '0', .5, o] : ph === 1 ? [m.p + '1', .8, o] : [t < m.s + m.a + m.r * .35 ? m.p + '1' : 'idle', .28, { weapon: m.weapon }];
    }
  }
  return ['idle', .3];
}
// รูปหน้าสำหรับการ์ดและแถบพลัง
function face(cv, id, size, ex = 'n', bg) {
  const d = Math.min(3, window.devicePixelRatio || 1); cv.width = cv.height = size * d; const g = cv.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); }
  c = g; tint = null; const tall = { yak: 1.18, kinnari: 1.12, thotsakan: 1.3 }[id] || 1; g.lineJoin = g.lineCap = 'round';
  g.translate(cv.width * .5, cv.height * ({ yak: .64, kinnari: .62, thotsakan: .68, horse: .55, fox: .58 }[id] || .53)); const k = cv.width / 225 / Math.sqrt(tall); g.scale(k, k); HEAD[id](ex, 0);
}
return { View, LOOK, POSE, face, INK, HEAD };
})();
if (typeof module !== 'undefined') module.exports = Art;
