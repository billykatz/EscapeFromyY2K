/* Player station. Text, colors, times, art and answers live in config/. */
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const TEAM = Number(Q.get("team")), SPEED = Number(Q.get("speed")) || 1;
const T = Object.fromEntries(Object.entries(TIMING).map(([k, v]) => [k, typeof v === "number" && k !== "popupMaxOnScreen" && k !== "popupsPerClose" ? v / SPEED : v]));
const X = SCRIPT, ME = ANSWERS.teams[TEAM - 1], SAVE = `y2k-${ROOM}-${TEAM}`;
const NAMES = { ceo: X.ceo.name, hunter: X.hunter.name };
const FINALE = 10;
for (const [k, v] of Object.entries(THEME)) document.documentElement.style.setProperty("--" + k, v);
const fill = s => String(s).replace(/\{(\w+)\}/g, (m, k) => ({ team: TEAM, color: ME.color.toLowerCase(), phrase: X.teams[TEAM].yell, mantis: X.teams[TEAM].mantis })[k] ?? m);
const el = (tag, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const copy = o => JSON.parse(JSON.stringify(o));

/* ---------- saved progress ---------- */
const blank = () => ({ step: 1, ready: false, flags: {}, logs: { ceo: [], hunter: [] }, base: { ceo: [], hunter: [] }, began: 0, attempt: "", tail: [] });
let S = blank(), powered = false;
try { S = { ...S, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch {}
let reportT;
function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch {} clearTimeout(reportT); reportT = setTimeout(report, 150); }
function tail(who, me, text) { S.tail.push({ who, me, text }); S.tail = S.tail.slice(-20); save(); }

/* ---------- time: anything waiting is dropped when the step changes ---------- */
let epoch = 0, imQ = Promise.resolve(), sayQ = Promise.resolve();
const wait = ms => { const e = epoch; return new Promise(r => setTimeout(() => e === epoch && r(), ms)); };

/* ---------- screen and windows ---------- */
const screenEl = $("screen"); let scale = 1, z = 10;
function fit() {
  scale = innerHeight / 720; if (innerWidth / scale < 1000) scale = innerWidth / 1000;
  screenEl.style.width = innerWidth / scale + "px"; screenEl.style.height = innerHeight / scale + "px"; screenEl.style.transform = `scale(${scale})`;
}
addEventListener("resize", fit); fit();
const W = () => innerWidth / scale, H = () => innerHeight / scale;
const wins = new Map();
function front(w) {
  document.querySelectorAll(".win").forEach(x => x.classList.toggle("front", x === w));
  w.style.zIndex = (w.dataset.top || (S.step === 7 && w.dataset.chat) ? 6000 : w.classList.contains("popup") ? 3000 : 0) + ++z; tabs();
}
function closeWin(id) { const w = wins.get(id); if (!w) return; wins.delete(id); w.remove(); w.gone?.(); tabs(); }
function tabs() {
  $("tabs").replaceChildren(...[...wins.values()].filter(w => !w.classList.contains("popup")).map(w => {
    const b = el("button", w.classList.contains("front") ? "on" : "", w.dataset.title); b.onclick = () => front(w); return b; }));
}
function win(id, title, { x, y, w = 460, h, close = true, cls = "", top = false, resize = false } = {}) {
  if (wins.has(id)) { const o = wins.get(id); front(o); return null; }
  const e = el("section", "win " + cls), bar = el("div", "bar"), body = el("div", "body");
  bar.append(el("span", "", title)); e.append(bar, body); e.dataset.title = title; if (top) e.dataset.top = 1;
  e.style.width = w + "px"; if (h) e.style.height = h + "px";
  e.style.left = (x ?? (W() - w) / 2) + "px"; e.style.top = (y ?? Math.max(20, (H() - (h || 260)) / 2 - 40)) + "px";
  if (close) { const b = el("button", "", "×"); b.setAttribute("aria-label", "Close"); b.onclick = () => closeWin(id); bar.append(b); }
  e.addEventListener("pointerdown", () => { if (!e.classList.contains("front")) front(e); });
  bar.addEventListener("pointerdown", ev => {
    if (ev.target.closest("button")) return;
    const r = e.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top; bar.setPointerCapture(ev.pointerId);
    bar.onpointermove = m => { e.style.left = (Math.max(0, Math.min(m.clientX, innerWidth)) - dx) / scale + "px"; e.style.top = Math.max(0, Math.min(m.clientY, innerHeight - 60) - dy) / scale + "px"; };
    bar.onpointerup = bar.onpointercancel = () => bar.onpointermove = null;
  });
  if (resize) {
    const g = el("div", "grip"); e.append(g); e.classList.add("sized");
    g.addEventListener("pointerdown", ev => {
      ev.preventDefault(); g.setPointerCapture(ev.pointerId); const sx = ev.clientX, sy = ev.clientY, sw = e.offsetWidth, sh = e.offsetHeight;
      g.onpointermove = m => { e.style.width = Math.max(340, Math.min(W() - e.offsetLeft, sw + (m.clientX - sx) / scale)) + "px"; e.style.height = Math.max(260, Math.min(H() - 38 - e.offsetTop, sh + (m.clientY - sy) / scale)) + "px"; };
      g.onpointerup = g.onpointercancel = () => g.onpointermove = null;
    });
  }
  $("windows").append(e); wins.set(id, e); front(e); return body;
}
function icon(img, name, open, cls = "") {
  const b = el("button", "icon " + cls), i = el("img"); i.src = img; i.alt = ""; b.append(i, el("span", "", name));
  b.ondblclick = open; b.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); open(); } }; return b;
}
function drawIcons() {
  const list = [icon(IMAGES.fileSystem, "File System", openFileSystem), icon(IMAGES.chat, "Buddy Chat", openBuddies), icon(IMAGES.mine, "Minesweeper", openMines)];
  list[0].id = "fsicon";
  if (S.step === 2 && S.flags.cd) list.push(icon(IMAGES.cd, X.cd.icon, () => goTo(3), "cd"));
  $("icons").replaceChildren(...list);
}
function dialog(id, title, text) {
  const b = win(id, title, { w: 380, top: true }); if (!b) return;
  b.classList.add("pad"); b.append(el("div", "", text)); const ok = el("button", "", "OK"); ok.style.alignSelf = "center"; ok.onclick = () => closeWin(id); b.append(ok);
}

