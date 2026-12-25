// คนขับ: ตัวจริงมีขนและขยับได้ (รถผู้เล่น) และภาพรอบตัว 24 มุมที่ถ่ายจากตัวจริงไว้ล่วงหน้า (คู่แข่ง) ให้มือถือลื่น
import * as T from './three.js';
import { Fighter } from './chars3d.js';
import { V, Q, clamp, mix } from './kit3d.js';
export const SC = .0125, NA = 24, BOX = 2.9, CY = 1.16, CX = -.58;
//          สะโพก      เอน   หัว  มือหน้า   มือหลัง   เท้าหน้า  เท้าหลัง
export const SIT = [-2, -25, -.1, -.02, 30, 12, 34, 12, 40, -10, 36, -10, 0, 0], CHEER = [-2, -27, -.2, -.2, 14, -46, -4, -46, 40, -10, 36, -10, 0, 0], ONE = [-2, -26, -.1, -.1, 30, 12, 8, -48, 40, -10, 36, -10, 0, 0], CRY = [-2, -23, .5, .5, 20, 26, 22, 26, 40, -10, 36, -10, 0, 0], ROAR = [2, -30, .16, -.3, 34, -26, 6, -34, 40, -10, 36, -10, 0, 0];
export class Driver {
  static async make(id, fur = .6) { const q = Q.fur; Q.fur = fur; const f = await Fighter.make(id); Q.fur = q; return new Driver(id, f); }
  constructor(id, f) { this.id = id; this.f = f; this.g = new T.Group(); this.g.scale.setScalar(SC); this.g.add(f.root); this.v = { p: SIT.slice(), t: 0, size: 1, vis: 0, ex: 'n' }; this.st = { x: 0, y: 0, face: 1, vx: 0 }; this.g.position.set(-.42, .52 - 27 * SC * f.S, 0); this.y0 = this.g.position.y; }
  pose(P, dt, o = {}) { const e = 1 - Math.exp(-(o.k || 12) * dt); for (let i = 0; i < 14; i++) this.v.p[i] = mix(this.v.p[i], P[i], e); this.v.t += dt * 60; this.v.ex = o.ex || 'n'; this.v.vis = o.vis || 0; this.st.vx = o.vx || 0; this.f.update(this.v, this.st, 0); const s = o.steer || 0; this.f.torso.rotation.y += -s * .28; this.f.head.rotation.y += -s * .5; this.f.head.rotation.x += s * .12; this.g.rotation.x = s * .13; }
  dispose() { this.g.removeFromParent(); this.f.dispose(); }
}
const geo = new T.PlaneGeometry(BOX, BOX), tx = {}, ld = new T.TextureLoader();
export const sheet = id => tx[id] ||= new Promise((ok, no) => ld.load(`d/${id}.webp`, t => { t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; ok(t); }, undefined, no));
export const LIT = { value: new T.Color(1, 1, 1) };
export class Card { // คนขับแบบภาพ 24 มุม
  constructor(id, t, o = {}) {
    this.u = { m: { value: t }, c: { value: new T.Vector2() }, lit: LIT, fx: { value: new T.Vector4(0, 0, 0, 0) } }; this.mesh = new T.Mesh(geo, new T.ShaderMaterial({ transparent: !!o.ghost, blending: o.ghost ? T.AdditiveBlending : T.NormalBlending, depthWrite: !o.ghost, side: T.DoubleSide, uniforms: this.u, vertexShader: 'uniform vec2 c; varying vec2 u; void main(){ u = (c + vec2(uv.x, 1. - uv.y)) / vec2(8., 3.); u.y = 1. - u.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform sampler2D m; uniform vec3 lit; uniform vec4 fx; varying vec2 u; void main(){ vec4 t = texture2D(m, u); if (t.a < ${o.ghost ? '.02' : '.42'}) discard; vec3 c = t.rgb / max(t.a, .5) * lit; c += c * c * .35; ${o.ghost ? 'float l = dot(c, vec3(.4, .5, .1)); gl_FragColor = vec4(fx.rgb * (.15 + l * 1.7) * t.a * fx.a, 1.);' : 'c = mix(c, vec3(2.2, 2., 1.8), fx.x); gl_FragColor = vec4(mix(c, fx.yzw, step(.001, fx.y + fx.z + fx.w) * .35), 1.);'} }` })); this.mesh.scale.y = 1; this.h = CY; this.w = V();
  }
  // หันแผ่นเข้าหากล้อง แล้วเลือกมุมที่ตรงกับทิศรถ
  face(cam, yaw) { const p = this.mesh.getWorldPosition(this.w), a = Math.atan2(cam.z - p.z, cam.x - p.x), q = ((a - yaw) / (Math.PI * 2) % 1 + 1) % 1, i = Math.round(q * NA) % NA; this.u.c.value.set(i % 8, i / 8 | 0); return Math.atan2(cam.x - p.x, cam.z - p.z); }
  dispose() { this.mesh.removeFromParent(); this.mesh.material.dispose(); }
}
