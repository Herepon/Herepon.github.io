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
  shot: t => { tone(t, 1500, 900, .05, 'triangle', .05); hiss(t, .05, 4200, 1.2, .05); }, tick: t => tone(t, 2100, 1700, .03, 'triangle', .08), flap: t => { hiss(t, .16, 700, .8, .22); }, ouch: t => { tone(t, 620, 180, .22, 'triangle', .5); hiss(t, .15, 1400, .7, .5); },
  warn: t => { for (let i = 0; i < 3; i++) tone(t + i * .16, 880, 880, .08, 'square', .12); }, launch: t => { hiss(t, .5, 1100, .6, .45); tone(t, 300, 900, .3, 'sawtooth', .1); }, charge: t => tone(t, 120, 520, 1.1, 'sawtooth', .1), beam: t => { tone(t, 180, 90, .7, 'sawtooth', .28); hiss(t, .7, 2400, .6, .35); }, spit: t => { tone(t, 420, 160, .12, 'sine', .22); hiss(t, .06, 1500, 1, .15); },
  coin: (t, n = 0) => { const f = 988 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][n % 8] / 12); tone(t, f, f, .07, 'triangle', .16); tone(t + .05, f * 1.5, f * 1.5, .13, 'sine', .14); },
  flame: t => { [0, 5, 9].forEach((n, i) => tone(t + i * .05, 587 * 2 ** (n / 12), 600 * 2 ** (n / 12), .22, 'sine', .24)); hiss(t, .25, 3200, .8, .16); }, power: t => { [0, 4, 7, 12].forEach((n, i) => tone(t + i * .06, 523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .18, 'triangle', .28)); },
  fly: t => { tone(t, 180, 1400, .7, 'sawtooth', .16); hiss(t, .9, 1800, .6, .35); [0, 4, 7, 12, 16].forEach((n, i) => tone(t + .1 + i * .08, 440 * 2 ** (n / 12), 440 * 2 ** (n / 12), .4, 'triangle', .22)); },
  side: t => hiss(t, .1, 1500, 1, .2), jump: t => tone(t, 260, 560, .13, 'sine', .2), slide: t => hiss(t, .28, 800, .7, .3), land: t => hiss(t, .08, 260, .8, .4), trip: t => { tone(t, 210, 60, .16, 'triangle', .7); hiss(t, .12, 1200, .7, .5); }, roar: t => { tone(t + .1, 140, 62, .55, 'sawtooth', .35); hiss(t + .1, .5, 480, 1.4, .5); },
  smash: t => { hiss(t, .25, 900, .5, .8); tone(t, 170, 40, .2, 'sine', .8); }, crash: t => { hiss(t, .45, 500, .4, 1); tone(t, 130, 28, .5, 'sine', 1); }, gate: t => { for (const [f, v] of [[590, .3], [935, .16], [1480, .1]]) tone(t, f, f * .99, 1.3, 'sine', v); }, ui: t => tone(t, 620, 860, .06, 'triangle', .2),
  best: t => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => tone(t + i * .1, 392 * 2 ** (n / 12), 392 * 2 ** (n / 12), .3, 'triangle', .3)), lose: t => [7, 5, 2, 0].forEach((n, i) => tone(t + i * .16, 220 * 2 ** (n / 12), 215 * 2 ** (n / 12), .4, 'triangle', .3)),
};
// ดนตรี: กลองแขกกับทำนองห้าเสียงแต่งใหม่ เร่งจังหวะตอนเจอบอส
const LEAD = [[0, 4, 7, 0, 9, 0, 7, 4, 7, 0, 9, 12, 0, 9, 7, 0], [12, 0, 14, 0, 16, 14, 12, 9, 0, 9, 12, 0, 7, 0, 0, 0], [9, 0, 9, 7, 4, 0, 2, 4, 7, 0, 4, 2, 0, 2, 4, 0], [2, 0, 4, 7, 9, 0, 12, 0, 14, 12, 9, 7, .01, 0, 0, 0]];
function sched() {
  if (!ac || ac.state !== 'running' || !on || document.hidden) { if (ac) next = Math.max(next, ac.currentTime + .1); return; }
  const fast = mode !== 'menu', sp = 60 / (mode === 'boss' ? 164 : fast ? 142 : 96) / 4;
  while (next < ac.currentTime + .2) {
    const s = beat % 16, bar = (beat / 16 | 0) % 8, t = next, tr = mode === 'boss' ? -4 : 2;
    if (s % 8 === 0 || (fast && (s === 6 || s === 11))) tone(t, 150, 58, .16, 'sine', .9, mus);
    if ([2, 3, 6, 10, 11, 14].includes(s)) tone(t, 420 + (s % 3) * 60, 260, .07, 'triangle', .4, mus); if (s % 4 === 2) hiss(t, .04, 7000, 1, .22, 'highpass', mus); if (fast && s % 8 === 4) hiss(t, .1, 1800, .7, .45, 'bandpass', mus);
    if (s % 4 === 0) tone(t, 3100, 3000, .22, 'sine', .07, mus);                                                    // ฉิ่ง
    if (s % 2 === 0) { const b = [0, 0, -3, -5][bar >> 1] + (s % 8 === 6 ? 7 : 0) + tr; tone(t, 98 * 2 ** (b / 12), 98 * 2 ** (b / 12), sp * 1.6, 'sawtooth', .16, mus); }
    const n = LEAD[(fast ? bar : bar >> 1) % 4][s]; if (n) { const f = 392 * 2 ** ((n + tr) / 12); tone(t, f * .97, f, sp * 1.9, 'square', .1, mus); tone(t, f * 2, f * 2.01, sp * 1.6, 'triangle', .12, mus); }
    next += sp; beat++;
  }
}
return { boot, play(n, a) { if (ac && on && ac.state === 'running') FX[n]?.(ac.currentTime, a); }, music(m) { if (m !== mode) { mode = m; beat = 0; } }, set on(v) { on = v; if (out) out.gain.value = v ? .8 : 0; }, get on() { return on; } };
})();