/* ---------- Mr. Staples and the Bug ---------- */
let idle = null, skip = () => {};
$("bubble").onclick = e => { if (!e.target.closest("button")) skip(); };
function showAsst(who) {
  const bug = who !== "staples"; $("asst").hidden = false; $("asst").classList.toggle("bug", bug);
  $("bimg").src = IMAGES[who]; $("bimg").className = who === "bugAngry" ? "angry" : ""; $("bopts").replaceChildren();
}
const hideAsst = () => { $("asst").hidden = true; };
function say(who, lines, manual = false) {
  return sayQ = sayQ.then(async () => {
    showAsst(who);
    for (const [i, raw] of lines.entries()) {
      const text = fill(raw); tail(who === "staples" ? "staples" : "bug", false, text); $("bopts").replaceChildren();
      let skipped = false; skip = () => { skipped = true; };
      for (let n = 0; n < text.length && !skipped; n += 2) { $("btext").textContent = text.slice(0, n); if (n % 6 === 0) playSound(who === "staples" ? "keySoft" : "key"); await wait(T.typewriterPerLetter * 2); }
      $("btext").textContent = text;
      const next = new Promise(r => skip = r);
      if (manual) { const b = el("button", "", i < lines.length - 1 ? "Next" : "OK"); b.onclick = () => skip(); $("bopts").replaceChildren(b); await next; }
      else await Promise.race([next, wait(T.bubbleReadBase + text.length * T.bubbleReadPerLetter)]);
    }
    skip = () => {}; idle ? idle() : hideAsst();
  });
}
function staplesMenu() {
  const f = S.flags, asked = f.asked || {}, bug = X.staples.options.find(o => o.id === "bug");
  showAsst("staples"); $("btext").textContent = f.cd ? X.staples.cdRight : f.tried ? X.staples.cdWrong : asked.bug ? X.staples.cdMenu : X.staples.menu;
  if (f.cd) return;
  const add = (label, lines, id) => { const b = el("button", "", label); b.onclick = () => { if (id) { f.asked = { ...asked, [id]: true }; save(); } say("staples", lines, true); }; $("bopts").append(b); };
  if (asked.bug || f.tried) add(X.staples.whichCD, bug.lines.slice(-1));
  if (!f.tried) X.staples.options.filter(o => !asked[o.id]).forEach(o => add(o.label, o.lines, o.id));   // each question can be asked once
}

