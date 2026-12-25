// เอฟเฟกต์เฉพาะตัวของฮีโร่ทั้งสิบ: atk ตอนโจมตี, run ตอนวิ่ง, dash ตอนพุ่ง, aura ตอนรวมพลัง, ult ตอนปล่อยท่าใหญ่
import { TILE, RGB } from './gfx.js';
import { COLOR } from './moves.js';
const R = Math.random, TAU = Math.PI * 2, { cos, sin } = Math, at = (h, a, d) => [h.x + cos(a) * d, h.z + sin(a) * d], rr = n => (R() - .5) * n;
const flame = (fx, x, z, c, s = 60, o = {}) => fx.add({ x, y: 26, z, vy: 90 + R() * 70, tile: TILE.flame, s, s1: s * .25, c: RGB(c), h: 3, life: .34 + R() * .16, ...o });
const arcCut = (fx, h, a, d, s, c, o = {}) => { const [x, z] = at(h, a, d); fx.add({ x, y: 44, z, s: s * .75, s1: s * 1.2, tile: TILE.slash, rot: a, c: RGB(c), h: 4, life: .18, flat: 1, ease: 1, ...o }); };
const spin = (fx, h, r, c, tile = TILE.shock) => { fx.ring(h.x, h.z, r, c, { y: 40, h: 3.4, life: .32, tile }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; fx.add({ x: h.x + cos(a) * r * .6, y: 40, z: h.z + sin(a) * r * .6, vx: -sin(a) * 420, vz: cos(a) * 420, s: 9, st: 54, tile: 1, c: RGB(c), h: 5, life: .22 }); } };
const petal = (fx, x, y, z, c, o = {}) => fx.add({ x, y, z, vx: rr(90), vy: 40 + R() * 60, vz: rr(90), g: 120, drag: 1.2, tile: TILE.leaf, s: 12 + R() * 8, c: RGB(c), h: 1.9, add: .5, rot: R() * 6, vr: rr(9), life: .8 + R() * .5, ...o });
const feather = (fx, x, y, z, a, v, c, o = {}) => fx.add({ x, y, z, vx: cos(a) * v, vy: 30 + rr(60), vz: sin(a) * v, g: 60, drag: 1.6, tile: TILE.feather, s: 34, c: RGB(c), h: 2.4, add: .7, rot: -a, vr: rr(5), life: .6 + R() * .4, ...o });
const bubble = (fx, x, y, z, o = {}) => fx.add({ x, y, z, vx: rr(120), vy: 60 + R() * 130, vz: rr(120), g: 120, drag: 1, tile: TILE.bubble, s: 12 + R() * 18, c: RGB(R() < .5 ? '#4ad8ff' : '#c8f6ff'), h: 1.9, life: .5 + R() * .4, ...o });
const rock = (fx, x, z, n, v = 300) => fx.burst(x, 12, z, n, '#6a4a3a', { tile: TILE.shard, st: 0, v, h: 1, add: 0, s: 13, vr: 12, life: .8, lift: 120 });
const streak = (fx, x, y, z, a, v, c, st = 90, s = 9, life = .2) => fx.add({ x, y, z, vx: cos(a) * v, vz: sin(a) * v, s, st, tile: 1, c: RGB(c), h: 5, life });

