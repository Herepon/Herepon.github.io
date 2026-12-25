// ชุดเครื่องมือปั้นและหัวลูกสิงห์: ปั้นด้วยโค้ด ขนเป็นชั้น ๆ แผงคอเป็นเส้น ชุดผ้าใบอวกาศ ใช้ท่าทางชุดเดียวกับเกม 2 มิติ (หน่วย = หน่วยเกม y ขึ้น)
import * as T from './three.js';
export const V = (x, y, z) => new T.Vector3(x, y, z), TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
const loader = new T.TextureLoader(), cache = {};
const base = {}; export const tex = (n, rx = 1, ry = rx, srgb = false) => { const k = n + rx + ',' + ry + srgb; if (cache[k]) return cache[k]; const b = base[n] ||= { t: loader.load(n, () => { b.ok = 1; for (const q of b.w) q.needsUpdate = true; }), w: [] }, t = b.t.clone(); if (b.ok) t.needsUpdate = true; else b.w.push(t); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return cache[k] = t; }; // ภาพเดียวกันใช้หน่วยความจำการ์ดจอร่วมกัน
let sd = 5; export const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

// ---------- ขนสั้นแบบชั้น ----------
export const Q = { fur: 1 };       // ความละเอียดขน ลดลงบนเครื่องที่ช้า
const furMats = [];
function furMaterial(o) {
  const m = new T.MeshStandardMaterial({ roughness: .82, metalness: 0, vertexColors: true, envMapIntensity: .9 }); m.alphaToCoverage = true;
  m.userData.u = { furMap: { value: tex('fur.png') }, uLen: { value: o.len }, uFreq: { value: o.freq || .09 }, uJaw: { value: 0 }, uGrav: { value: o.grav ?? .25 }, uHinge: { value: new T.Vector4(...(o.hinge || [0, 0, 0, 0])) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float sh; attribute float flen; attribute vec3 comb; attribute float jaw; attribute float slit; uniform float uLen, uFreq, uJaw, uGrav; uniform vec4 uHinge; varying float vCut; varying float vSh; varying vec2 vF; varying float vL;`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; vSh = sh; vL = flen; vec3 an = abs(normal);
      vF = (an.x > an.y && an.x > an.z ? position.zy : an.y > an.z ? position.xz : position.xy) * uFreq;
      vec3 dir = normalize(normal + comb * (.35 + sh * .9)); transformed += dir * sh * uLen * flen; transformed.y -= uGrav * sh * sh * uLen * flen;
      vCut = slit * step(.12, uJaw); if (uHinge.z > 0.) { float ja = -jaw * (uJaw * uHinge.z + uHinge.w); vec2 jp = transformed.xy - uHinge.xy; float jc = cos(ja), js = sin(ja); transformed.xy = uHinge.xy + vec2(jc * jp.x - js * jp.y, js * jp.x + jc * jp.y); } else { transformed.y -= jaw * uJaw * 9.; transformed.x -= jaw * uJaw * 3.; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D furMap; varying float vCut; varying float vSh; varying vec2 vF; varying float vL;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (vCut > .3) discard; vec4 fu = texture2D(furMap, vF); float cl = texture2D(furMap, vF * .21).b; float hh = fu.r * (.72 + cl * .5);
      if (vSh > .001) { float a = clamp((hh - vSh * .86) * 7. + .35, 0., 1.); if (a < .34) discard; a = min(1., a * 1.5); diffuseColor.a = a; }
      diffuseColor.rgb *= mix(.58, 1.06, pow(vSh, .7)) * (.88 + fu.g * .2) * (.9 + cl * .18);`);
  };
  m.customProgramCacheKey = () => 'fur'; furMats.push(m); return m;
}
// geo ต้องมี flen, comb, jaw, color; คืนเป็น mesh หลายชั้นในครั้งเดียว
export function shells(geo, n, o) { n = Math.max(4, Math.round(n * Q.fur));
  const g = new T.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  const N = geo.attributes.position.count; if (!g.attributes.flen) g.setAttribute('flen', new T.BufferAttribute(new Float32Array(N).fill(1), 1)); if (!g.attributes.jaw) g.setAttribute('jaw', new T.BufferAttribute(new Float32Array(N), 1));
  if (!g.attributes.slit) g.setAttribute('slit', new T.BufferAttribute(new Float32Array(N), 1)); if (!g.attributes.comb) { const c = new Float32Array(N * 3); for (let i = 0; i < N; i++) c.set(o.comb || [-.3, -.4, 0], i * 3); g.setAttribute('comb', new T.BufferAttribute(c, 3)); }
  if (!g.attributes.color) { const c = new Float32Array(N * 3), k = new T.Color(o.color); for (let i = 0; i < N; i++) c.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); }
  g.setAttribute('sh', new T.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i / (n - 1)), 1)); g.instanceCount = n;
  const m = new T.Mesh(g, furMaterial(o)); m.frustumCulled = false; m.receiveShadow = true; const s = new T.Mesh(geo, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); s.castShadow = true; m.add(s); return m;
}
// ---------- แผงคอเป็นเส้นขน ----------
export function strands(list, W = 1, opt = {}) {
  if (Q.fur < 1 && list.length > 400) { list = list.filter((_, i) => i % 5 < 3); W *= 1.7; } const S = opt.seg || 5, pos = [], idx = [], tt = []; for (let i = 0; i <= S; i++) { const k = i / S; pos.push(-.5 * (1 - k * .86), k, 0, .5 * (1 - k * .86), k, 0); tt.push(k, k); if (i < S) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new T.InstancedBufferGeometry(); g.setIndex(idx); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setAttribute('tk', new T.Float32BufferAttribute(tt, 1));
  const n = list.length, A = new Float32Array(n * 3), D = new Float32Array(n * 3), B = new Float32Array(n * 4), C = new Float32Array(n * 3); list.forEach((s, i) => { A.set(s.p, i * 3); D.set(s.d, i * 3); B.set([s.b[0], s.b[1], s.b[2], s.w * W], i * 4); C.set(s.c, i * 3); });
  g.setAttribute('iA', new T.InstancedBufferAttribute(A, 3)); g.setAttribute('iD', new T.InstancedBufferAttribute(D, 3)); g.setAttribute('iB', new T.InstancedBufferAttribute(B, 4)); g.setAttribute('iC', new T.InstancedBufferAttribute(C, 3)); g.instanceCount = n;
  const m = new T.MeshStandardMaterial({ roughness: opt.rough ?? .62, side: T.DoubleSide, envMapIntensity: .95 }), u = { uSway: { value: V(0, 0, 0) } }; m.userData.u = u;
  const vs = `attribute vec3 iA, iD, iC; attribute vec4 iB; attribute float tk; uniform vec3 uSway; varying vec3 vC; varying float vT;
    vec3 strand(out vec3 nn){ float k = tk; vec3 p = iA + iD * k + iB.xyz * k * k + uSway * k * k * length(iD) * .02; vec3 t = normalize(iD + 2. * iB.xyz * k); vec3 o = normalize(iA - vec3(${(opt.c || [-6, 0, 0]).map(v => v.toFixed(2)).join(', ')})); vec3 s = normalize(cross(t, o)); p += s * position.x * iB.w; nn = normalize(o + s * position.x * .9 + t * .25); return p; }`;
  m.onBeforeCompile = s => { s.uniforms.uSway = u.uSway; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vs).replace('#include <beginnormal_vertex>', 'vec3 nn; vec3 sp = strand(nn); vec3 objectNormal = nn; vC = iC; vT = tk;').replace('#include <begin_vertex>', 'vec3 transformed = sp;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying float vT;').replace('#include <color_fragment>', `diffuseColor.rgb = vC * mix(${(opt.root ?? .3).toFixed(2)}, 1.12, smoothstep(0., .75, vT));`).replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vC * .2 * smoothstep(0., .6, vT);'); };
  m.customProgramCacheKey = () => 'strand' + (opt.c || '') + (opt.root ?? ''); const me = new T.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; return me;
}

// ---------- หัว ----------
const HR = 33;
export const bump = (d, c, w, a) => { const q = d.x * c[0] + d.y * c[1] + d.z * c[2]; return a * Math.exp(-(1 - q) / (w * w)); };
const N3 = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const SC = { muz: N3(1, -.3, 0), mL: N3(1, -.33, .24), mR: N3(1, -.33, -.24), chin: N3(.9, -.68, 0), brL: N3(.86, .44, .4), brR: N3(.86, .44, -.4), eL: N3(.9, .1, .46), eR: N3(.9, .1, -.46), br: N3(1, .12, 0), ckL: N3(.55, -.35, .8), ckR: N3(.55, -.35, -.8) };
function radius(d) { return HR * (1 - .05 * Math.abs(d.y)) + bump(d, SC.muz, .36, 11) + bump(d, SC.mL, .2, 6) + bump(d, SC.mR, .2, 6) + bump(d, SC.chin, .17, 2.4) - bump(d, N3(.8, .62, 0), .34, 3.4) + bump(d, SC.brL, .22, 2.6) + bump(d, SC.brR, .22, 2.6) - bump(d, SC.eL, .19, 5.2) - bump(d, SC.eR, .19, 5.2) + bump(d, SC.br, .2, 5.6) + bump(d, SC.ckL, .35, 2.5) + bump(d, SC.ckR, .35, 2.5); }
function headGeo(pal) {
  const g = new T.SphereGeometry(1, 72, 54), p = g.attributes.position, n = p.count, fl = new Float32Array(n), cb = new Float32Array(n * 3), jw = new Float32Array(n), sl = new Float32Array(n), cl = new Float32Array(n * 3), d = V(), base = new T.Color(pal.face), wht = new T.Color(pal.muzzle), dk = new T.Color(pal.shade), k = new T.Color();
  for (let i = 0; i < n; i++) {
    d.fromBufferAttribute(p, i).normalize(); const r = radius(d), muz = clamp(bump(d, SC.muz, .34, 1.15)), eye = Math.max(bump(d, SC.eL, .17, 1), bump(d, SC.eR, .17, 1)), mouthY = -.40 - Math.abs(d.z) * .28;
    const lip = clamp(1 - Math.abs(d.y / Math.hypot(d.x, d.y, 0.001) - mouthY) / .05) * clamp((d.x - .72) * 8), cleft = clamp(1 - Math.abs(d.z) / .034) * clamp((d.x - .8) * 9) * (d.y < -.12 && d.y > -.44 ? 1 : 0), cut = Math.max(lip, cleft);
    p.setXYZ(i, d.x * (r - cut * 3), d.y * (r - cut * 3), d.z * (r - cut * 3) * .97);
    fl[i] = mix(1, .34, muz) * (1 - eye * .72) * (1 - cut * .8) * mix(1, 1.7, clamp((.35 - d.x) * 1.4)) + bump(d, SC.ckL, .3, .5) + bump(d, SC.ckR, .3, .5); const back = [-.75, d.y * .55 + (d.y > .2 ? .3 : -.35), d.z * .9]; cb.set(back, i * 3);
    const q = (mouthY - d.y / Math.hypot(d.x, d.y, .001)) * 14; jw[i] = clamp(q) * clamp((d.x - .35) * 2.4); sl[i] = q > -.2 && q < .75 && d.x > .77 ? 1 : 0;
    k.copy(base).lerp(wht, clamp(muz * 1.2 + bump(d, SC.chin, .3, .8))); k.lerp(wht, clamp(Math.max(bump(d, N3ck(.88, -.06, .5), .12, 1), bump(d, N3ck(.88, -.06, -.5), .12, 1)) * .6)); k.lerp(dk, clamp(eye * .62 + bump(d, N3ck(.7, .72, 0), .22, .3))); if (cut > .05) k.lerp(new T.Color('#1c1216'), cut * .92); cl.set([k.r, k.g, k.b], i * 3);
  }
  g.computeVertexNormals(); const nn = g.attributes.normal, S = 73; for (let j = 0; j <= 54; j++) { const a = j * S, b = a + 72; const x = V().fromBufferAttribute(nn, a).add(V().fromBufferAttribute(nn, b)).normalize(); nn.setXYZ(a, x.x, x.y, x.z); nn.setXYZ(b, x.x, x.y, x.z); }
  g.setAttribute('flen', new T.BufferAttribute(fl, 1)); g.setAttribute('comb', new T.BufferAttribute(cb, 3)); g.setAttribute('jaw', new T.BufferAttribute(jw, 1)); g.setAttribute('slit', new T.BufferAttribute(sl, 1)); g.setAttribute('color', new T.BufferAttribute(cl, 3)); return g;
}
const N3ck = N3;
export function eyeTexture(iris) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#d9cfca'; x.fillRect(0, 0, 256, 256); const R = 104, g = x.createRadialGradient(128, 128, 20, 128, 128, R); g.addColorStop(0, iris[0]); g.addColorStop(.6, iris[1]); g.addColorStop(.9, iris[2]); g.addColorStop(1, '#120a08'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, R, 0, TAU); x.fill();
  for (let i = 0; i < 220; i++) { const a = rnd() * TAU, r0 = 40 + rnd() * 12, r1 = 60 + rnd() * 38; x.strokeStyle = `rgba(${rnd() < .5 ? '255,225,150' : '60,30,10'},${.12 + rnd() * .22})`; x.lineWidth = 1 + rnd() * 1.6; x.beginPath(); x.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); x.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); x.stroke(); }
  x.fillStyle = '#050304'; x.beginPath(); x.arc(128, 128, 50, 0, TAU); x.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