/* ---------- chat ---------- */
let on = { ceo: false, hunter: false }, choices = null;
function openBuddies() {
  const b = win("buddies", "Buddy List", { x: W() - 250, y: 14, w: 236, h: 240 }); if (b) { b.append(el("div", "buddy in")); buddies(); }
}
function buddies() {
  const box = wins.get("buddies")?.querySelector(".buddy"); if (!box) return;
  const who = Object.keys(NAMES), up = who.filter(k => on[k]);
  box.replaceChildren(el("b", "", `Buddies (${up.length}/4)`), ...up.map(k => { const b = el("button", "", NAMES[k]); b.onclick = () => openChat(k); return b; }),
    el("b", "", "Offline"), ...who.filter(k => !on[k] && S.step > 3).map(k => el("i", "", NAMES[k])), el("i", "", "GaryFromIT"), el("i", "", "WarehouseDave"));
}
function sign(who, up) { if (on[who] === up) return; on[who] = up; playSound(up ? "door" : "slam"); add(who, "sys", `${NAMES[who]} has signed ${up ? "on" : "off"}.`); buddies(); }
function openChat(who) {
  const b = win("chat-" + who, `${NAMES[who]} - Instant Message`, { x: who === "ceo" ? 140 : 172, y: who === "ceo" ? 14 : 58, w: 600, h: 572, resize: true });
  if (b) {
    wins.get("chat-" + who).dataset.chat = 1; front(wins.get("chat-" + who));
    const log = el("div", "log in"), form = el("form", "row"), input = el("input"), btn = el("button", "", "Send");
    input.maxLength = 300; input.autocomplete = "off"; input.setAttribute("aria-label", "Message"); form.append(input, btn);
    b.append(log, el("div", "typing"), el("div", "choices"), form);
    form.onsubmit = e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ""; playerSays(who, t); };
    S.logs[who].forEach(m => draw(who, m)); drawChoices();
  }
  if (!powered) return; const input = wins.get("chat-" + who).querySelector("input"); if (document.activeElement?.tagName !== "INPUT") input.focus();
}
function draw(who, m) {
  const log = wins.get("chat-" + who)?.querySelector(".log"); if (!log) return; const d = el("div");
  if (m.k === "sys") d.append(el("i", "", m.t)); else d.append(el("b", m.k === "me" ? "me" : who, (m.k === "me" ? X.playerName : NAMES[who]) + ": "), m.t);
  log.append(d); log.scrollTop = 1e9;
}
function add(who, k, t) { const m = { k, t }; S.logs[who].push(m); S.logs[who] = S.logs[who].slice(-60); draw(who, m); if (k !== "sys") tail(who, k === "me", t); else save(); }
const typing = (who, up) => { const t = wins.get("chat-" + who)?.querySelector(".typing"); if (t) t.textContent = up ? `${NAMES[who]} is typing...` : ""; };
function deliver(who, text) { sign(who, true); if (S.step !== 6 || !wins.has("chat-" + who)) openChat(who); typing(who, false); add(who, who, fill(text)); playSound("im"); }
function im(who, lines) {
  return imQ = imQ.then(async () => {
    sign(who, true); if (!wins.has("chat-" + who)) openChat(who);
    for (const l of lines) { typing(who, true); await wait(Math.min(T.chatTypingMax, T.chatTypingBase + l.length * T.chatTypingPerLetter)); deliver(who, l); await wait(T.chatGap); }
  });
}
function drawChoices() {
  for (const who of Object.keys(NAMES)) {
    const w = wins.get("chat-" + who); if (!w) continue; const mine = choices?.who === who ? choices : null;
    w.querySelector(".choices").replaceChildren(...(mine ? mine.options : []).map(o => { const b = el("button", "", o.say); b.onclick = () => { choices = null; drawChoices(); playerSays(who, o.say); mine.pick(o); }; return b; }));
    w.querySelector(".log").scrollTop = 1e9;
  }
}
// Shows reply buttons in a chat and waits for the team to click one
const ask = (who, options) => new Promise(pick => { choices = { who, pick, options: options.map(o => typeof o === "string" ? { say: o } : o) }; openChat(who); drawChoices(); });
async function converse(who, items) {
  let lines = []; const flush = async () => { if (lines.length) await im(who, lines); lines = []; };
  for (const i of items) { if (typeof i === "string") lines.push(i); else { await flush(); await ask(who, i.options); } }
  await flush();
}
function playerSays(who, t) {
  add(who, "me", t); playSound("sent");
  if (S.step === 5 && looksLikePassword(t)) { S.attempt = t + " (typed in chat)"; save(); im(who, X.wrongBox).then(() => { if (who === "ceo") setTimeout(() => sign("ceo", false), T.chatGap * 2); }); return; }
  if (who === "hunter" && S.step === 4 && !S.flags.solved) {
    const got = readRegisters(t); if (!got) return;
    S.attempt = got; save();
    if (got === ME.registers) { S.flags.solved = true; goTo(5); } else im("hunter", X.hunter.registersWrong);
  }
}
// The folder letters in any order, or one long word made only of those letters
function looksLikePassword(t) {
  const sort = x => [...x].sort().join(""), pw = ANSWERS.folderPassword.replace(/[^a-z]/g, ""), raw = t.toLowerCase().trim(), bare = raw.replace(/[^a-z]/g, "");
  return sort(bare) === sort(pw) || bare.includes(pw) || bare.includes(ANSWERS.folderDecoy.replace(/[^a-z]/g, "")) || (!/\s/.test(raw) && bare.length >= 8 && [...bare].every(c => pw.includes(c)));
}
// Understands BDAC, "b d a c", "1B 2D 3A 4C", "1=b, 2=d..." and "B1 D2 A3 C4"
function readRegisters(t) {
  t = t.toUpperCase(); const bare = t.replace(/[^A-Z]/g, "");
  let p = /^[^A-Z0-9]*[ABCD]\W*[1-4]/.test(t) ? [...t.matchAll(/(?<![A-Z])([ABCD])\W*([1-4])/g)].map(m => [m[2], m[1]])
    : [...t.matchAll(/([1-4])?[^A-Z0-9]*(?:IS|TO|GOES TO)?[^A-Z0-9]*(?<![A-Z])([ABCD])(?![A-Z])/g)].map(m => [m[1], m[2]]);
  if (p.length === 4) { if (p.every(q => q[0])) p.sort((a, b) => a[0] - b[0]); return p.map(q => q[1]).join(""); }
  return /^[ABCD]{4}$/.test(bare) ? bare : null;
}

