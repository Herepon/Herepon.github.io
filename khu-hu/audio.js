// เสียงสังเคราะห์ทั้งหมด ไม่มีไฟล์เสียง แต่ละตัวละครมีเสียงพลังของตัวเอง
const Sound = (() => {
let ac, out, mus, on = true, next = 0, beat = 0, noise;
const N = m => 440 * 2 ** ((m - 69) / 12);
function boot() { if (ac) { if (ac.state !== 'running') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = on ? .8 : 0; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination); mus = ac.createGain(); mus.gain.value = .42; mus.connect(out); noise = ac.createBuffer(1, 32000, 16000); const d = noise.getChannelData(0); for (let i = 0; i < 32000; i++) d[i] = Math.random() * 2 - 1; next = ac.currentTime + .1; setInterval(sched, 90); }
function tone(t, f, len, vol, type = 'sine', f1, dst = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(dst); o.start(t); o.stop(t + len + .03); }
function hiss(t, len, vol, f0, f1, q = 1, type = 'bandpass', dst = out) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * .25); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b).connect(g).connect(dst); s.start(t); s.stop(t + len + .02); }
const wood = (t, m, v, d) => { tone(t, N(m), .5, v, 'sine', 0, d); tone(t, N(m) * 3.93, .09, v * .35, 'sine', 0, d); };   // เสียงระนาด
const LEAD = [67, 0, 0, 72, 74, 0, 76, 0, 79, 0, 76, 74, 72, 0, 0, 0, 69, 0, 0, 72, 74, 0, 72, 0, 67, 0, 69, 0, 72, 0, 0, 0, 76, 0, 0, 79, 81, 0, 79, 0, 76, 0, 74, 72, 74, 0, 0, 0, 72, 0, 74, 0, 76, 0, 72, 0, 69, 67, 69, 72, 72, 0, 0, 0], BASS = [48, 48, 45, 43, 48, 45, 43, 48];
function sched() { if (!on || ac.state !== 'running' || document.hidden) { next = Math.max(next, ac.currentTime + .1); return; } while (next < ac.currentTime + .3) { const i = beat % 64, b = i >> 3; if (LEAD[i]) wood(next, LEAD[i], .1, mus); if (i % 4 === 0) tone(next, N(BASS[b] + (i % 8 ? 7 : 0)), .5, .1, 'triangle', 0, mus); if (i % 8 === 4) hiss(next, .06, .05, 6000, 5000, 1, 'highpass', mus); next += .19; beat++; } }
const FX = {
  tap: t => tone(t, 700, .07, .16, 'triangle'),
  flip: t => { hiss(t, .09, .3, 1800, 4200); tone(t, 520, .06, .08, 'triangle', 760); },
  match: (t, k = 0) => { const b = 72 + [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(8, k)]; [0, 4, 7, 12].forEach((d, i) => wood(t + i * .06, b + d, .32, out)); },
  miss: t => { tone(t, 230, .16, .22, 'triangle', 160); tone(t + .11, 180, .2, .22, 'triangle', 120); }, safe: t => { [90, 86, 93].forEach((m, i) => tone(t + i * .06, N(m), .2, .1)); },
  swap: t => { hiss(t, .5, .3, 500, 1700, 2); tone(t, 300, .45, .08, 'sine', 620); }, lock: t => { [2100, 1500, 2600].forEach((f, i) => tone(t + i * .05, f, .12, .1, 'square')); },
  tick: t => tone(t, 1050, .05, .12, 'square'),
  singh: t => { tone(t, 150, .8, .34, 'sawtooth', 62); tone(t, 97, .85, .3, 'sawtooth', 48); hiss(t, .8, .4, 700, 220); },
  monkey: t => { [0, .1, .2, .34].forEach((d, i) => tone(t + d, 620 + i * 90, .09, .2, 'square', 1150)); },
  garuda: t => { hiss(t, .75, .55, 600, 3800, 2); tone(t + .1, 1900, .45, .13, 'sawtooth', 900); },
  kinnari: t => [84, 88, 91, 96, 93, 100].forEach((m, i) => tone(t + i * .09, N(m), .55, .11)),
  yak: t => { [0, .28].forEach(d => { tone(t + d, 110, .4, .6, 'sine', 34); hiss(t + d, .25, .5, 300, 90, .7, 'lowpass'); }); },
  horse: t => [0, .1, .2, .34, .44, .54].forEach((d, i) => { tone(t + d, i % 3 ? 420 : 300, .06, .3, 'triangle', 170); }),
  fox: t => { for (let i = 0; i < 9; i++) tone(t + i * .055, 480 * 1.12 ** i, .28, .08, 'sine', 700 * 1.12 ** i); },
  kraithong: t => { hiss(t, .3, .5, 1200, 5200, 3); tone(t + .26, 1400, .35, .2, 'square', 420); tone(t + .26, 90, .3, .5, 'sine', 45); },
  chalawan: t => { hiss(t, .5, .4, 260, 900, 1, 'lowpass'); tone(t + .42, 260, .1, .5, 'square', 70); [.55, .63, .71].forEach((d, i) => tone(t + d, 300 + i * 120, .09, .15, 'sine', 700)); },
  thotsakan: t => { for (let i = 0; i < 10; i++) tone(t + i * .05, i % 2 ? 196 : 147, .1, .2, 'sawtooth', 110); [45, 52, 57].forEach(m => tone(t + .5, N(m), .6, .14, 'sawtooth')); },
  win: t => { [72, 76, 79, 84, 79, 84, 88].forEach((m, i) => wood(t + i * .11, m, .34, out)); [60, 64, 67].forEach(m => tone(t + .8, N(m), 1.2, .14, 'triangle')); },
  star: (t, k = 0) => { wood(t, 84 + k * 4, .4, out); tone(t, N(96 + k * 4), .5, .08); },
  lose: t => [67, 64, 60, 55].forEach((m, i) => tone(t + i * .17, N(m), .35, .22, 'triangle')),
};
return { boot, play(k, a) { if (ac && on && ac.state === 'running') FX[k](ac.currentTime + .005, a); }, set(v) { on = v; if (out) out.gain.value = v ? .8 : 0; }, get on() { return on; } };
})();
