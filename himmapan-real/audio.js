// เสียงสังเคราะห์ทั้งหมด ไม่มีไฟล์เสียง
const Sound = (() => {
let ac, out, mus, noise, on = true, timer = 0, next = 0, beat = 0, mode = 'menu';
function boot() {
  if (ac) { if (ac.state !== 'running') ac.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
  const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination); out = ac.createGain(); out.gain.value = on ? .8 : 0; out.connect(comp); mus = ac.createGain(); mus.gain.value = .3; mus.connect(out);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  next = ac.currentTime + .1; timer = setInterval(sched, 60);
}
function tone(t, f0, f1, len, type, vol, dst = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(dst); o.start(t); o.stop(t + len + .02); }
function hiss(t, len, freq, q, vol, type = 'bandpass', dst = out) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(g).connect(dst); s.start(t, Math.random() * .6); s.stop(t + len + .02); }
const FX = {
  swing: t => hiss(t, .1, 1500, 1.2, .22), hit1: t => { hiss(t, .06, 2200, .8, .5); tone(t, 260, 80, .08, 'triangle', .5); }, hit2: t => { hiss(t, .09, 1500, .7, .7); tone(t, 210, 55, .13, 'triangle', .8); },
  hit3: t => { hiss(t, .16, 900, .6, .9); tone(t, 170, 36, .24, 'sine', 1); hiss(t, .05, 4000, .6, .5); }, hit5: t => { hiss(t, .5, 500, .4, 1); tone(t, 130, 26, .5, 'sine', 1); hiss(t, .1, 3400, .5, .7); },
  block: t => { tone(t, 520, 300, .09, 'square', .16); hiss(t, .07, 3200, 2, .35); }, jump: t => tone(t, 240, 460, .1, 'sine', .16), land: t => hiss(t, .1, 260, .8, .5), dash: t => hiss(t, .15, 900, .8, .3),
  shot: t => { tone(t, 700, 180, .24, 'sawtooth', .16); hiss(t, .2, 1200, 1, .3); }, roar: t => { tone(t, 150, 70, .5, 'sawtooth', .4); hiss(t, .45, 520, 1.4, .6); }, poof: t => hiss(t, .25, 2600, .6, .35), boom: t => { tone(t, 95, 28, .5, 'sine', 1); hiss(t, .4, 240, .5, .9); },
  crush: t => { for (let i = 0; i < 4; i++) tone(t + i * .03, 1800 - i * 260, 700, .16, 'square', .1); }, sup: t => { tone(t, 90, 900, .6, 'sawtooth', .22); hiss(t, .7, 1800, .6, .3); tone(t + .05, 440, 1320, .5, 'triangle', .25); },
  bell: t => { for (let k = 0; k < 3; k++) for (const [f, v] of [[1180, .3], [1870, .16], [2960, .1]]) tone(t + k * .17, f, f * .99, .7, 'sine', v); }, tick: t => tone(t, 980, 900, .05, 'square', .12), ui: t => tone(t, 620, 860, .06, 'triangle', .2), go: t => { tone(t, 420, 840, .1, 'triangle', .3); tone(t + .09, 840, 1260, .16, 'triangle', .3); },
  win: t => [0, 2, 4, 7, 9, 12].forEach((n, i) => tone(t + i * .1, 392 * 2 ** (n / 12), 392 * 2 ** (n / 12), .4, 'triangle', .3)), lose: t => [7, 5, 2, 0].forEach((n, i) => tone(t + i * .16, 220 * 2 ** (n / 12), 215 * 2 ** (n / 12), .4, 'triangle', .3)),
};
// ดนตรี: กลองแขกกับทำนองห้าเสียงแต่งใหม่ เร่งจังหวะตอนสู้
const LEAD = [[0, 0, 4, 0, 7, 9, 7, 0, 4, 0, 2, 4, 0, 0, 0, 0], [9, 0, 12, 0, 9, 7, 4, 0, 7, 0, 4, 2, 4, 0, 0, 0], [12, 0, 14, 12, 9, 0, 7, 9, 7, 4, 2, 0, 4, 0, 2, 0], [-3, 0, 0, 2, 4, 0, 7, 0, 9, 7, 4, 2, .01, 0, 0, 0]];
function sched() {
  if (!ac || ac.state !== 'running' || !on || document.hidden) { if (ac) next = Math.max(next, ac.currentTime + .1); return; }
  const fast = mode === 'fight' || mode === 'boss', sp = 60 / (fast ? 148 : 104) / 4;
  while (next < ac.currentTime + .2) {
    const s = beat % 16, bar = (beat / 16 | 0) % 8, t = next, tr = mode === 'boss' ? -4 : 0;
    if (s % 8 === 0 || (fast && (s === 6 || s === 11))) tone(t, 150, 58, .16, 'sine', .9, mus);
    if ([2, 3, 6, 10, 11, 14].includes(s)) tone(t, 420 + (s % 3) * 60, 260, .07, 'triangle', .4, mus); if (s % 4 === 2) hiss(t, .04, 7000, 1, .22, 'highpass', mus); if (fast && s % 8 === 4) hiss(t, .1, 1800, .7, .45, 'bandpass', mus);
    if (s % 4 === 0) tone(t, 3100, 3000, .22, 'sine', .07, mus);                                                    // ฉิ่ง
    if (s % 2 === 0) { const b = [0, 0, -3, -5][bar >> 1] + (s % 8 === 6 ? 7 : 0) + tr; tone(t, 98 * 2 ** (b / 12), 98 * 2 ** (b / 12), sp * 1.6, 'sawtooth', .16, mus); }
    const n = LEAD[(fast ? bar : bar >> 1) % 4][s]; if (n) { const f = 392 * 2 ** ((n + tr) / 12); tone(t, f * .97, f, sp * 1.9, 'square', .1, mus); tone(t, f * 2, f * 2.01, sp * 1.6, 'triangle', .12, mus); }
    next += sp; beat++;
  }
}
return { boot, play(n) { if (ac && on && ac.state === 'running') FX[n]?.(ac.currentTime); }, music(m) { if (m !== mode) { mode = m; beat = 0; } }, set on(v) { on = v; if (out) out.gain.value = v ? .8 : 0; }, get on() { return on; } };
})();