/* ---------- big effects ---------- */
async function glitch(ms = T.glitch) { playSound("glitch"); screenEl.classList.add("glitch"); setTimeout(() => screenEl.classList.remove("glitch"), ms); await wait(ms); }
async function face(text, ms) { $("full").style.fontSize = ""; $("full").textContent = text; $("full").hidden = false; await wait(ms); $("full").hidden = true; }
function shock() { playSound("zap"); const d = el("div", "zap"); $("fx").append(d); setTimeout(() => d.remove(), 900); im("hunter", X.hunter.shock); }
async function flyToFolder() {
  const from = $("bimg").getBoundingClientRect(), to = $("fsicon").getBoundingClientRect(), i = el("img", "fly"); i.src = IMAGES.bugAngry;
  i.style.left = from.left / scale + "px"; i.style.top = from.top / scale + "px"; i.style.transitionDuration = T.bugIntoFolder + "ms"; hideAsst(); $("fx").append(i); playSound("whoosh");
  void i.offsetWidth; Object.assign(i.style, { left: to.left / scale + 44 + "px", top: to.top / scale + 18 + "px", height: "8px", transform: "rotate(720deg)" });
  await wait(T.bugIntoFolder); i.remove();
}
let popN = 0, loud = 0;
function popup(quiet) {
  const all = [...wins].filter(([k]) => k.startsWith("pop")); if (all.length >= T.popupMaxOnScreen) closeWin(all[0][0]);
  const id = "pop" + ++popN, w = 230 + Math.random() * 130, h = w * 0.78 + 30, focus = document.activeElement, was = document.querySelector(".win.front:not(.popup)");
  const b = win(id, X.popupTitles[popN % X.popupTitles.length], { w, h, x: Math.random() * (W() - w), y: Math.random() * (H() - h - 40), cls: "popup" });
  const i = el("img", "pic"); i.src = IMAGES.sexyBugs[popN % IMAGES.sexyBugs.length]; i.alt = ""; b.append(i);
  wins.get(id).querySelector(".bar button").onclick = () => { closeWin(id); for (let n = 0; n < T.popupsPerClose; n++) popup(); };
  if (was) front(was); if (focus?.isConnected) focus.focus(); if (!quiet) playSound("popup");
}
async function flood() { loud = 0; const e = epoch; while (e === epoch) { if ([...wins.keys()].filter(k => k.startsWith("pop")).length < T.popupMaxOnScreen) popup(loud++ > 45); await wait(T.popupEvery); } }

/* ---------- File System ---------- */
function openFileSystem() {
  if (S.step < 5) { playSound("error"); return dialog("busy", "File System", "The File System is being digitized. Please try again later."); }
  if (S.step > 5) return openFolder("File System", FILES_TREE);
  if (!S.ready) return;
  const b = win("pw", X.denied.title, { w: 400, x: Math.min(790, W() - 410), y: 280 }); playSound("error"); if (!b) return;
  b.classList.add("pad"); const f = el("form", "row"), i = el("input"), e = el("div", "err"); i.autocomplete = "off"; i.maxLength = 40; i.setAttribute("aria-label", "Password"); f.append(i, el("button", "", "OK"));
  b.append(el("div", "", X.denied.text), f, e); i.focus();
  f.onsubmit = ev => {
    ev.preventDefault(); const t = i.value.replace(/\s/g, "").toLowerCase(); if (!t) return; S.attempt = t; save(); i.select();
    if (t === ANSWERS.folderPassword) return goTo(6);
    playSound("error"); e.textContent = X.denied.title; say("bugAngry", t === ANSWERS.folderDecoy ? X.bugDecoy : X.bugWrong);
  };
  if (!S.flags.denied) { S.flags.denied = true; save(); say("bug", X.bugDenied); im("hunter", X.hunter.denied); }
}
let folderN = 0;
function openFolder(name, items) {
  const b = win("dir-" + name, name, { x: Math.min(640, W() - 640) + folderN % 5 * 30, y: 30 + folderN++ % 5 * 34, w: 500, h: 370 }); if (!b) return;
  const g = el("div", "files in"); b.append(g);
  g.append(...items.map(f => { const n = f.name === "SECRET" ? ANSWERS.t9FileName : f.name;
    return icon(f.items ? IMAGES.folder : f.app === "mines" ? IMAGES.mine : f.app ? IMAGES.chat : f.picture != null ? IMAGES.picture : IMAGES.document, n, () => openFile(f, n)); }));
}
function openFile(f, n) {
  if (f.items) return openFolder(n, f.items);
  if (f.app) return f.app === "mines" ? openMines() : openBuddies();
  if (f.picture != null) {
    const b = win("pic-" + n, n, { w: 460, h: 390, x: Math.min(700, W() - 470) }); if (b) { const i = el("img", "pic"); i.src = IMAGES.sexyBugs[f.picture]; i.alt = n; b.append(i); }
    if (!S.flags.pic) { S.flags.pic = true; save(); im("hunter", X.hunter.picture); } return;
  }
  if (f.text === "SECRET") return S.step === 6 ? goTo(7) : note();
  const b = win("doc-" + n, n + " - Notepad", { w: 480, h: 320, x: Math.min(660, W() - 490) }); if (b) b.append(el("pre", "note in", f.text));
}
function note() { const b = win("note", ANSWERS.t9FileName + " - Notepad", { x: Math.min(790, W() - 390), y: 50, w: 380, h: 590 }); if (b) b.append(el("pre", "note in", ANSWERS.t9Code.split(" / ").join("\n").replace(/([.])\n/g, "$1\n\n"))); }
function openMines() {
  const b = win("mines", "Minesweeper", { w: 300 }); if (!b) return; const N = 9, M = 10, g = el("div", "mines"), msg = el("div"), re = el("button", "", "New game");
  msg.style.textAlign = "center"; re.style.margin = "4px auto 8px"; b.append(msg, g, re); let bombs, over, left;
  const around = i => { const r = i / N | 0, c = i % N, o = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if ((x || y) && r + y >= 0 && r + y < N && c + x >= 0 && c + x < N) o.push((r + y) * N + c + x); return o; };
  const open = i => { const q = g.children[i]; if (over || q.classList.contains("open") || q.textContent === "⚑") return;
    if (!bombs) { bombs = new Set(); while (bombs.size < M) { const k = Math.random() * N * N | 0; if (k !== i) bombs.add(k); } }
    if (bombs.has(i)) { over = true; bombs.forEach(k => g.children[k].textContent = "✹"); msg.textContent = "Boom."; return playSound("error"); }
    q.classList.add("open"); const n = around(i).filter(k => bombs.has(k)).length; q.textContent = n || ""; if (!n) around(i).forEach(open); if (--left === 0) { over = true; msg.textContent = "You win! The bug remains."; } };
  (re.onclick = () => { bombs = null; over = false; left = N * N - M; msg.textContent = "Right-click to flag"; g.replaceChildren(...Array.from({ length: N * N }, (_, i) => { const q = el("button"); q.onclick = () => open(i); q.oncontextmenu = e => { e.preventDefault(); if (!over && !q.classList.contains("open")) q.textContent = q.textContent ? "" : "⚑"; }; return q; })); })();
}

