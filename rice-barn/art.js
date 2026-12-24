// ฉากและตัวละครบล็อก 3 มิติ: ทุกอย่างวาดจากกล่องใบเดียวที่ทำซ้ำ (InstancedMesh)
import * as THREE from './three.js';

const M4 = THREE.Matrix4, col = new THREE.Color(), tmp = new M4(), tmp2 = new M4(), eul = new THREE.Euler();
const colours = new Map();
const rgb = hex => { let c = colours.get(hex); if (!c) colours.set(hex, c = new THREE.Color(hex)); return c; };

export class Batch {
  constructor(max, material, shadow) {
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, max);
    this.mesh.setColorAt(0, col); this.mesh.frustumCulled = false; this.max = max; this.n = 0;
    this.mesh.castShadow = this.mesh.receiveShadow = !!shadow;
  }
  begin() { this.n = 0; }
  // กล่องหนึ่งใบ: x,z คือจุดกลาง y คือฐานกล่อง
  box(m, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) {
    if (this.n >= this.max) return;
    if (rx || ry || rz) tmp.makeRotationFromEuler(eul.set(rx, ry, rz)); else tmp.identity();
    tmp.setPosition(x, y + h / 2, z); tmp2.makeScale(w, h, d); tmp.multiply(tmp2);
    if (m) tmp.premultiply(m);
    this.mesh.setMatrixAt(this.n, tmp); this.mesh.setColorAt(this.n++, rgb(c));
  }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; }
}
export const at = (x, y, z, ry = 0, s = 1) => new M4().makeRotationY(ry).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z);
const joint = (m, x, y, z, rx = 0, rz = 0, ry = 0) => new M4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z).premultiply(m);

