// Every sound is synthesized. To use your own file instead, add it here, for example:
//   const FILES = { door: "sounds/door.mp3" };
const FILES = {};
let ac = null, out = null;

function initAudio() {           // must be called from a click
  if (!ac) {
    ac = new AudioContext();
    out = ac.createDynamicsCompressor();
    out.connect(ac.destination);
  }
  ac.resume();
}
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
  modem() {
    let t = ac.currentTime;
    tone(350, t, 0.8, 0.1); tone(440, t, 0.8, 0.1); t += 0.9;
    const lo = [697, 770, 852, 941], hi = [1209, 1336, 1477];
    for (const [r, c] of [[1,1],[1,1],[1,1],[0,0],[2,2],[2,2],[2,2]]) { tone(lo[r], t, 0.09, 0.12); tone(hi[c], t, 0.09, 0.12); t += 0.13; }
    t += 0.4; tone(2100, t, 0.9, 0.12); t += 1;
    for (let i = 0; i < 14; i++) tone(i % 2 ? 1180 : 980, t + i * 0.06, 0.06, 0.12);
    for (let i = 0; i < 14; i++) tone(i % 2 ? 1850 : 1650, t + 0.3 + i * 0.06, 0.06, 0.1);
    t += 1.2; tone(1800, t, 0.5, 0.1); tone(600, t + 0.2, 0.5, 0.1); t += 0.7;
    noise(t, 2.6, 0.55, 1800, 0.6); tone(1200, t, 1.1, 0.06, "square"); tone(2400, t + 0.6, 1.4, 0.05);
  }
};
function playSound(name) {
  if (!ac) return;
  if (FILES[name]) return void new Audio(FILES[name]).play().catch(() => {});
  if (SYNTH[name]) SYNTH[name]();
}