/* ---------- login with the shifted keyboard ---------- */
const ROWS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
function shifted(ch) { const n = ROWS.findIndex(r => r.includes(ch.toLowerCase())); if (n < 0) return null; const r = ROWS[n], k = r[(r.indexOf(ch.toLowerCase()) + (ANSWERS.keyboardShift[n] === "left" ? 1 : r.length - 1)) % r.length]; return ch === ch.toLowerCase() ? k : k.toUpperCase(); }
function login() {
  const b = win("login", X.login.title, { w: 460, close: false, y: 170 }); b.classList.add("pad");
  const h = el("div", "", X.company); h.style.cssText = "font:bold 26px var(--chatFont)";
  const u = el("input"); u.value = fill(X.login.user); u.readOnly = true; u.tabIndex = -1; u.setAttribute("aria-label", "User name");
  const f = el("form", "row"), i = el("input"), eye = el("button", "", "👁"), msg = el("div", "err"); eye.type = "button"; eye.setAttribute("aria-label", "Show password"); i.setAttribute("aria-label", "Password");
  i.autocomplete = "off"; i.spellcheck = false; i.style.webkitTextSecurity = "disc"; i.onpaste = i.ondrop = e => e.preventDefault();
  eye.onclick = () => { const hid = i.style.webkitTextSecurity === "disc"; i.style.webkitTextSecurity = hid ? "none" : "disc"; eye.classList.toggle("on", hid); i.focus(); };
  i.onkeydown = e => { if (!S.began && e.key.length === 1) { S.began = Date.now(); save(); } if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return; const c = shifted(e.key); if (!c) return; e.preventDefault(); i.setRangeText(c, i.selectionStart, i.selectionEnd, "end"); };
  f.append(i, eye, el("button", "", "Log in")); b.append(h, el("div", "", "User name"), u, el("div", "", "Password"), f, msg); i.focus();
  f.onsubmit = async e => {
    e.preventDefault(); const t = i.value.trim(); if (!t || i.disabled) return; S.attempt = t; save();
    if (t !== ANSWERS.loginPassword) { msg.textContent = X.login.wrong; return playSound("error"); }
    i.disabled = true; msg.style.color = "#006400"; msg.textContent = X.login.right; playSound("startup"); await wait(T.loginSuccess); goTo(2);
  };
}

/* ---------- CD drive ---------- */
async function loadCD(right) {
  if (S.flags.loading) return; S.flags.loading = S.flags.tried = true; idle = null; hideAsst(); sayQ = Promise.resolve(); epoch++;
  const b = win("cd", X.cd.title, { w: 420, close: false }); b.classList.add("pad"); const i = el("img", "spin"), p = el("div", "prog in"), pct = el("div"); i.src = IMAGES.cd; i.alt = "";
  for (let n = 0; n < 20; n++) p.append(el("i")); const stat = el("div", "cdstat"); b.append(i, el("div", "", X.cd.reading), p, pct, stat);
  const total = right ? T.cdLoading : T.cdLoadingWrong, e = epoch, mix = [...X.cd.status].sort(() => Math.random() - 0.5); let m = 0;
  const flash = setInterval(() => { if (e !== epoch) return clearInterval(flash); stat.textContent = mix[m++ % mix.length]; }, T.cdStatusEvery); stat.textContent = mix[m++];
  const drive = setInterval(() => e === epoch ? playSound("cd") : clearInterval(drive), TIMING.cdSoundEvery);
  for (let n = 0; n < 20; n++) { pct.textContent = n * 5 + "%"; await wait(total / 20); p.children[n].style.visibility = "visible"; }
  clearInterval(flash); clearInterval(drive); closeWin("cd"); S.flags.loading = false; if (right) S.flags.cd = true; save(); drawIcons(); playSound(right ? "ding" : "error"); idle = staplesMenu; say("staples", [right ? X.staples.cdRight : X.staples.cdWrong]);
}