// ---------- ตัวละคร ----------
// ภาพตัดจากไฟล์แบบตัวละครของผู้เล่น: [x, y, กว้าง, สูง] ในแผ่น chars.webp (2048×1024)
const ATLAS = {thotsakan: [8, 8, 274, 584], yak: [294, 8, 215, 530], kinnari: [521, 8, 297, 437], horse: [830, 8, 174, 433], fox: [1016, 8, 319, 418], singh: [1347, 8, 224, 411], kraithong: [1583, 8, 198, 379], monkey: [1793, 8, 209, 371], chalawan: [8, 604, 199, 368], garuda: [219, 604, 268, 377]};
// h = ความสูงในฉาก, face = จุดกลางใบหน้า (สัดส่วนจากบน) และขนาดกรอบสำหรับรูปการ์ด
export const CAST = {
  sling: { who: 'singh', h: 1.36, face: [.27, .56] }, mortar: { who: 'kraithong', h: 1.28, face: [.26, .56] }, water: { who: 'kinnari', h: 1.46, face: [.3, .62] },
  rocket: { who: 'horse', h: 1.46, face: [.24, .5] }, drum: { who: 'fox', h: 1.36, face: [.27, .56] },
  r: { who: 'monkey', h: 1.02, face: [.25, .54] }, l: { who: 'monkey', h: .8, face: [.25, .54], tint: '#ffa08c' }, s: { who: 'chalawan', h: 1.08, face: [.25, .56] },
  c: { who: 'garuda', h: 1.08, face: [.27, .56] }, b: { who: 'yak', h: 1.62, face: [.3, .58] }, K: { who: 'thotsakan', h: 2.7, face: [.27, .54], noFlip: true },
};
const WHITE = new THREE.Color('#fff');
export class Sprites {
  constructor(max, image) {
    const tex = this.tex = new THREE.Texture(image); tex.premultiplyAlpha = true; tex.anisotropy = 4; tex.needsUpdate = true;
    const g = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);
    this.uv = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.fx = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    g.setAttribute('aUv', this.uv); g.setAttribute('aFx', this.fx);
    this.mesh = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { map: { value: tex } }, side: THREE.DoubleSide, alphaToCoverage: true,
      vertexShader: 'attribute vec4 aUv, aFx; varying vec2 vUv; varying vec4 vFx; void main(){ vUv = aUv.xy + uv * aUv.zw; vFx = aFx; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 vUv; varying vec4 vFx; void main(){ vec4 c = texture2D(map, vUv); float a = clamp((c.a - .5) / max(fwidth(c.a), .001) + .5, 0., 1.); if (a < .05) discard; gl_FragColor = vec4(mix(c.rgb / max(c.a, .01) * vFx.rgb, vec3(1.), vFx.a), a); }' }), max);
    this.mesh.frustumCulled = false; this.max = max; this.n = 0; this.tilt = 0;
  }
  begin() { this.n = 0; }
  // วางตัวละครให้เท้าอยู่ที่ x,y,z: roll = เอียงซ้ายขวา, sq = ยืดหด, flash = ขาววาบตอนโดนตี
  put(k, x, y, z, { size = 1, flip = false, roll = 0, sq = 1, flash = 0 } = {}) {
    if (this.n >= this.max) return;
    const c = CAST[k], [u, v, w, h] = ATLAS[c.who], H = c.h * size * sq, W = c.h * size * w / h / Math.sqrt(sq), i = this.n++;
    tmp.makeRotationFromEuler(eul.set(-this.tilt, 0, roll)); tmp.multiply(tmp2.makeScale(W, H, 1)); tmp.setPosition(x, y, z); this.mesh.setMatrixAt(i, tmp);
    const f = flip && !c.noFlip; this.uv.setXYZW(i, (f ? u + w : u) / 2048, 1 - (v + h) / 1024, (f ? -w : w) / 2048, h / 1024);
    const t = c.tint ? rgbRaw(c.tint) : WHITE; this.fx.setXYZW(i, t.r, t.g, t.b, flash);
  }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = this.uv.needsUpdate = this.fx.needsUpdate = true; }
}
const raw = new Map(), rgbRaw = hex => { let c = raw.get(hex); if (!c) raw.set(hex, c = new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace)); return c; };
// รูปใบหน้าสำหรับการ์ดและแถบคลื่นถัดไป
export function portrait(image, k, S = 132) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), a = CAST[k], [u, v, w, h] = ATLAS[a.who], d = a.face[1] * h; c.width = c.height = S;
  x.beginPath(); x.rect(0, 0, S, S); x.clip();
  const s = S / d, left = Math.max(0, w / 2 - d / 2), top = Math.max(0, a.face[0] * h - d / 2), cw = Math.min(w - left, d), ch = Math.min(h - top, d);
  x.drawImage(image, u + left, v + top, cw, ch, w < d ? (S - w * s) / 2 : 0, 0, cw * s, ch * s);
  if (a.tint) { x.globalCompositeOperation = 'multiply'; x.fillStyle = a.tint; x.fillRect(0, 0, S, S); x.globalCompositeOperation = 'destination-in'; x.drawImage(image, u + left, v + top, cw, ch, w < d ? (S - w * s) / 2 : 0, 0, cw * s, ch * s); }
  return c.toDataURL();
}
const GLOW = { mortar: '#f2c230', rocket: '#2fe0d0' };
export function drawTower(b, sp, t, time) {
  const x = t.x / 40 - 4.5, z = t.y / 40 - 6.5, l = t.l || 0, k = t.kick;
  b.box(null, x, 0, z, .86, .1, .86, ['#9a6a3c', '#9aa0a5', '#f0b429'][l]); b.box(null, x, .1, z, .74, .05, .74, ['#c08a52', '#c5cacd', '#c22a22'][l]);
  for (let i = 0; i <= l; i++) b.box(null, x + (i - l / 2) * .2, .03, z + .435, .13, .06, .04, '#fff1cf');
  const side = Math.cos(t.ang ?? 0), hop = t.k === 'drum' ? k * .12 : 0;
  sp.put(t.k, x, .15 + hop, z + .2, { size: .96 + l * .08, flip: t.busy && side < -.2, roll: t.k === 'drum' ? Math.sin(time * 7) * .1 : -k * .16 * Math.sign(side), sq: 1 + Math.sin(time * 2.2 + t.x) * .012 - (t.k === 'drum' ? 0 : k * .1) });
  if (k > .5 && GLOW[t.k]) b.box(null, x + side * .3, .8, z + .3, .16 * k, .16 * k, .16 * k, GLOW[t.k], k * 4, k * 5);
}
export function drawFoe(b, sp, e) {
  const x = e.x / 40 - 4.5, z = e.y / 40 - 6.5, C = CAST[e.k], fly = e.e.fly, w = e.ph + e.d * (e.k === 'K' ? .09 : e.k === 'b' ? .14 : .22), step = Math.abs(Math.sin(w));
  if (Math.abs(e.dx) > .1) e.left = fly ? e.route.p[1].x < e.route.p[0].x : e.dx < 0 && !e.dy;
  sp.put(e.k, x, fly ? .6 + Math.sin(e.ph + e.d * .1) * .08 : -.05 + step * .07 * C.h, z + .12, { flip: e.left, roll: Math.sin(w) * (fly ? .06 : .11), sq: 1 - (1 - step) * .05, flash: e.flash > 0 ? (e.k === 'K' ? .22 : .75) : 0 });
  if (e.k === 'l') for (let i = 1; i < 4; i++) b.box(null, x - e.dx * !e.dy * i * .17, .12 + (i % 2) * .14, z - e.dy * i * .17, .1 - i * .015, .05, .1 - i * .015, '#ff8a5c');
  if (fly) for (const s of [-1, 1]) b.box(null, x + s * .24, .72, z + .02, .07, .1 + step * .16, .07, step > .5 ? '#ffc02e' : '#5fd0f5');
  if (e.slowT > 0) for (let i = 0; i < 3; i++) { const a = w + i * 2.1; b.box(null, x + Math.cos(a) * .34, .15 + i * .24, z + .15 + Math.sin(a) * .25, .08, .08, .08, '#5fd0f5'); }
}

