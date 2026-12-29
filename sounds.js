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
function creak(from, to) {
  const t = ac.currentTime, len = 0.75;
  const o = tone(from, t, len, 0.13, "sawtooth", to);
  const l = ac.createOscillator(), g = ac.createGain();
  l.frequency.setValueAtTime(17, t); l.frequency.linearRampToValueAtTime(34, t + len);
  g.gain.value = 55; l.connect(g); g.connect(o.frequency); l.start(t); l.stop(t + len);
  noise(t, len, 0.12, 900, 4);
  return t + len;
}
const SYNTH = {
  door() { const e = creak(170, 420); noise(e, 0.12, 0.5, 260); },
  slam() { const e = creak(380, 160); noise(e, 0.2, 1.2, 150); tone(80, e, 0.25, 0.6, "sine", 40); },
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
  cd() { const t = ac.currentTime, f = 620 * (0.88 + Math.random() * 0.26); tone(f, t, 0.035, 0.07, "square"); tone(f * 1.5, t + 0.045, 0.03, 0.045, "square"); noise(t, 0.015, 0.2, 3800, 2); },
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
function playSound(name) {
  if (!ac) return;
  const play = () => { if (FILES[name]) new Audio(FILES[name]).play().catch(() => {}); else if (SYNTH[name]) SYNTH[name](); };
  if (ac.state === "running") return play();
  const asked = Date.now(); ac.resume().then(() => { if (Date.now() - asked < 1000) play(); }).catch(() => {});
}