/* ---------- the steps ---------- */
const chats = () => { if (S.logs.hunter.length) openChat("hunter"); };
const done = () => { S.ready = true; save(); };
const STEPS = {
  1() { login(); done(); },
  async 2(resume) { S.began ||= Date.now(); idle = staplesMenu; done(); if (resume) return staplesMenu(); say("staples", X.staples.hello); },
  async 3(resume) {
    if (!resume) {
      const b = win("scan", X.scan.title, { w: 620, h: 400, close: false }), s = el("div", "scan"); b.append(s);
      const lines = async (l, c) => { for (const t of l) { const d = el("div", c, t); s.append(d); playSound("keySoft"); for (let n = 0; n < 3; n++) { await wait(T.scanLine / 4); d.textContent += "."; } await wait(T.scanLine / 4); } };
      await lines(X.scan.good); await lines(X.scan.evil, "evil");
      await glitch(); closeWin("scan"); playSound("laugh"); await face(ASCII.dead, T.asciiFace); await glitch();
      showAsst("staples"); $("btext").textContent = "..."; await wait(700 / SPEED); $("bimg").className = "morph"; playSound("glitch"); await wait(T.transform / 2); $("bimg").src = IMAGES.bug; await wait(T.transform / 2);
      await say("bug", X.bugReveal); openBuddies(); done(); await im("ceo", X.ceo.hello);
    } else { openBuddies(); if (S.flags.answered) return goTo(4); if (!S.logs.ceo.some(m => m.k === "ceo")) await im("ceo", X.ceo.hello); on.ceo = true; buddies(); openChat("ceo"); }
    const o = await ask("ceo", X.ceo.options); S.flags.answered = true; save();
    await im("ceo", o.reply); await wait(T.chatGap * 3); sign("ceo", false); await wait(T.chatGap * 2); goTo(4);
  },
  async 4(resume) { openBuddies(); if (resume) return chats(); await converse("hunter", X.hunter.registers); done(); },
  async 5(resume) {
    openBuddies(); if (resume) return chats();
    await im("hunter", X.hunter.registersRight); playSound("hangup"); dialog("net", X.disconnected.title, X.disconnected.text); S.flags.net = true; tray(); await wait(T.disconnect);
    closeWin("net"); showAsst("bugAngry"); $("btext").textContent = "!!!"; await wait(1200 / SPEED); await face(ASCII.angry, T.angryFace); playSound("laugh"); await face(ASCII.rofl, T.roflFace);
    idle = () => {}; await say("bugAngry", X.bugNoInternet); idle = null; await flyToFolder(); await im("hunter", X.hunter.escaped); done();
  },
  6(resume) { openBuddies(); openFolder("File System", FILES_TREE); done(); if (resume) return chats(); playSound("ding"); im("hunter", X.hunter.unlocked); },
  async 7(resume) {
    note(); if (resume) { chats(); return void flood(); }
    chats(); front(wins.get("note")); await wait(T.noteBeforeBug); await say("bugAngry", X.bugFile); flood(); playSound("laugh"); say("bug", X.bugPopups); await im("hunter", X.hunter.popups); done();
  },
  async 8(resume) {
    if (!resume) {
      const b = el("img", "bomb"); b.src = IMAGES.bomb; b.style.animationDuration = T.bombDrop + "ms"; $("fx").append(b); playSound("ohno"); await wait(T.bombDrop); b.remove();
      const x = el("div", "boom"); x.style.animationDuration = T.explosion + "ms"; $("fx").append(x); playSound("bomb"); await wait(T.explosion * 0.5); clearPopups(); note(); chats(); await wait(T.explosion * 0.5); x.remove();
      await say("bugAngry", X.bugCockroach); await im("hunter", X.hunter.mantis);
    }
    clearPopups(); note(); chats(); done();
  },
  async 9(resume) { done(); if (resume) return chats(); playSound("riff"); im("hunter", X.hunter.waiting); },
  async 10(resume) { if (!resume) await finale(); $("full").hidden = false; done(); party(); }
};
const clearPopups = () => [...wins.keys()].filter(k => k.startsWith("pop")).forEach(closeWin);
function goTo(n, resume = false) {
  n = Math.max(1, Math.min(FINALE, n)); epoch++; imQ = Promise.resolve(); sayQ = Promise.resolve(); idle = null; choices = null; skip = () => {};
  if (!resume) S.base = copy(S.logs); else if (!S.ready) S.logs = copy(S.base);
  if (!resume || !S.ready) { S.ready = false; S.flags = {}; } S.flags.loading = false; const ready = resume && S.ready; S.step = n;
  if (!resume) S.attempt = "";
  // chats and the buddy list stay open from step to step
  for (const [k, w] of [...wins]) { if (n > 1 && (k.startsWith("chat-") || k === "buddies")) w.style.zIndex = ++z; else if (!(n === 8 && !resume && k.startsWith("pop"))) closeWin(k); }
  drawChoices(); Object.keys(NAMES).forEach(who => typing(who, false));
  $("fx").replaceChildren(); $("full").hidden = true; hideAsst(); screenEl.classList.remove("glitch"); folderN = 0;
  on = { ceo: false, hunter: n > 4 || (n === 4 && ready) };
  $("icons").hidden = $("task").hidden = n === 1; drawIcons(); tray(); buddies(); save(); STEPS[n](ready);
}