export function buildHead(pal) {
  const h = new T.Group(), skin = new T.MeshStandardMaterial({ color: pal.lid, roughness: .75 }), face = shells(headGeo(pal), 18, { len: 3.4, freq: .075, grav: .2 }); h.add(face); h.userData.face = face;
  // ปาก ลิ้น เขี้ยว
  const cav = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshStandardMaterial({ color: '#3a0d12', roughness: .5 })); cav.scale.set(17, 10, 19); cav.position.set(23.5, -20, 0); h.add(cav);
  const tongue = new T.Mesh(new T.SphereGeometry(1, 20, 12), new T.MeshPhysicalMaterial({ color: '#c4545c', roughness: .42, clearcoat: .5 })); tongue.scale.set(9, 2.2, 5.4); tongue.position.set(31, -20, 0); h.add(tongue); h.userData.tongue = tongue;
  const ivory = new T.MeshPhysicalMaterial({ color: '#f3ead6', roughness: .28, clearcoat: .6 }), fang = (x, y, z, l, up) => { const f = new T.Mesh(new T.ConeGeometry(1.35, l, 10), ivory); f.position.set(x, y, z); if (!up) f.rotation.z = Math.PI; return f; }; const jaw = new T.Group(); for (const s of [-1, 1]) { h.add(fang(40, -18, s * 6.6, 6)); jaw.add(fang(38.5, -20, s * 5.2, 5, 1)); for (let i = 0; i < 3; i++) h.add(fang(42.5 - i * .3, -16, s * (1.2 + i * 1.6), 2.4)); } h.add(jaw); h.userData.jaw = jaw; const teeth = [cav, tongue, jaw, ...h.children.filter(c => c.material === ivory)]; h.userData.teeth = teeth;
  // จมูก
  const ns = new T.Shape(); ns.moveTo(0, -3.8); ns.bezierCurveTo(-2.2, -2.4, -6.6, .4, -5.8, 2.6); ns.bezierCurveTo(-4.6, 4.2, 4.6, 4.2, 5.8, 2.6); ns.bezierCurveTo(6.6, .4, 2.2, -2.4, 0, -3.8); const ng = new T.ExtrudeGeometry(ns, { depth: 2.4, bevelEnabled: true, bevelSize: 1.3, bevelThickness: 1.9, bevelSegments: 6, curveSegments: 16 });
  const nose = new T.Mesh(ng, new T.MeshPhysicalMaterial({ color: pal.nose, roughness: .42, clearcoat: .45, clearcoatRoughness: .3, normalMap: tex('cloth_n.webp', .09), normalScale: new T.Vector2(.35, .35) })); nose.rotation.y = Math.PI / 2; nose.rotation.order = 'ZYX'; nose.rotation.z = -.0; nose.scale.set(1.16, 1.02, 1); nose.position.set(45.6, -4, 0); h.add(nose); for (const s of [-1, 1]) { const q = new T.Mesh(new T.SphereGeometry(1, 12, 8), new T.MeshStandardMaterial({ color: '#0c0506', roughness: .6 })); q.scale.set(.9, 1.1, 1.5); q.position.set(50.2, -4.4, s * 3.3); h.add(q); }
  // ตา
  const et = eyeTexture(pal.iris); h.userData.eyes = []; for (const s of [-1, 1]) {
    const e = new T.Group(), R = 7.4; e.position.set(26.6, 4.6, s * 13.6); e.rotation.y = -s * .3; const ball = new T.Mesh(new T.SphereGeometry(R, 32, 24), new T.MeshPhysicalMaterial({ map: et, roughness: .16, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.3 })); const uv = ball.geometry.attributes.uv, bp = ball.geometry.attributes.position; for (let i = 0; i < uv.count; i++) { const x = bp.getX(i) / R, y = bp.getY(i) / R, z = bp.getZ(i) / R, a = Math.acos(clamp(x, -1, 1)) / 1.02, l = Math.hypot(y, z) || 1; uv.setXY(i, .5 + z / l * a * .5, .5 + y / l * a * .5); } e.add(ball); et.wrapS = et.wrapT = T.ClampToEdgeWrapping;
    const lidG = new T.SphereGeometry(R * 1.09, 28, 14, 0, TAU, 0, Math.PI / 2), mk = (c, w) => { const g = new T.Group(), l = shells(lidG.clone(), 7, { len: 1.1, freq: .1, color: c, comb: [0, .4, 0], grav: 0 }); g.add(l); const rim = new T.Mesh(new T.TorusGeometry(R * 1.1, .62, 8, 40), new T.MeshStandardMaterial({ color: '#17100f', roughness: .45 })); rim.rotation.x = Math.PI / 2; g.add(rim); return g; };
    const up = mk(pal.face), lo = mk(pal.face); lo.scale.y = -1; e.add(up, lo); h.add(e); h.userData.eyes.push({ e, ball, up, lo, s });
    // คิ้ว
    const bw = []; for (let i = 0; i < 70; i++) { const k = rnd(); bw.push({ p: [31.4 - k * 5 + rnd() * .8, 15.4 + Math.sin(k * 2.6) * 1.9 + rnd() * 1.7, s * (5.5 + k * 14)], d: [-.8, 1 + rnd(), s * (2.6 + rnd() * 1.6)], b: [-.7, -.4, s * .4], w: .8, c: pal.brow }); } const br = strands(bw); h.add(br); h.userData.eyes.at(-1).brow = br;
    // หู
    const eg = new T.SphereGeometry(1, 28, 20), ep = eg.attributes.position; for (let i = 0; i < ep.count; i++) { let x = ep.getX(i), y = ep.getY(i), z = ep.getZ(i); const cup = x > 0 ? -Math.max(0, 1 - (y * y + z * z) * 1.15) * 1.25 : 0; ep.setXYZ(i, x * 4.2 + cup * 4.4, y * 10.5, z * 10); } eg.computeVertexNormals(); const ec = new Float32Array(ep.count * 3), a = new T.Color(pal.mane), b = new T.Color('#e9a9ae'), k = new T.Color(), ef = new Float32Array(ep.count); for (let i = 0; i < ep.count; i++) { const f = ep.getX(i) > -1.5 && Math.hypot(ep.getY(i), ep.getZ(i)) < 7.6 && i < 1e9 && eg.attributes.normal.getX(i) > .1; k.copy(f ? b : a); ec.set([k.r, k.g, k.b], i * 3); ef[i] = f ? .45 : 1.3; } eg.setAttribute('color', new T.BufferAttribute(ec, 3)); eg.setAttribute('flen', new T.BufferAttribute(ef, 1));
    const ear = shells(eg, 14, { len: 3.2, freq: .09, comb: [-.2, .5, 0], grav: 0 }); ear.position.set(3, 32, s * 22); ear.rotation.set(s * .62, -s * .25, 0); h.add(ear); h.userData['ear' + s] = ear;
  }
  // หนวด
  const wk = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) wk.push({ p: [41 - (i % 3) * 1.6, -12 - (i / 3 | 0) * 2.3, s * (8.4 + (i % 3) * 1.2)], d: [2 - (i % 3) * 3, 1.5 - (i / 3 | 0) * 2, s * (15 + rnd() * 6)], b: [-5, -3 - rnd() * 3, s * 2], w: .34, c: [.95, .95, 1] }); h.add(strands(wk));
  // แผงคอ: กระจุกขนจำนวนมากล้อมหน้า
  const m = [], A = new T.Color(pal.mane), B = new T.Color(pal.maneD), W = new T.Color(pal.maneL), q = new T.Color(), CL = []; for (let i = 0; i < 210; i++) { const u = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(1 - u * u); CL.push([u, r * Math.cos(a), r * Math.sin(a), .75 + rnd() * .5, rnd()]); }
  for (let i = 0; i < 12500; i++) {
    let x = rnd() * 1.42 - 1, a = rnd() * TAU, r = Math.sqrt(Math.max(0, 1 - x * x)), y = r * Math.cos(a), z = r * Math.sin(a); const edge = .2 + (y > .55 ? .16 : 0) + (y < -.5 ? .16 : 0) + Math.sin(a * 7) * .04; if (x > edge && rnd() < clamp((x - edge) * 9)) continue; const front = clamp((x + .35) / .7), low = y < -.3 ? 1 : 0; let c = null, bd = 9; for (const k of CL) { const dd = (k[0] - x) ** 2 + (k[1] - y) ** 2 + (k[2] - z) ** 2; if (dd < bd) { bd = dd; c = k; } }
    const L = (mix(15, 22, front) + low * 8) * c[3] * (.8 + rnd() * .35), px = x * HR * .98, py = y * HR * .98, pz = z * HR * .98, pull = .62, tx = c[0] - x, ty = c[1] - y, tz = c[2] - z; q.copy(A).lerp(rnd() < .35 ? W : B, rnd() * .75).lerp(B, c[4] * .25);
    m.push({ p: [px, py, pz], d: [(x * .55 - .28) * L, y * L * .92, z * L * .92], b: [tx * L * pull * 1.6 - L * .2, ty * L * pull * 1.6 - L * (.2 + front * .22), tz * L * pull * 1.6], w: .7 + rnd() * .6, c: [q.r, q.g, q.b] });
  }
  const mane = strands(m); h.add(mane); h.userData.mane = mane; const sc = new T.Mesh(new T.SphereGeometry(44, 20, 14), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sc.position.x = -6; sc.castShadow = true; h.add(sc); const under = new T.Mesh(new T.SphereGeometry(HR * 1.01, 32, 24), new T.MeshStandardMaterial({ color: pal.maneD, roughness: 1 })); under.scale.set(.96, .97, .97); under.position.x = -7; h.add(under); return h;
}