// ---------- ฉาก ----------
export const THEMES = [
  { a: '#8fc544', b: '#83ba3b', path: '#dcae6c', edge: '#c4914f', sky: '#bfe6ea', water: '#5fb7c0', rice: '#a9d64f', sun: '#fff3d6' },
  { a: '#74bd57', b: '#69b04d', path: '#e3c086', edge: '#c79b5c', sky: '#a9dfec', water: '#3f9fc4', rice: '#8fce55', sun: '#ffffff' },
  { a: '#d9bd4a', b: '#cfb040', path: '#c98a56', edge: '#a96d3f', sky: '#ffdca0', water: '#79b3a0', rice: '#f0cf55', sun: '#ffe2a8' },
  { a: '#c58f45', b: '#b9833c', path: '#efd2a0', edge: '#cfa568', sky: '#ffb98a', water: '#a27a8c', rice: '#e0a53f', sun: '#ffc48a' },
  { a: '#4f9c74', b: '#468f69', path: '#c7a98a', edge: '#9f8163', sky: '#9cc3d8', water: '#4a86a8', rice: '#76b97a', sun: '#e8efff' },
];
const rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function palm(b, m, h) {
  for (let i = 0; i < 5; i++) b.box(m, Math.sin(i * .5) * .05, i * h / 5, 0, .17 - i * .012, h / 5 + .01, .17 - i * .012, i % 2 ? '#8a6038' : '#7a5230');
  for (let i = 0; i < 8; i++) { const j = joint(m, .04, h, 0, 0, 0, i * Math.PI / 4); b.box(j, 0, .02, .2, .15, .05, .36, '#3f8f3a', -.35); b.box(j, 0, -.02, .5, .13, .05, .32, '#57ab45', .45); }
  for (const [x, z] of [[.13, .08], [-.08, .12], [.02, -.13]]) b.box(m, x, h - .16, z, .13, .13, .13, '#5b3a22');
}
function banana(b, m) {
  b.box(m, 0, 0, 0, .15, .55, .15, '#9bb04e');
  for (let i = 0; i < 6; i++) { const j = joint(m, 0, .5, 0, 0, 0, i * Math.PI / 3 + .3); b.box(j, 0, .06, .16, .2, .04, .34, '#63b53f', -.6); b.box(j, 0, .13, .42, .18, .04, .24, '#79c94b', .35); }
  b.box(m, .1, .34, .1, .12, .16, .12, '#ffd23e');
}
function hay(b, m) { b.box(m, 0, 0, 0, .74, .26, .74, '#e2b84b'); b.box(m, 0, .26, 0, .56, .2, .56, '#eec65c'); b.box(m, 0, .46, 0, .34, .16, .34, '#e2b84b'); b.box(m, 0, .6, 0, .06, .22, .06, '#7a5230'); }
export function barn(b, m) {
  for (const x of [-.85, 0, .85]) for (const z of [-.36, .36]) b.box(m, x, 0, z, .13, .3, .13, '#5b3a22');
  b.box(m, 0, .28, 0, 2.05, .08, 1.05, '#8a5a2c'); b.box(m, 0, .36, 0, 1.8, .55, .8, '#b87a40');
  for (let i = -4; i < 5; i++) b.box(m, i * .2, .36, .405, .03, .55, .02, '#8f5b2c');
  b.box(m, 0, .36, .415, .46, .46, .03, '#5b3018'); b.box(m, 0, .57, .43, .3, .05, .02, '#ffb81c');
  for (let i = 0; i < 5; i++) b.box(m, 0, .9 + i * .1, 0, 2.2 - i * .1, .11, 1.2 - i * .25, i % 2 ? '#d5503a' : '#bb3a2a');
  for (const k of [-1, 1]) { b.box(m, k * .98, 1.36, 0, .1, .24, .1, '#ffb81c'); b.box(m, k * .6, .6, .41, .26, .2, .03, '#ffe6a3'); }
}
export function sack(b, m, x, y, z) { b.box(m, x, y, z, .27, .27, .2, '#f1e2bd'); b.box(m, x, y + .27, z, .12, .07, .1, '#d9c190'); b.box(m, x, y + .08, z + .102, .13, .1, .01, '#c9432f'); }
function buffalo(b, m) {
  b.box(m, 0, .22, 0, .4, .36, .72, '#5a5560'); for (const x of [-.13, .13]) for (const z of [-.25, .25]) b.box(m, x, 0, z, .12, .24, .12, '#45414b');
  b.box(m, 0, .36, .46, .26, .26, .28, '#5a5560'); b.box(m, 0, .34, .6, .2, .14, .08, '#8d8590'); for (const k of [-1, 1]) { b.box(m, k * .24, .6, .42, .26, .06, .07, '#e8dcc0'); b.box(m, k * .36, .64, .42, .06, .14, .07, '#e8dcc0'); b.box(m, k * .08, .5, .605, .04, .05, .01, '#111'); }
}
export function buildBoard(b, game, themeIndex) {
  const T = THEMES[themeIndex]; b.begin();
  const kinds = Object.fromEntries(game.deco.map(d => [d.c + ',' + d.r, d.k]));
  for (let r = -9; r < 20; r++) for (let c = -7; c < 16; c++) {
    const x = c - 4, z = r - 6, key = c + ',' + r, inside = c >= 0 && c < 9 && r >= 0 && r < 13, q = rnd(c, r);
    if (inside) {
      if (game.pathCells.has(key)) { b.box(null, x, -.6, z, 1, .54, 1, T.path); if (q > .4) b.box(null, x + q * .5 - .35, -.06, z + rnd(r, c) * .6 - .3, .12, .02, .09, T.edge); continue; }
      if (kinds[key] === 'p') { b.box(null, x, -.6, z, 1, .46, 1, T.water); b.box(null, x - .2, -.14, z + .1, .32, .03, .28, '#4f9d3a'); b.box(null, x + .22, -.14, z - .2, .24, .03, .22, '#5fae45'); b.box(null, x - .2, -.11, z + .1, .13, .13, .13, '#f59ac0'); continue; }
      b.box(null, x, -.6, z, 1, .6, 1, (c + r) % 2 ? T.a : T.b);
      if (!kinds[key] && q > .72) { b.box(null, x + .3, 0, z - .32, .05, .1, .05, T.rice); b.box(null, x + .37, 0, z - .28, .05, .07, .05, T.rice); if (q > .9) b.box(null, x - .32, 0, z + .3, .08, .08, .08, q > .95 ? '#fff' : '#ffb81c'); }
      const m = at(x, 0, z, q * 6);
      if (kinds[key] === 't') palm(b, m, 1.25); if (kinds[key] === 'b') banana(b, m); if (kinds[key] === 'h') hay(b, m);
      continue;
    }
    const road = game.L.paths.some(p => { const [a, n] = p; return a[0] === n[0] ? c === a[0] && r < 0 : r === a[1] && c < 0; });
    if (road) { b.box(null, x, -.6, z, 1, .54, 1, T.path); continue; }
    if (c === -1 || c === 9 || r === -1 || r === 13) { b.box(null, x, -.7, z, 1, .6, 1, T.edge); if ((c + r) % 2) b.box(null, x, -.1, z, .1, .3, .1, '#8a5a2c'); continue; }
    if (q > .955 && r < 12) { b.box(null, x, -.7, z, 1, .62, 1, T.a); palm(b, at(x, -.08, z, q * 9), 1.5 + q * .4); continue; }
    b.box(null, x, -.8, z, 1, .5, 1, T.water);
    for (let i = 0; i < 4; i++) b.box(null, x - .25 + (i % 2) * .5, -.3, z - .25 + (i >> 1) * .5, .14, .2 + rnd(c + i, r) * .12, .14, i % 3 ? T.rice : T.a);
  }
  buffalo(b, at(-6, -.1, 3, .9)); buffalo(b, at(6, -.1, -3, -1));
  barn(b, at(...barnSpot(game)));
  b.end();
}
export const barnSpot = g => { const [c, r] = g.L.barn; return [c - 4, 0, (r === 4 ? 4 : r + 1) - 6 - .05]; };
export function buildMenu(b) {
  const T = THEMES[0]; b.begin();
  for (let r = -16; r < 6; r++) for (let c = -11; c < 12; c++) {
    if (r > -4) { b.box(null, c, -.6, r, 1, .6, 1, (c + r) & 1 ? T.a : T.b); continue; }
    b.box(null, c, -.7, r, 1, .55, 1, '#e8a552'); for (let i = 0; i < 3; i++) b.box(null, c - .3 + i * .3, -.15, r + rnd(c, r + i) * .5 - .25, .15, .3, .15, i & 1 ? '#f4c64e' : '#c9cf4a');
  }
  for (let i = -10; i < 11; i++) { const h = 1 + rnd(i, 3) * 2.2 + Math.cos(i * .5); b.box(null, i * 1.5, -.5, -17, 1.6, h, 1, '#5b8f6a'); b.box(null, i * 1.5 + .6, -.5, -19, 1.8, h + 1.1, 1, '#7a9f9a'); }
  barn(b, at(0, 0, -1.2, 0, 1.45)); palm(b, at(-2.35, 0, -1.9), 2.7); palm(b, at(2.5, 0, -2.4, 1), 3.1); banana(b, at(2.1, 0, -.5, 1)); hay(b, at(-2, 0, -.4)); buffalo(b, at(-3.6, 0, -3, .7));
  b.end();
}