/* ---------- finale: the mantis picture is turned into ASCII, frame by frame ---------- */
const COLS = 150, ROWS_ = 46, RAMP = " .:-=+*#%@";
function show(grid) { const f = $("full"); f.hidden = false; f.style.fontSize = Math.min(W() / COLS / 0.602, H() / ROWS_) + "px"; f.textContent = grid.map(r => r.join("")).join("\n"); }
const emptyGrid = () => Array.from({ length: ROWS_ }, () => Array(COLS).fill(" "));
function put(grid, text, row, col = Math.round((COLS - text.length) / 2)) { [...text].forEach((c, i) => { if (grid[row]?.[col + i] !== undefined) grid[row][col + i] = c; }); }
async function finale() {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const [man, hit, bug] = await Promise.all([IMAGES.mantis, IMAGES.mantisStrike, IMAGES.finaleBug].map(load)); if (!man || !hit || !bug) return;
  const c = document.createElement("canvas"), h = Math.round(ROWS_ / 0.602); c.width = COLS; c.height = h; const g = c.getContext("2d", { willReadFrequently: true });
  const bc = document.createElement("canvas"); bc.width = 44; bc.height = 48; const bg = bc.getContext("2d"); bg.drawImage(bug, 0, 0, 44, 48);
  const bites = [[36, 6], [40, 22], [22, 8], [34, 38], [22, 24], [6, 8], [18, 42], [6, 24], [6, 42], [22, 30]]; await glitch(); playSound("whoosh");
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : 1 - (1 - t) ** 3;
  for (let f = 0; f < 185; f++) {
    g.clearRect(0, 0, c.width, h); const strike = f >= 75 && f < 160, mx = COLS - 88 * ease((f - 38) / 24) + (strike ? -4 : 0), my = h - 72, scared = f > 38 && f < 75;
    let bx = -46 + 72 * ease(f / 34), by = h - 50 + (f < 34 ? Math.sin(f * 1.6) * 2 : scared ? (f % 2) * 2 : 0);
    if (f >= 75) { const p = ease((f - 75) / 30); bx += p * 12; by -= p * 6; by += Math.sin(f * 2) * 1.2; }
    if (f >= 85 && f < 155 && (f - 85) % 7 === 0) { const b = bites[(f - 85) / 7]; if (b) { bg.globalCompositeOperation = "destination-out"; bg.beginPath(); bg.arc(b[0], b[1], 13, 0, 7); bg.fill(); playSound("crunch"); } }
    if (f < 152) g.drawImage(bc, bx, by); g.drawImage(strike ? hit : man, mx, my + (strike ? Math.sin(f * 0.9) * 1.5 : 0), 84, 71.5);
    if (f === 75) playSound("riff");
    let px; try { px = g.getImageData(0, 0, COLS, h).data; } catch { return; } const grid = emptyGrid();
    for (let r = 0; r < ROWS_; r++) for (let x = 0; x < COLS; x++) { let v = 0; const y0 = Math.floor(r / 0.602), y1 = Math.min(h - 1, y0 + 1); for (const y of [y0, y1]) { const i = (y * COLS + x) * 4, a = px[i + 3] / 255; v += a * (0.18 + 0.82 * (px[i] * 0.35 + px[i + 1] * 0.5 + px[i + 2] * 0.15) / 255) / 2; } grid[r][x] = RAMP[Math.min(9, Math.floor(v * 10.5))]; }
    if (scared) put(grid, "?!", Math.max(1, Math.floor(by * 0.602) - 2), Math.round(bx + 21));
    if (strike && f > 84 && (f - 85) % 14 < 9 && f < 155) put(grid, X.finale.crunch, 5 + (f % 3), 30 + ((f - 85) / 14 | 0) * 6);
    if (f >= 164) put(grid, X.finale.burp, 8, 44);
    show(grid); await wait(T.finaleFrame);
  }
}
// Draws the ending lines as big ASCII letters. "_" keeps a clear margin around them.
function bigText(lines) {
  const c = document.createElement("canvas"), k = 4, h = Math.round(ROWS_ / 0.602); c.width = COLS * k; c.height = h * k; const g = c.getContext("2d", { willReadFrequently: true });
  const lh = c.height / (lines.length + 0.4); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  lines.forEach((t, i) => { g.font = `bold ${lh * 0.98}px "Courier New", monospace`; g.fillText(t, c.width / 2, lh * (i + 0.75), c.width * 0.94); });
  const px = g.getImageData(0, 0, c.width, c.height).data, hit = emptyGrid();
  for (let r = 0; r < ROWS_; r++) for (let x = 0; x < COLS; x++) { let v = 0, n = 0; for (let y = Math.floor(r / 0.602 * k); y < (r + 1) / 0.602 * k && y < c.height; y++) for (let q = 0; q < k; q++) { v += px[(y * c.width + x * k + q) * 4 + 3]; n++; } if (v / n > 105) hit[r][x] = "#"; }
  const out = hit.map(r => [...r]); hit.forEach((r, y) => r.forEach((ch, x) => { if (ch === "#") for (let a = -1; a < 2; a++) for (let b = -2; b < 3; b++) if (out[y + a]?.[x + b] === " ") out[y + a][x + b] = "_"; })); return out;
}
async function party() {
  playSound("win"); const title = bigText(X.finale.end); let stars = []; const e = epoch;
  while (e === epoch) {
    const grid = emptyGrid(); if (stars.length < 7) stars.push({ x: 8 + Math.random() * (COLS - 16), y: 4 + Math.random() * (ROWS_ - 8), r: 0 });
    stars.forEach(s => { s.r += 0.8; for (let a = 0; a < 14; a++) put(grid, s.r < 5 ? "*" : s.r < 8 ? "+" : ".", Math.round(s.y + Math.sin(a * 0.449) * s.r * 0.6), Math.round(s.x + Math.cos(a * 0.449) * s.r)); }); stars = stars.filter(s => s.r < 11);
    title.forEach((r, y) => r.forEach((ch, x) => { if (ch !== " ") grid[y][x] = ch === "_" ? " " : ch; }));
    show(grid); await wait(140);
  }
}