// ---------- ท่อผ้าที่งอได้ (แขน ขา หาง) ----------
export class Tube {
  constructor(mat, rad, seg = 22, ring = 18, uvs = [2, 3]) { this.S = seg; this.R = ring; this.rad = rad; const g = this.g = new T.BufferGeometry(), n = (seg + 1) * (ring + 1), uv = [], ix = []; for (let i = 0; i <= seg; i++) for (let j = 0; j <= ring; j++) { uv.push(j / ring * uvs[0], i / seg * uvs[1]); if (i < seg && j < ring) { const a = i * (ring + 1) + j; ix.push(a, a + 1, a + ring + 1, a + 1, a + ring + 2, a + ring + 1); } } g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); this.mesh = new T.Mesh(g, mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; }
  set(a, b, c, round = .34) { // a→b→c ข้อต่อ b โค้งมน
    const P = this.g.attributes.position.array, Nn = this.g.attributes.normal.array, q = V(), t = V(), u = V(), w = V(), p1 = b.clone().lerp(a, round), p2 = b.clone().lerp(c, round), zz = V(0, 0, 1); let o = 0;
    for (let i = 0; i <= this.S; i++) { const k = i / this.S; if (k < .36) { const s = k / .36; q.lerpVectors(a, p1, s); t.subVectors(b, a); } else if (k > .64) { const s = (k - .64) / .36; q.lerpVectors(p2, c, s); t.subVectors(c, b); } else { const s = (k - .36) / .28, r = 1 - s; q.set(0, 0, 0).addScaledVector(p1, r * r).addScaledVector(b, 2 * r * s).addScaledVector(p2, s * s); t.subVectors(b, p1).multiplyScalar(r).add(w.subVectors(p2, b).multiplyScalar(s)); }
      t.normalize(); u.crossVectors(zz, t); if (u.lengthSq() < .001) u.set(1, 0, 0); u.normalize(); w.crossVectors(t, u); const r = this.rad(k); for (let j = 0; j <= this.R; j++) { const h = j / this.R * TAU, cs = Math.cos(h), sn = Math.sin(h), nx = u.x * cs + w.x * sn, ny = u.y * cs + w.y * sn, nz = u.z * cs + w.z * sn; P[o] = q.x + nx * r; P[o + 1] = q.y + ny * r; P[o + 2] = q.z + nz * r; Nn[o] = nx; Nn[o + 1] = ny; Nn[o + 2] = nz; o += 3; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
export function loft(rows, ring = 40, p = 2.5) { // rows: [y, rx, rz, cx]
  const pos = [], uv = [], ix = []; rows.forEach(([y, rx, rz, cx = 0], i) => { for (let j = 0; j <= ring; j++) { const a = j / ring * TAU, c = Math.cos(a), s = Math.sin(a), f = Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), -1 / p); pos.push(cx + c * f * rx, y, s * f * rz); uv.push(j / ring * 3, y / 34); if (i < rows.length - 1 && j < ring) { const q = i * (ring + 1) + j; ix.push(q, q + ring + 1, q + 1, q + 1, q + ring + 1, q + ring + 2); } } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export const rbox = (x, y, z, r = 1) => { const s = new T.Shape(), a = x / 2 - r, b = y / 2 - r; s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.quadraticCurveTo(a + r, -b - r, a + r, -b); s.lineTo(a + r, b); s.quadraticCurveTo(a + r, b + r, a, b + r); s.lineTo(-a, b + r); s.quadraticCurveTo(-a - r, b + r, -a - r, b); s.lineTo(-a - r, -b); s.quadraticCurveTo(-a - r, -b - r, -a, -b - r); const e = Math.min(r, z / 3) * .7, g = new T.ExtrudeGeometry(s, { depth: z - e * 2, bevelEnabled: true, bevelSize: e * .5, bevelThickness: e, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -z / 2 + e); return g; };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export function screenTex(col) { const c = document.createElement('canvas'); c.width = 128; c.height = 80; const x = c.getContext('2d'); x.fillStyle = '#04101c'; x.fillRect(0, 0, 128, 80); x.strokeStyle = x.fillStyle = col; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 128; i += 2) x.lineTo(i, 40 - (i % 40 > 16 && i % 40 < 26 ? Math.sin((i % 40 - 16) * .63) * 26 : 0)); x.stroke(); for (let i = 0; i < 5; i++) x.fillRect(8 + i * 14, 66, 9, 6); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }

export const PAL = { face: '#e9e2ea', muzzle: '#ffffff', shade: '#9a8fa8', lid: '#cfc6d4', nose: '#5b3a40', mane: '#b3a8cf', maneD: '#5d5380', maneL: '#efe9ff', brow: [.23, .2, .3], iris: ['#f1b24a', '#c8781f', '#5a2c0c'], suit: '#eceae4', trim: '#2356b4', tie: '#163a86', glow: '#5cc8ff', strip: '#3f7fe0' };
export const ikPt = (a, b, l1, l2, dir) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01; if (d > l1 + l2) return [a[0] + dx * l1 / (l1 + l2), a[1] + dy * l1 / (l1 + l2)]; const q = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), r = Math.atan2(dy, dx) + q * dir; return [a[0] + Math.cos(r) * l1, a[1] + Math.sin(r) * l1]; };


// ---------- ผิวหนัง: รูขุมขนหรือเกล็ดจากภาพ ฉายสามแกนตามตัวหุ่น ขยับกรามได้ ----------
export function skinMaterial(o = {}) {
  const m = new T.MeshPhysicalMaterial({ color: o.color || '#fff', vertexColors: !o.flat, roughness: o.rough ?? .52, sheen: o.sheen ?? .5, sheenRoughness: .5, sheenColor: new T.Color(o.sheenC || '#ff9a70'), clearcoat: o.coat || 0, clearcoatRoughness: .4, envMapIntensity: .9 });
  m.userData.u = { uJaw: { value: 0 }, uHinge: { value: new T.Vector4(...(o.hinge || [0, 0, 0, 0])) }, skinMap: { value: tex('skin.png') }, uSk: { value: new T.Vector4(o.freq || .035, o.bump ?? .5, o.scale ? 1 : 0, o.blot ?? .16) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      ${o.flat ? '' : 'attribute float ao, jaw;'} uniform float uJaw; uniform vec4 uHinge; varying vec3 vOp, vOn; varying float vAo;`).replace('#include <begin_vertex>', `vec3 transformed = position; vOp = position; vOn = normal; vAo = ${o.flat ? '1.' : 'ao'};
      ${o.flat ? '' : 'float ja = -jaw * (uJaw * uHinge.z + uHinge.w); vec2 jp = transformed.xy - uHinge.xy; float jc = cos(ja), js = sin(ja); transformed.xy = uHinge.xy + vec2(jc * jp.x - js * jp.y, js * jp.x + jc * jp.y);'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D skinMap; uniform vec4 uSk; varying vec3 vOp, vOn; varying float vAo; float skH(vec3 t, float sc){ return sc > .5 ? t.b : t.r; }
      vec3 skTri(){ vec3 w = pow(abs(vOn), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vOp * uSk.x; return texture2D(skinMap, q.zy).rgb * w.x + texture2D(skinMap, q.xz).rgb * w.y + texture2D(skinMap, q.xy).rgb * w.z; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 sk = skTri(); float skh = skH(sk, uSk.z); diffuseColor.rgb *= mix(vec3(.3, .2, .2), vec3(1.), smoothstep(0., .75, vAo)) * (1. - uSk.w + 2. * uSk.w * sk.g) * mix(1., .72 + .4 * skh, uSk.y * .8);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1), hs = uSk.y * .00625; vec3 gd = sign(dt) * (dFdx(skh) * hs * r1 + dFdy(skh) * hs * r2); normal = normalize(abs(dt) * normal - gd); }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n float cav = smoothstep(.08, .7, vAo); \n#ifdef USE_SHEEN\nmaterial.sheenColor *= cav;\n#endif\n material.specularColor *= mix(.25, 1., cav);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectSpecular *= mix(.2, 1., cav); reflectedLight.indirectDiffuse *= mix(.35, 1., cav);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + (.5 - skh) * .25 * uSk.y, .12, 1.);'); };
  m.customProgramCacheKey = () => 'skin' + !!o.flat; return m;
}
// รวมชิ้นที่ใช้วัสดุเดียวกันในกลุ่มเดียวให้เป็นชิ้นเดียว ลดภาระการ์ดจอ
export function merge(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), by = new Map(), gone = []; group.traverse(o => { if (o !== group && o.isMesh && !o.geometry.isInstancedBufferGeometry && !o.isInstancedMesh && !Array.isArray(o.material) && !o.userData.live && o.material.colorWrite) { let p = o.parent, ok = !o.children.length; while (p && p !== group) { if (p.userData.live) ok = false; p = p.parent; } if (ok) { (by.get(o.material) || by.set(o.material, []).get(o.material)).push(o); } } });
  for (const [m, L] of by) { if (L.length < 2) continue; let n = 0, k = 0; for (const o of L) { n += o.geometry.attributes.position.count; k += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), I = new Uint32Array(k); let a = 0, b = 0; const v = V(), nm = new T.Matrix3();
    for (const o of L) { const g = o.geometry, M = inv.clone().multiply(o.matrixWorld), p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv; nm.getNormalMatrix(M); const flip = M.determinant() < 0; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(P, (a + i) * 3); v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize().toArray(N, (a + i) * 3); if (u) { U[(a + i) * 2] = u.getX(i); U[(a + i) * 2 + 1] = u.getY(i); } } const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i++) { const w = flip ? (i % 3 ? i + (i % 3 === 1 ? 1 : -1) : i) : i; I[b + i] = (g.index ? g.index.getX(w) : w) + a; } a += p.count; b += c; gone.push(o); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(I, 1)); group.add(mesh(g, m)); }
  for (const o of gone) if (by.get(o.material).length > 1) o.removeFromParent(); return group;
}
