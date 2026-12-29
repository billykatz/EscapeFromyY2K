// Every sound here is synthesized. To use your own file instead, name it in config/assets.js.
const FILES = window.SOUNDS || {};
let ac = null, out = null;

/* Safari is strict: audio must start inside a click or key press, and it can be paused again later
   (switching tabs, going full screen, a phone call). So every click and key press checks it. */
function initAudio() {
  if (!ac) {
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {}   // ignore the iPad mute switch
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    out = safari ? ac.createGain() : ac.createDynamicsCompressor();       // Safari's compressor can go silent
    if (safari) out.gain.value = 0.7;
    out.connect(ac.destination);
    const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, ac.sampleRate); b.connect(ac.destination); b.start(0);
    chirp();                                                              // played inside the click itself
  }
  if (ac.state !== "running") ac.resume().catch(() => {});
}
function chirp() { const t = ac.currentTime + 0.02; tone(660, t, 0.12, 0.2, "square"); tone(990, t + 0.13, 0.16, 0.2, "square"); }
let clockAt = 0, clockSeen = 0, ticking = false;
setInterval(() => { if (!ac) return; const t = ac.currentTime; ticking = ac.state === "running" && t > clockAt; if (ticking || !clockSeen) clockSeen = Date.now(); clockAt = t; }, 500);
const soundOK = () => !!ac && ticking;
for (const type of ["pointerdown", "pointerup", "click", "keydown", "touchend"]) addEventListener(type, () => {
  if (!ac) return;
  if (ac.state === "running" && !ticking && Date.now() - clockSeen > 3000) { ac.close().catch(() => {}); ac = null; clockSeen = 0; clockAt = 0; }   // stuck: start over
  initAudio();
}, true);
document.addEventListener("visibilitychange", () => { if (!document.hidden && ac && ac.state !== "running") ac.resume().catch(() => {}); });
function env(at, len, vol) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(vol, at + Math.min(0.02, len / 4));
  g.gain.setValueAtTime(vol, at + len * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, at + len);
  g.connect(out);
  return g;
}
function tone(freq, at, len, vol = 0.15, type = "sine", to) {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
  o.connect(env(at, len, vol));
  o.start(at); o.stop(at + len);
  return o;
}
function noise(at, len, vol, freq, q = 1) {
  const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = b; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  s.connect(f); f.connect(env(at, len, vol));
  s.start(at);
}
// A wooden door creak: a slow, uneven rattle ringing through a few narrow filters
function creak(at, len, from, to, vol) {
  const o = ac.createOscillator(), e = env(at, len, vol); o.type = "sawtooth";
  for (let t = 0; t < len; t += 0.03) o.frequency.setValueAtTime((from + (to - from) * t / len) * (0.9 + Math.random() * 0.2), at + t);
  for (const [f, q, v] of [[520, 9, 1], [1150, 14, 1.1], [2300, 16, 0.7]]) {
    const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = "bandpass"; b.Q.value = q; g.gain.value = v;
    b.frequency.setValueAtTime(f, at); b.frequency.linearRampToValueAtTime(f * (to > from ? 1.25 : 0.8), at + len); o.connect(b); b.connect(g); g.connect(e);
  }
  o.start(at); o.stop(at + len);
}
const latch = (at, vol) => { noise(at, 0.025, vol, 2400, 2); noise(at + 0.012, 0.04, vol, 850, 2); };
// CD drive: a motor that spins up, changes speed now and then, and spins down. Returns a function that stops it.
function whir(len) {
  const t = ac.currentTime + 0.01, up = Math.min(1.8, len / 4), down = Math.min(1, len / 5), end = t + len, all = ac.createGain(), parts = [];
  all.gain.setValueAtTime(0.0001, t); all.gain.linearRampToValueAtTime(0.7, t + up); all.gain.setValueAtTime(0.7, end - down); all.gain.linearRampToValueAtTime(0.0001, end); all.connect(out);
  const speeds = [[0, 0.3], [up, 1]]; for (let s = up + 3; s < len - down - 1.5; s += 3.5) { const v = 0.85 + Math.random() * 0.35; speeds.push([s, speeds.at(-1)[1]], [s + 0.9, v]); }
  speeds.push([len - down, speeds.at(-1)[1]], [len, 0.25]);
  const spin = (param, base) => speeds.forEach(([s, v], i) => i ? param.linearRampToValueAtTime(base * v, t + s) : param.setValueAtTime(base * v, t));
  const motor = (type, f, vol, cut) => { const o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; spin(o.frequency, f); l.frequency.value = cut; g.gain.value = vol; o.connect(l); l.connect(g); g.connect(all); parts.push(o); };
  motor("sawtooth", 118, 0.2, 420); motor("sawtooth", 119.5, 0.16, 420); motor("triangle", 708, 0.05, 2000);
  const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0), f = ac.createBiquadFilter(), g = ac.createGain();
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  n.buffer = b; n.loop = true; f.type = "bandpass"; f.Q.value = 0.9; spin(f.frequency, 1100); g.gain.value = 0.3; n.connect(f); f.connect(g); g.connect(all); parts.push(n);
  const w = ac.createOscillator(), wg = ac.createGain(); spin(w.frequency, 9); wg.gain.value = 0.08; w.connect(wg); wg.connect(g.gain); parts.push(w);   // the disc wobbles
  parts.forEach(p => { p.start(t); p.stop(end); });
  const ctx = ac; return () => { const x = ctx.currentTime; if (x >= end) return; all.gain.cancelScheduledValues(x); all.gain.setTargetAtTime(0, x, 0.06); parts.forEach(p => p.stop(x + 0.4)); };
}
const SYNTH = {
  door() { const t = ac.currentTime + 0.01; latch(t, 0.7); latch(t + 0.09, 0.45); creak(t + 0.13, 0.62, 34, 88, 2.4); },
  slam() { const t = ac.currentTime + 0.01, e = t + 0.36; creak(t, 0.34, 84, 46, 2); noise(e, 0.16, 1.1, 170, 0.8); noise(e, 0.06, 0.8, 700, 0.8); tone(105, e, 0.2, 0.45, "sine", 45); latch(e + 0.07, 0.6); },
  im()   { const t = ac.currentTime; tone(784, t, 0.12, 0.22); tone(1175, t + 0.1, 0.25, 0.22); },
  sent() { tone(620, ac.currentTime, 0.09, 0.14, "triangle"); },
  error(){ const t = ac.currentTime; tone(330, t, 0.5, 0.2, "triangle"); tone(392, t, 0.5, 0.15, "triangle"); tone(233, t, 0.5, 0.2, "triangle"); },
  alarm(){ const t = ac.currentTime; for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 880, t + i * 0.28, 0.27, 0.14, "square"); },
  glitch(){ const t = ac.currentTime; for (let i = 0; i < 16; i++) { tone(80 + Math.random() * 1800, t + i * 0.08, 0.07, 0.09, "square"); if (i % 3 === 0) noise(t + i * 0.08, 0.1, 0.5, 2500); } },
  startup() { const t = ac.currentTime; [262, 392, 523, 659, 784].forEach((f, i) => tone(f, t + i * 0.16, 1.5 - i * 0.12, 0.1, "triangle")); },
  key() { noise(ac.currentTime, 0.03, 0.25, 2600); },
  keySoft() { noise(ac.currentTime, 0.02, 0.06, 1500); },
  ding() { const t = ac.currentTime; tone(880, t, 0.5, 0.18); tone(1320, t, 0.4, 0.08); },
  popup() { tone(500 + Math.random() * 700, ac.currentTime, 0.07, 0.07, "square"); },
  cd(len = 4) { return whir(len); },
  laugh() {
    let t = ac.currentTime;
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 6; i++) {
        const f = 150 - i * 11 + r * 14, g = ac.createBiquadFilter(), g2 = ac.createBiquadFilter(), o = ac.createOscillator();
        g.type = g2.type = "bandpass"; g.frequency.value = 760; g.Q.value = 5; g2.frequency.value = 1200; g2.Q.value = 7;
        o.type = "sawtooth"; o.frequency.setValueAtTime(f * 1.15, t); o.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.2);
        const e = env(t, 0.21, 1.1); o.connect(g); o.connect(g2); g.connect(e); g2.connect(e); o.start(t); o.stop(t + 0.22);
        noise(t - 0.0, 0.05, 0.25, 1400, 1); t += 0.25;
      }
      t += 0.3;
    }
  },
  zap() { const t = ac.currentTime; for (let i = 0; i < 14; i++) { tone(60 + Math.random() * 140, t + i * 0.05, 0.05, 0.3, "sawtooth"); noise(t + i * 0.05, 0.04, 1.2, 3000 + Math.random() * 3000, 1); } },
  hangup() { const t = ac.currentTime; noise(t, 0.08, 1, 400); for (let i = 0; i < 4; i++) { tone(480, t + 0.3 + i * 0.5, 0.25, 0.12); tone(620, t + 0.3 + i * 0.5, 0.25, 0.12); } },
  whoosh() { const t = ac.currentTime; noise(t, 0.8, 0.6, 900, 0.7); tone(900, t, 0.8, 0.1, "sine", 90); },
  ohno() { const t = ac.currentTime; tone(420, t, 0.32, 0.25, "triangle", 520); tone(500, t + 0.42, 0.6, 0.28, "triangle", 210); },
  bomb() { const t = ac.currentTime; noise(t, 2.2, 2.5, 90, 0.4); noise(t, 0.7, 1.4, 700, 0.4); tone(120, t, 1.6, 0.7, "sine", 28); },
  riff() { const t = ac.currentTime; [[110,0,.22],[110,.25,.1],[165,.38,.22],[147,.65,.22],[110,.92,.22],[196,1.2,.3],[165,1.55,.7]].forEach(([f, a, l]) => { tone(f, t + a, l, 0.12, "sawtooth"); tone(f * 1.5, t + a, l, 0.09, "sawtooth"); tone(f * 2, t + a, l, 0.05, "square"); }); },
  crunch() { const t = ac.currentTime; for (let i = 0; i < 6; i++) noise(t + i * 0.045, 0.05, 1.8, 900 + Math.random() * 1800, 1.5); },
  win() { const t = ac.currentTime; [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { tone(f, t + i * 0.17, i === 5 ? 1.2 : 0.16, 0.15, "square"); tone(f / 2, t + i * 0.17, i === 5 ? 1.2 : 0.16, 0.12, "triangle"); }); }
};
// Returns a function that stops the sound early (only the CD drive needs it)
function playSound(name, arg) {
  let stop = null, stopped = false; const quit = () => { stopped = true; stop?.(); };
  if (!ac) return quit;
  const play = () => {
    if (stopped) return;
    if (FILES[name]) { const a = new Audio(FILES[name]); a.loop = name === "cd"; a.play().catch(() => {}); stop = () => a.pause(); } else if (SYNTH[name]) stop = SYNTH[name](arg);
  };
  if (ac.state === "running") { play(); return quit; }
  const asked = Date.now(); ac.resume().then(() => { if (Date.now() - asked < 1000) play(); }).catch(() => {}); return quit;
}
