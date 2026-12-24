// ตัวละครเคลื่อนไหว: ลูกสิงห์ เพื่อน ๆ บอสยักษ์สามตัว และเงาราชสีห์
import * as T from './three.js';
import { Fighter } from './chars3d.js';
import { V, Q, Tube, skinMaterial, mesh } from './kit3d.js';
import { paint, paintMat, RGB } from './gfx.js';
const { clamp, mix, W, L } = Core, H = Math.PI / 2, ease = (k, dt) => 1 - Math.exp(-k * dt);
// ท่า = [สะโพกx,y, เอน, เงยหัว, มือหน้าx,y, มือหลังx,y, เท้าหน้าx,y, เท้าหลังx,y, หมุนตัว, ลดระดับ]
export const STAND = [0, -52, .08, 0, 26, 2, -16, 16, 12, 0, -14, 0, 0, 0], DASH = [6, -44, .85, -.6, -30, -10, -36, 4, 20, -8, -34, -12, 0, 0], HIT = [-10, -48, -.5, -.3, 34, -30, -30, -28, 30, -12, -20, 0, 0, 0], DOWN = [0, -52, 0, -.05, 24, 34, -22, 30, 14, 0, -12, -6, -1.52, 32], CAST = [4, -50, .22, -.05, 54, -30, 40, -16, 18, 0, -18, 0, 0, 0], ROAR = [-2, -46, -.24, -.5, 34, -46, -34, -46, 24, 0, -24, 0, 0, 0], WIN = [0, -54, -.06, -.2, 26, -62, -24, -60, 13, 0, -13, 0, 0, 0], SWA = [[8, -47, .42, -.2, 56, 10, -26, 6, 24, 0, -24, 0, 0, 0], [8, -47, .42, -.2, -22, 4, 56, 8, 24, 0, -24, 0, 0, 0], [12, -44, .62, -.3, 52, 22, 48, 22, 28, 0, -28, 0, 0, 0]], SWB = [[-4, -52, -.12, 0, 6, -58, 16, 10, 14, 0, -20, 0, 0, 0], [-4, -52, -.12, 0, 20, 10, 6, -58, 14, 0, -20, 0, 0, 0], [-6, -54, -.3, .1, 2, -64, -4, -62, 14, 0, -20, 0, 0, 0]];
export const runP = w => { const c = Math.cos(w), s = Math.sin(w); return [4, -51 - Math.abs(s) * 6 + 3, .3, -.16, -c * 30 + 14, 4 - Math.max(0, -c) * 20, c * 30 + 4, 6 - Math.max(0, c) * 20, 6 + c * 32, Math.min(0, -s * 30 + 3), 2 - c * 32, Math.min(0, s * 30 + 3), 0, 0]; };
export class Actor {
  constructor(f, sc, scene) { this.f = f; this.w = new T.Group(); this.w.scale.setScalar(sc); this.sc = sc; this.w.add(f.root); scene.add(this.w); this.v = { p: STAND.slice(), t: Math.random() * 99, size: 1, vis: 0, ex: 'n' }; this.st = { x: 0, y: 0, face: 1, vx: 0 }; this.ph = 0; this.at = 9; }
  set(x, y, z, a) { this.w.position.set(x, y, z); this.w.rotation.y = -a; }
  pose(P, k, dt) { const e = ease(k, dt); for (let i = 0; i < 14; i++) this.v.p[i] = mix(this.v.p[i], P[i], e); this.v.t += dt * 60; this.f.update(this.v, this.st, 0); }
  dispose() { this.w.removeFromParent(); this.f.dispose(); }
}
export const makeActor = async (id, sc, scene, fur = .7) => { const q = Q.fur; Q.fur = fur; const f = await Fighter.make(id); Q.fur = q; return new Actor(f, sc, scene); };

