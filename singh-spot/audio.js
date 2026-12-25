// เสียงสังเคราะห์ทั้งหมด ไม่มีไฟล์เสียง
const Sound = (() => {
let ac, out, mus, on = true, next = 0, beat = 0, noise;
const N = m => 440 * 2 ** ((m - 69) / 12);
function boot() { if (ac) { if (ac.state !== 'running') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = on ? .8 : 0; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination); mus = ac.createGain(); mus.gain.value = .5; mus.connect(out); noise = ac.createBuffer(1, 8000, 16000); const d = noise.getChannelData(0); for (let i = 0; i < 8000; i++) d[i] = Math.random() * 2 - 1; next = ac.currentTime + .1; setInterval(sched, 90); }
function tone(t, f, len, vol, type = 'sine', dst = out, f1) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(dst); o.start(t); o.stop(t + len + .03); }
const wood = (t, m, v, d) => { tone(t, N(m), .5, v, 'sine', d); tone(t, N(m) * 3.93, .09, v * .35, 'sine', d); };   // เสียงระนาด
const LEAD = [72, 0, 76, 79, 0, 76, 72, 0, 69, 0, 72, 76, 74, 0, 0, 0, 67, 0, 69, 72, 0, 74, 76, 0, 74, 72, 69, 0, 67, 0, 0, 0, 76, 0, 79, 81, 0, 79, 76, 0, 74, 0, 76, 79, 76, 0, 0, 0, 72, 0, 74, 76, 0, 74, 72, 69, 67, 69, 72, 0, 72, 0, 0, 0], BASS = [48, 45, 43, 48, 48, 45, 43, 48];
function sched() { if (!on || ac.state !== 'running' || document.hidden) { next = Math.max(next, ac.currentTime + .1); return; } while (next < ac.currentTime + .3) { const i = beat % 64, b = i >> 3; if (LEAD[i]) wood(next, LEAD[i], .1, mus); if (i % 4 === 0) tone(next, N(BASS[b] + (i % 8 ? 7 : 0)), .5, .1, 'triangle', mus); if (i % 8 === 4) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = noise; g.gain.setValueAtTime(.022, next); g.gain.exponentialRampToValueAtTime(.0005, next + .06); s.connect(g).connect(mus); s.start(next); s.stop(next + .07); } next += .2; beat++; } }
const FX = {
  tap: t => tone(t, 700, .07, .16, 'triangle'),
  find: (t, k = 0) => { const b = 72 + [0, 2, 4, 7, 9, 12, 14, 16, 19][Math.min(8, k)]; [0, 4, 7].forEach((d, i) => wood(t + i * .06, b + d, .34, out)); },
  miss: t => { tone(t, 210, .22, .3, 'triangle', out, 120); },
  hint: t => { for (let i = 0; i < 5; i++) tone(t + i * .05, 1200 + i * 220, .2, .09); },
  tick: t => tone(t, 1050, .05, .14, 'square'),
  win: t => { [72, 76, 79, 84, 79, 84, 88].forEach((m, i) => wood(t + i * .11, m, .34, out)); [60, 64, 67].forEach(m => tone(t + .8, N(m), 1.2, .14, 'triangle')); },
  star: (t, k = 0) => { wood(t, 84 + k * 4, .4, out); tone(t, N(96 + k * 4), .5, .08); },
  lose: t => [67, 64, 60, 55].forEach((m, i) => tone(t + i * .17, N(m), .35, .22, 'triangle')),
};
return { boot, play(k, a) { if (ac && on && ac.state === 'running') FX[k](ac.currentTime + .005, a); }, set(v) { on = v; if (out) out.gain.value = v ? .8 : 0; }, get on() { return on; } };
})();