/* ---------- taskbar ---------- */
function now() {
  if (S.step === FINALE) return new Date("January 1, 2000 00:00:00");
  return new Date(Math.min(+new Date(T.clockStart) + (S.began ? Date.now() - S.began : 0), +new Date(T.clockStop)));
}
function tray() {
  $("net").textContent = S.step > 5 || (S.step === 5 && (S.ready || S.flags.net)) ? "✕ Offline" : "● Online";
  $("clock").textContent = now().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" });
}

/* ---------- runner commands ---------- */
const only = (steps, fn, why) => d => steps.includes(S.step) ? fn(d) : why;
const commands = {
  goto: d => goTo(Number(d.step)),
  next: () => S.step < 9 ? goTo(S.step + 1) : "Use Start finale",
  back: () => goTo(S.step - 1),
  restart: () => goTo(S.step),
  cdRight: only([2], () => S.flags.loading ? "A CD is already loading" : S.flags.cd ? "The right CD is already in" : void loadCD(true), "Not on the CD step"),
  cdWrong: only([2], () => S.flags.loading ? "A CD is already loading" : S.flags.cd ? "The right CD is already in" : void loadCD(false), "Not on the CD step"),
  shock: only([4], shock, "Not on the registers step"),
  again: only([7], () => { deliver("hunter", X.hunter.again[0]); }, "Not on the popups step"),
  louder: only([7], () => { deliver("hunter", X.hunter.louder[0]); }, "Not on the popups step"),
  cleared: only([7], () => goTo(8), "Not on the popups step"),
  mantis: only([8], () => goTo(9), "Not on the map step"),
  finale: () => goTo(FINALE),
  say: d => {
    if (d.who === "hunter" || d.who === "ceo") { if (S.step === 1) return "Chat opens after login"; deliver(d.who, String(d.text).slice(0, 500)); }
    else { say(d.who === "bug" ? "bug" : "staples", [String(d.text).slice(0, 500)]); }
  },
  typing: d => { if (S.step > 1) typing(d.who, d.on); },
  glitch: () => { glitch(); },
  sound: d => playSound(d.name),
  reset: () => { S = blank(); localStorage.removeItem(SAVE); setTimeout(() => location.reload(), 400); }
};
const acks = new Map();
function report() { if (ME) send("state", { team: TEAM, step: S.step, ready: S.ready, powered, sound: soundOK(), attempt: S.attempt, cd: !!S.flags.cd, loading: !!S.flags.loading, clock: now().toLocaleTimeString("en-US"), tail: S.tail }); }
const send = connectRoom((type, d, id) => {
  if (!ME) return; if (type === "hello") return report();
  if (type !== "cmd" || (d.team && d.team !== TEAM)) return;
  let note = powered || d.do === "reset" ? commands[d.do]?.(d) : "Waiting for a click on the start screen"; if (typeof note !== "string") note = "";
  const a = { id, team: TEAM, note }; acks.set(id, a); send("ack", a); report();
}, ok => { if (ok) report(); }, id => { if (acks.has(id)) send("ack", acks.get(id)); });

/* Backup keys if the internet drops: hold Ctrl+Alt (Ctrl+Option on a Mac) */
const KEYS = { KeyN: "next", KeyB: "back", KeyR: "cdRight", KeyW: "cdWrong", KeyS: "shock", KeyA: "again", KeyL: "louder", KeyC: "cleared", KeyM: "mantis", KeyF: "finale" };
addEventListener("keydown", e => { if (powered && e.ctrlKey && e.altKey && KEYS[e.code]) { e.preventDefault(); e.stopPropagation(); commands[KEYS[e.code]]({}); } }, true);
addEventListener("contextmenu", e => e.preventDefault());

/* ---------- power on ---------- */
if (!ME) {
  $("boot").textContent = "OPP WORKSTATION SETUP\n\nWhich team uses this computer?\n";
  $("boot").append(...ANSWERS.teams.map(t => { const a = el("a", "", `Team ${t.team} (${t.color})`), q = new URLSearchParams(location.search); q.set("team", t.team); a.href = "?" + q; return a; }));
} else {
  document.title = `OPP Workstation ${TEAM}`;
  const b = $("boot"); b.innerHTML = `OPP-BIOS v2.0  (C) 1994 Olly &amp; Porter Press\n\nWorkstation ${TEAM}\nMemory test ... 64 MB OK\nYear 2000 test ... <b>SKIPPED</b>\n\n<b>Click to start</b>`;
  const go = () => { if (powered) return; powered = true; initAudio(); document.documentElement.requestFullscreen?.().catch(() => {}); b.append("\n\nStarting OPP Desktop..."); setTimeout(() => { b.hidden = true; goTo(S.step, true); }, T.bootTime); };
  b.onclick = go; setInterval(report, 3000); setInterval(tray, 250); drawIcons(); tray();
}