// ---------- เงาราชสีห์ตอนสิงหนาท ----------
export class Spirit {
  constructor(head, scene) {
    this.g = new T.Group(); this.k = { value: 0 }; const on = []; head.traverse(o => { if (o.isMesh && o.material.colorWrite && o.visible) on.push(o); }); head.updateMatrixWorld(true); const inv = head.matrixWorld.clone().invert(), done = new Map(), gh = m => { if (done.has(m)) return done.get(m); const ud = m.userData; m.userData = {}; const n = m.clone(); m.userData = ud; n.transparent = true; n.blending = T.AdditiveBlending; n.depthWrite = true; n.alphaToCoverage = false; n.fog = false; const ob = m.onBeforeCompile, key = m.customProgramCacheKey(), K = this.k; n.onBeforeCompile = (s, r) => { ob?.call(m, s, r); s.uniforms.gk = K; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float gk;').replace('#include <opaque_fragment>', 'float glm = dot(outgoingLight, vec3(.4, .5, .1)); outgoingLight = mix(vec3(1.5, .5, .06), vec3(2.4, 1.7, .8), smoothstep(.2, 1.7, glm)) * (.04 + glm * .55) * gk; diffuseColor.a = 1.;\n#include <opaque_fragment>'); }; n.customProgramCacheKey = () => 'gh' + key; done.set(m, n); return n; };
    for (const o of on) { const c = new T.Mesh(o.geometry, gh(o.material)); c.frustumCulled = false; c.matrixAutoUpdate = false; c.matrix.multiplyMatrices(inv, o.matrixWorld); c.renderOrder = 4; this.g.add(c); } this.g.visible = false; scene.add(this.g);
  }
  tick(t, x, z) { const on = t >= 0 && t < 1.5; this.g.visible = on; if (!on) return; const k = clamp(t / .35), o = clamp((1.5 - t) / .5); this.k.value = k * o * .95; this.g.position.set(x * .8, 150 + k * 60, z - 150); this.g.rotation.set(0, -H, 0); this.g.scale.setScalar(4.2 * (.7 + .3 * k) + Math.max(0, t - .45) * .9); }
}

// ---------- ลูกชาละวันยักษ์ ----------
export class Croc {
  constructor(f, scene) {
    this.f = f; f.head = f.giant; this.h = f.giant; this.h.visible = true; this.g = new T.Group(); scene.add(this.g); this.g.add(this.h); const sk = skinMaterial({ color: '#4f6f2e', flat: 1, freq: .011, bump: 1, scale: 1, sheen: 0, rough: .36, coat: .5 }); this.body = new Tube(sk, k => 62 * Math.pow(Math.max(0, 1 - k * .97), .72) + 2, 30, 20, [4, 8]); this.body.mesh.frustumCulled = false; scene.add(this.body.mesh); const S = []; for (let i = 0; i < 3; i++) S.push([new T.ConeGeometry(11, 34, 5), ['#2f4a1c', '#a8c05a'], 0, .5, 0, 0, 8, (i - 1) * 24, (i - 1) * .4, 0, -.35, 1, 1 - Math.abs(i - 1) * .25, .6]); const sg = paint(S), sm = paintMat(false); this.sp = Array.from({ length: 11 }, () => { const m = mesh(sg, sm); scene.add(m); return m; }); this.sm = sm; this.v = { ex: 'n' }; this.t = 0; this.scene = scene;
  }
  tick(b, dt, t, dead) {
    const h = this.h, f = this.f; this.t += dt * 60; const vis = !!b && b.y > -.98; this.g.visible = this.body.mesh.visible = vis; for (const s of this.sp) s.visible = vis; if (!vis) return; const leap = b.st === 'leap' && !dead; this.v.ex = dead ? 'ko' : leap || (b.st === 'rest' && b.t > 1 && b.t < 4.6) ? 'atk' : b.fl > .5 ? 'hurt' : 'n'; f.face(this.v, this.t); this.sm.userData.fx.value.x = b.fl * .5;
    const d = V(Math.cos(b.a), 0, Math.sin(b.a)); let P, pit = 0; if (leap) { const D = b.dist / 1050, T0 = b.hp < b.max * .5 ? .8 : .95, k = clamp((b.t - T0) / D, 0, 1.3), at = q => V(b.x0, 0, b.z0).addScaledVector(d, b.dist * q).setY(-190 + Math.sin(clamp(q, -.2, 1.2) * Math.PI) * 330); P = at(k); pit = Math.cos(clamp(k) * Math.PI) * .75; this.body.set(at(k - .035).addScaledVector(d, -30), at(k - .21), at(k - .42), .8); } else { const y = mix(-190, 66, (b.y + 1) / 1.35) - (dead ? dead * dead * 60 : 0) + Math.sin(t * 2.2) * 5; P = V(b.x, y, b.z); pit = dead ? -.3 : .06 + Math.sin(t * 1.6) * .05; const q = P.clone().addScaledVector(d, -36); this.body.set(q, q.clone().addScaledVector(d, -120).setY(y - 8), q.clone().addScaledVector(d, -300).setY(y - 260), .7); }
    this.g.position.copy(P); this.g.rotation.set(0, -b.a, dead ? 0 : 0, 'YXZ'); h.position.set(0, 20, 0); h.rotation.set(leap ? Math.sin(b.t * 12) * .1 : 0, 0, pit, 'YXZ'); const A = this.body.g.attributes.position.array, R = this.body.R + 1, S = this.body.S; this.sp.forEach((s, i) => { const r = Math.min(S - 1, 2 + i * 2.4 | 0); let cx = 0, cy = 0, cz = 0, n = this.body.R; for (let j = 0; j < n; j++) { const q = (r * R + j) * 3; cx += A[q]; cy += A[q + 1]; cz += A[q + 2]; } cx /= n; cy /= n; cz /= n; const rad = 62 * Math.pow(1 - r / S * .97, .72); let c2 = 0, y2 = 0; for (let j = 0; j < n; j++) y2 += A[((r + 1) * R + j) * 3 + 1]; c2 = Math.atan2(cy - y2 / n, 24); s.position.set(cx - Math.sin(c2) * -d.x * 0, cy + rad * .9 * Math.cos(c2), cz); s.position.addScaledVector(d, -rad * .9 * Math.sin(c2)); s.rotation.set(0, -b.a, c2, 'YXZ'); s.scale.setScalar(.45 + rad / 70); });
  }
  dispose() { this.g.removeFromParent(); this.body.mesh.removeFromParent(); this.sp.forEach(s => s.removeFromParent()); this.f.dispose(); }
}

// ---------- ลูกทศกัณฐ์ร่างมหึมา: ยืนอยู่หลังลาน แขนยืดลงมาทุบพื้น ----------
export class Giant {
  constructor(f, scene) { this.f = f; this.a = new Actor(f, 4.1, scene); this.a.w.position.set(0, -215, -L - 190); this.a.w.rotation.y = -H; this.up = 0; for (const g of f.extra) { g.scale.setScalar(1.15); } this.halo = 0; }
  tick(b, fists, dt, t, dead, cast, fx) {
    const f = this.f, A = this.a, w = A.w; if (!b) { w.visible = false; return; } w.visible = true; const rage = b.st === 'rage', ph = b.pn || 0, inn = b.t < 0 ? clamp(1 + b.t / 1.9) : 1, e = 1 - (1 - inn) ** 3; w.position.y = mix(-900, -215, e) + Math.sin(t * 1.1) * 8 - (dead ? dead * dead * 110 : 0); w.position.x = Math.sin(t * .5) * 12 + (dead ? Math.sin(t * 46) * 7 : 0); w.rotation.x = dead ? dead * .1 : 0; A.v.ex = dead ? 'ko' : rage || b.st === 'beams' || b.st === 'spiral' || b.t < 0 ? 'atk' : b.fl > .6 ? 'hurt' : 'win'; const P = STAND.slice(); P[2] = .1 + Math.sin(t * 1.1) * .03 + (b.st === 'slam' ? .12 : 0); P[3] = rage || b.t < 0 ? -.35 + Math.sin(t * 30) * .03 : .16; A.pose(dead ? HIT : P, 6, dt); w.updateMatrixWorld(true);
    // แขนยืดถึงหมัด
    f.arms.forEach(a => { const s = fists.find(q => q.s === -a.s) || fists[0]; const up = rage || b.t < 0 || b.st === 'spiral' || b.st === 'beams'; const hy = s.md === 'home' || !s.md ? (up ? 430 : 215) + Math.sin(t * 1.7 + a.s) * 14 : s.y + 42, hx = s.md === 'home' || !s.md ? s.x * (up ? 1.35 : 1.1) : s.x, hz = s.md === 'home' || !s.md ? -L + (up ? -120 : -40) : s.z; const k = ease(s.md && s.md !== 'home' ? 40 : 7, dt), tg = a.tg ||= V(hx, hy, hz); tg.lerp(V(hx, hy, hz), k); const sh = a.t.g.attributes.position.array; const S = f.torso.localToWorld(V(-1, 38, -s.s * -20 * 1)); const el = S.clone().lerp(tg, .5); el.x += s.s * 90; el.y += 70; const B = f.body, l = p => B.worldToLocal(p.clone()), h = l(tg), E = l(el), q = l(S); a.t.set(q, E, h, .6); a.g.position.copy(h); const dir = h.clone().sub(E).normalize(); a.g.quaternion.setFromUnitVectors(V(1, 0, 0), dir); a.g.scale.setScalar(1.75); if (s.md === 'aim' && fx && Math.random() < .5) fx.add({ x: tg.x + (Math.random() - .5) * 60, y: tg.y + 20, z: tg.z, vy: 60, tile: 9, s: 60, s1: 10, c: RGB('#ff5a1a'), h: 2, life: .3, rot: 0 }); });
    // หกกรที่งอกเพิ่ม
    this.up += ((ph > 0 || dead ? 1 : 0) - this.up) * ease(3, dt); f.extra.forEach((g, i) => { g.visible = this.up > .02; if (!g.visible) return; const s = i % 2 ? 1 : -1, n = i >> 1, a = [.95, .5, .05][n] + Math.sin(t * 1.6 + i) * .09 + (rage ? .3 : 0), d = V(-.25, Math.sin(a), s * Math.cos(a)).normalize(), S = V(-6, 88, s * 17), p = S.addScaledVector(d, 74 * this.up); g.position.copy(p.sub(f.body.position)); g.quaternion.setFromUnitVectors(V(1, 0, 0), d); });
  }
  dispose() { this.a.dispose(); }
}