export const HFX = {
  singh: {
    atk() { }, run(fx, h) { if (R() < .3) fx.add({ x: h.x + rr(30), y: 6, z: h.z + rr(30), vy: 70, s: 5, st: 24, tile: 1, c: RGB('#ffc85a'), h: 3.4, life: .4 }); },
    dash(fx, x, z, a) { fx.cone(x, 30, z, a + Math.PI, .8, 14, '#ffd890', { v: 520 }); for (const o of [-22, 22]) fx.add({ x: x - sin(a) * o, y: 5, z: z + cos(a) * o, s: 120, s1: 150, tile: TILE.slash, rot: a, c: RGB('#ffb43a'), h: 2.6, life: .4, flat: 1 }); },
    ult(fx, h) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; arcCut(fx, h, a, 190, 330, '#ffb43a', { life: .55, y: 20 }); } fx.crack(h.x, h.z, 170, '#ffb43a', 3); },
  },
  yak: {
    atk(fx, h, a, c) { if (c === 1) { spin(fx, h, 118, '#ffb43a'); fx.smoke(h.x, 8, h.z, 6, '#c8a890', { r: 90, s: 30, a: .35, v: 200 }); return; } const [x, z] = at(h, a, 100); fx.crack(x, z, 74, '#ff8a2a', .9); fx.ring(x, z, 100, '#ffc04a', { h: 3, life: .3 }); rock(fx, x, z, 9); fx.smoke(x, 8, z, 5, '#c8a890', { r: 40, s: 30, a: .4, v: 150 }); fx.flash(x, 20, z, 90, '#ffa84a', .1, 3); },
    run(fx, h, t, s) { if (s.step) { fx.ring(h.x, h.z, 44, '#d8a878', { h: 1.2, life: .3 }); fx.smoke(h.x, 4, h.z, 3, '#b89880', { r: 14, s: 20, a: .4 }); } },
    dash(fx, x, z, a) { rock(fx, x, z, 12, 380); fx.smoke(x, 8, z, 12, '#c0a080', { r: 26, s: 38, a: .5, v: 160 }); fx.crack(x, z, 60, '#ff8a2a', 1); },
    ult(fx, h) { fx.crack(h.x, h.z, 210, '#ff7a1a', 3.4); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; for (const d of [170, 300]) { const [x, z] = at(h, a + d * .002, d); fx.crack(x, z, 80 - d * .1, '#ff8a2a', 2); rock(fx, x, z, 6, 460); fx.smoke(x, 10, z, 2, '#b89070', { s: 60, a: .5, lift: 160 }); } } },
  },
  fox: {
    atk(fx, h, a, c) { if (c === 2) spin(fx, h, 92, '#ff6ad0', TILE.circle); for (let i = 0; i < 9; i++) { const b = a + (i - 4) * (c === 2 ? .7 : .26), [x, z] = at(h, b, 46 + (c === 2 ? 26 : 0)); flame(fx, x, z, i % 2 ? '#ff6ad0' : '#ffb0f0', 44, { vx: cos(b) * 120, vz: sin(b) * 120 }); } },
    run(fx, h, t) { if (R() < .6) flame(fx, h.x + rr(26) - cos(h.a) * 30, h.z + rr(26) - sin(h.a) * 30, R() < .5 ? '#ff6ad0' : '#ff9a4a', 26, { y: 10, h: 2.2, vy: 50 }); },
    dash(fx, x, z, a) { for (let i = 0; i < 9; i++) { const b = a + Math.PI + (i - 4) * .16; streak(fx, x, 40 + rr(40), z, b, 420, i % 2 ? '#ff6ad0' : '#ffd0f4', 110, 16, .36); } fx.smoke(x, 20, z, 7, '#ff7ad0', { add: .8, s: 30, a: .5 }); },
    ult(fx, h) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; for (let k = 0; k < 9; k++) { const [x, z] = at(h, a + k * .16, 60 + k * 34); flame(fx, x, z, k % 2 ? '#ff6ad0' : '#ffc0f2', 96 - k * 4, { life: .5 + k * .06, vy: 160 }); } } fx.ring(h.x, h.z, 330, '#ff6ad0', { tile: TILE.circle, life: 1, vr: 3 }); },
  },
  garuda: {
    atk(fx, h, a, c) { for (const s of [-1, 1]) arcCut(fx, h, a + s * .55, 40, 130, '#ff8a2a', { rot: a + s * .7 }); for (let i = 0; i < 6; i++) feather(fx, h.x + rr(50), 60 + rr(30), h.z + rr(50), a + rr(1.4), 260, i % 2 ? '#ffb04a' : '#ff5a1a'); },
    run(fx, h) { if (R() < .16) feather(fx, h.x + rr(60), 60, h.z + rr(60), h.a + Math.PI, 50, '#ffb04a', { s: 24 }); if (R() < .5) for (const s of [-1, 1]) streak(fx, h.x - sin(h.a) * s * 52, 66, h.z + cos(h.a) * s * 52, h.a + Math.PI, 90, '#fff0d8', 40, 4, .22); },
    dash(fx, x, z, a) { for (let i = 0; i < 12; i++) feather(fx, x + rr(40), 50 + rr(40), z + rr(40), a + Math.PI + rr(1.2), 300, i % 2 ? '#ff7a2a' : '#ffd06a'); fx.ring(x, z, 90, '#ffb04a', { y: 46, h: 2.6 }); fx.cone(x, 40, z, a + Math.PI, .5, 14, '#ff9a3a', { v: 640 }); },
    ult(fx, h) { for (let i = 0; i < 44; i++) { const a = R() * TAU, d = 60 + R() * 380, [x, z] = at(h, a, d); feather(fx, x, 340 + R() * 200, z, a, 30, i % 2 ? '#ff7a2a' : '#ffd06a', { vy: -420 - R() * 200, g: 0, drag: 0, s: 52, life: .9, rot: Math.PI / 2, vr: 0, h: 3.4 }); } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, [x, z] = at(h, a, 240); flame(fx, x, z, '#ff6a1a', 110, { life: .7, vy: 180 }); } for (const s of [-1, 1]) fx.add({ x: h.x + s * 150, y: 60, z: h.z, s: 260, s1: 620, tile: TILE.slash, rot: s > 0 ? 0 : Math.PI, c: RGB('#ff8a2a'), h: 3.4, life: .7, flat: 1, ease: 1 }); },
  },
  kinnari: {
    atk(fx, h, a, c) { const [x, z] = at(h, a, 40); fx.add({ x, y: 50, z, s: 30, s1: c === 2 ? 190 : 110, tile: TILE.circle, c: RGB('#8fdcff'), h: 2.6, life: .36, ease: 1, vr: 4, flat: c === 2 ? 1 : 0 }); for (let i = 0; i < (c === 2 ? 9 : 4); i++) petal(fx, h.x + rr(60), 50 + rr(40), h.z + rr(60), i % 2 ? '#ffb0dc' : '#bfeaff'); },
    run(fx, h, t) { if (R() < .3) petal(fx, h.x + rr(40), 40 + rr(40), h.z + rr(40), R() < .5 ? '#ffb0dc' : '#bfeaff', { s: 9, h: 1.5 }); if (R() < .4) fx.add({ x: h.x + sin(t * 9) * 30, y: 60 + cos(t * 9) * 22, z: h.z, s: 14, s1: 0, tile: TILE.flare, c: RGB('#c8f0ff'), h: 3.4, life: .5 }); },
    dash(fx, x, z) { for (let i = 0; i < 16; i++) petal(fx, x + rr(50), 40 + rr(60), z + rr(50), i % 2 ? '#ff9ad4' : '#aee8ff'); fx.ring(x, z, 100, '#8fdcff', { tile: TILE.circle, life: .6, vr: 4 }); },
    ult(fx, h) { for (const [r, l] of [[140, .8], [270, 1.05], [410, 1.3]]) fx.ring(h.x, h.z, r, r === 270 ? '#ffb0dc' : '#8fdcff', { tile: TILE.circle, life: l, vr: r === 270 ? -2 : 2 }); for (let i = 0; i < 14; i++) fx.add({ x: h.x + rr(70), y: 60 + i * 34, z: h.z + rr(30), vy: 300, s: 34, st: 220, tile: 1, c: RGB('#c8f4ff'), h: 4, life: .7 }); for (let i = 0; i < 46; i++) { const [x, z] = at(h, R() * TAU, R() * 380); petal(fx, x, 160 + R() * 180, z, i % 2 ? '#ff9ad4' : '#c8f0ff', { vy: -30, g: 50, life: 1.5, s: 22 }); } },
  },
  monkey: {
    atk(fx, h, a, c) { const [x, z] = at(h, a, 34); fx.add({ x, y: 62, z, s: 50, s1: 90, tile: TILE.flare, c: RGB('#ffe27a'), h: 4, life: .16, rot: R() * 3 }); fx.smoke(h.x, 6, h.z, 2, '#e8d8b0', { s: 18, a: .35 }); for (let i = 0; i < (c === 2 ? 10 : 4); i++) petal(fx, h.x + rr(40), 60 + rr(30), h.z + rr(40), i % 2 ? '#8ae04a' : '#ffd25a', { s: 11 }); if (c === 2) fx.ring(h.x, h.z, 80, '#ffd25a', { h: 2, life: .35 }); },
    run(fx, h, t, s) { if (s.step) { fx.smoke(h.x, 4, h.z, 2, '#e8d8b0', { s: 16, a: .4 }); petal(fx, h.x, 16, h.z, '#8ae04a', { s: 10 }); } },
    dash(fx, x, z, a) { fx.smoke(x, 24, z, 12, '#fff0c8', { r: 20, s: 40, a: .6, v: 130 }); for (let i = 0; i < 10; i++) petal(fx, x + rr(30), 50, z + rr(30), i % 2 ? '#8ae04a' : '#ffd25a'); },
    ult(fx, h) { for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + k * .3, d = 70 + k * 78, [x, z] = at(h, a, d); fx.add({ x, y: 20 + k * 34, z, vx: -sin(a) * 420, vz: cos(a) * 420, vy: 90, tile: i % 3 ? TILE.leaf : TILE.disc, s: i % 3 ? 24 : 15, c: RGB(i % 3 ? '#9af05a' : '#ffd25a'), h: 2.6, add: .7, vr: 9, rot: R() * 6, life: 1 }); } for (let i = 0; i < 8; i++) { const [x, z] = at(h, i / 8 * TAU, 210); fx.flash(x, 50, z, 90, '#ffd25a', .25, 4); fx.smoke(x, 10, z, 2, '#fff0c8', { s: 44, a: .5 }); } },
  },
  chalawan: {
    atk(fx, h, a, c) { const [x, z] = at(h, a, 56); if (c === 1) { spin(fx, h, 104, '#4ad8ff'); for (let i = 0; i < 16; i++) { const b = i / 16 * TAU; bubble(fx, h.x + cos(b) * 70, 14, h.z + sin(b) * 70, { vx: cos(b) * 160, vz: sin(b) * 160 }); } return; } for (const s of [-1, 1]) fx.add({ x: x - sin(a) * s * 26, y: 46, z: z + cos(a) * s * 26, vx: sin(a) * s * 170, vz: -cos(a) * s * 170, s: 90, s1: 60, tile: TILE.slash, rot: a - s * 1.1, c: RGB('#d8fbff'), h: 3.4, life: .2, flat: 1 }); for (let i = 0; i < 9; i++) bubble(fx, x, 40, z, { vx: cos(a) * 140 + rr(180), vz: sin(a) * 140 + rr(180) }); fx.ring(x, z, 62, '#4ad8ff', { h: 2, life: .3 }); },
    run(fx, h, t, s) { if (s.step) { fx.ring(h.x, h.z, 46, '#4ad8ff', { h: 1.5, life: .5, tile: TILE.ring }); for (let i = 0; i < 3; i++) bubble(fx, h.x + rr(30), 6, h.z + rr(30), { s: 9 }); } },
    dash(fx, x, z, a) { for (let i = 0; i < 20; i++) bubble(fx, x + rr(40), 30 + rr(30), z + rr(40), { vx: -cos(a) * 200 + rr(240), vz: -sin(a) * 200 + rr(240) }); fx.ring(x, z, 100, '#4ad8ff', { h: 2.6 }); fx.smoke(x, 14, z, 7, '#bfeeff', { s: 34, a: .5, add: .3 }); },
    ult(fx, h) { for (let k = 0; k < 3; k++) fx.ring(h.x, h.z, 170 + k * 130, k % 2 ? '#c8f6ff' : '#2ab0ff', { h: 3, life: .6 + k * .2 }); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; for (const d of [110, 230]) { const [x, z] = at(h, a, d); fx.add({ x, y: 8, z, vx: cos(a) * 280, vz: sin(a) * 280, vy: 260 + R() * 220, g: 720, tile: TILE.smoke, s: 44, s1: 90, c: RGB(i % 2 ? '#4ac8ff' : '#e0faff'), h: 1.5, add: .4, a: .7, life: .9 }); } if (i % 2) bubble(fx, h.x + cos(a) * 200, 30, h.z + sin(a) * 200, { s: 40, life: 1.2 }); } },
  },
  horse: {
    atk(fx, h, a, c) { if (c === 1) spin(fx, h, 96, '#5affd8'); const [x, z] = at(h, a, 58); fx.add({ x, y: 60, z, s: 26, s1: 110, tile: TILE.shock, c: RGB('#7affe0'), h: 3.4, life: .22, ease: 1 }); fx.arc(h.x, 50, h.z, h.x + cos(a) * 120, 50, h.z + sin(a) * 120, '#5affd8', 7); fx.cone(x, 50, z, a, .8, 8, '#a8fff0', { v: 500 }); },
    run(fx, h, t, s) { for (const o of [-16, 16]) if (R() < .5) streak(fx, h.x - sin(h.a) * o, 24 + R() * 50, h.z + cos(h.a) * o, h.a + Math.PI, 130, '#5affd8', 60, 5, .24); if (s.step) { fx.flash(h.x, 6, h.z, 26, '#5affd8', .12, 3); fx.burst(h.x, 6, h.z, 5, '#a8fff0', { v: 200, life: .3 }); } },
    dash(fx, x, z, a) { for (let i = 0; i < 12; i++) streak(fx, x + rr(50), 16 + R() * 70, z + rr(50), a, 620, i % 3 ? '#5affd8' : '#ffffff', 150, 8, .3); fx.arc(x, 40, z, x + cos(a) * 200, 40, z + sin(a) * 200, '#5affd8', 11); fx.ring(x, z, 90, '#5affd8', { h: 2.6 }); },
    ult(fx, h) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, [x, z] = at(h, a, 120), [u, w] = at(h, a + rr(.3), 380); fx.arc(h.x, 50, h.z, x, 40, z, '#5affd8', 16); fx.arc(x, 40, z, u, 20, w, '#a8fff0', 12); fx.flash(u, 20, w, 80, '#5affd8', .22, 4); } for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 60 + R() * 260, [x, z] = at(h, a, d); fx.add({ x, y: R() * 160, z, vx: -sin(a) * 600, vz: cos(a) * 600, vy: 70, s: 8, st: 110, tile: 1, c: RGB('#7affe0'), h: 4.4, life: .55 }); } },
  },
  kraithong: {
    atk(fx, h, a, c) { if (c === 2) return spin(fx, h, 112, '#ff8a5a'); for (const [s, st, v, col] of [[26, 210, 500, '#ff7a4a'], [10, 230, 500, '#fff4e0']]) streak(fx, h.x + cos(a) * 80, 46, h.z + sin(a) * 80, a, v, col, st, s, .16); const [x, z] = at(h, a, 112); fx.add({ x, y: 46, z, s: 40, s1: 90, tile: TILE.flare, c: RGB('#ffd8a0'), h: 5, life: .14, rot: R() }); fx.cone(x, 46, z, a, .4, 7, '#ff9a5a', { v: 620 }); },
    run(fx, h) { if (R() < .55) fx.add({ x: h.x - cos(h.a) * 24, y: 74 + rr(8), z: h.z - sin(h.a) * 24, vx: -cos(h.a) * 70, vz: -sin(h.a) * 70, s: 13, st: 46, tile: 1, c: RGB('#ff3a2a'), h: 2.2, life: .32 }); },
    dash(fx, x, z, a) { for (const [s, c] of [[40, '#ff6a3a'], [14, '#ffffff']]) streak(fx, x + cos(a) * 110, 44, z + sin(a) * 110, a, 300, c, 330, s, .28); fx.cone(x, 40, z, a + Math.PI, .5, 12, '#ffb07a', { v: 500 }); },
    ult(fx, h) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU - Math.PI / 2, [x, z] = at(h, a, 230), c = ['#ffd25a', '#e8f0ff', '#ff9a5a', '#8fe8ff', '#ff6a6a', '#c8a0ff', '#9affb0'][i]; for (const [s, hh] of [[52, 2.4], [16, 7]]) fx.add({ x, y: 250, z, vy: -260, s, st: 480, tile: 1, c: hh > 3 ? [1, 1, 1] : RGB(c), h: hh, life: .55 }); fx.crack(x, z, 84, c, 2.6); fx.ring(x, z, 110, c, { h: 3.2, life: .6 }); fx.burst(x, 20, z, 14, c, { v: 480, life: .7, h: 5 }); } },
  },
  thotsakan: {
    atk(fx, h, a, c) { for (let i = -2; i < 3; i++) { const [x, z] = at(h, a + i * .3, 52); fx.add({ x, y: 54 + (c === 1 ? 20 : 0) - Math.abs(i) * 5, z, vx: cos(a + i * .3) * 210, vz: sin(a + i * .3) * 210, s: 20, s1: 34, tile: TILE.mask, c: RGB(i % 2 ? '#6aff8a' : '#ffd25a'), h: 2.6, life: .26, a: .85 }); flame(fx, x, z, i % 2 ? '#4aff7a' : '#ff8a2a', 40); } },
    run(fx, h, t) { if (R() < .45) flame(fx, h.x + rr(44), h.z + rr(44), '#3aff6a', 22, { y: 8, h: 1.8, vy: 44 }); },
    dash(fx, x, z, a) { for (let i = 0; i < 5; i++) fx.add({ x: x + cos(a) * i * 34, y: 58, z: z + sin(a) * i * 34, s: 54, s1: 62, tile: TILE.mask, c: RGB('#4aff7a'), h: 1.6, a: .6, life: .24 + i * .06 }); fx.smoke(x, 20, z, 10, '#3ae06a', { add: .7, s: 36, a: .5 }); },
    ult(fx, h) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, [x, z] = at(h, a, 90); fx.add({ x, y: 80, z, vx: cos(a) * 330, vz: sin(a) * 330, vy: 30, s: 90, s1: 150, tile: TILE.mask, c: RGB(i % 2 ? '#ffd25a' : '#4aff7a'), h: 2.8, life: .95 }); for (let k = 1; k < 6; k++) { const [u, w] = at(h, a, k * 66); flame(fx, u, w, k % 2 ? '#4aff7a' : '#ff8a2a', 84, { life: .3 + k * .1, vy: 140 }); } } },
  },
};
// ละอองที่ดูดเข้าหาตัวก่อนปล่อยท่าใหญ่ ใช้ชิ้นส่วนของแต่ละตัว
const BIT = { fox: 9, garuda: 10, kinnari: 12, monkey: 12, chalawan: 13, thotsakan: 14, yak: 6 };
export function aura(fx, h, id) { const c = RGB(COLOR[id]), tile = BIT[id] ?? 1; for (let i = 0; i < 40; i++) { const a = R() * TAU, d = 180 + R() * 180, T0 = i % 2 ? 1 : tile; fx.add({ x: h.x + cos(a) * d, y: 10 + R() * 120, z: h.z + sin(a) * d, vx: -cos(a) * d * 2, vz: -sin(a) * d * 2, s: T0 === 1 ? 7 : 24, st: T0 === 1 ? 50 : 0, tile: T0, rot: -a, c, h: T0 === 1 ? 5 : 2.6, life: .45 }); } fx.add({ x: h.x, y: 4, z: h.z, s: 60, s1: 420, tile: TILE.circle, c, h: 3, life: 1.1, flat: 1, vr: 1.4 }); }
