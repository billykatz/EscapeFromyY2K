/* Player station. Text, colors, times, art and answers live in config/. */
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const TEAM = Number(Q.get("team")), SPEED = Number(Q.get("speed")) || 1;
const T = Object.fromEntries(Object.entries(TIMING).map(([k, v]) => [k, typeof v === "number" && k !== "popupMaxOnScreen" && k !== "popupsPerClose" && k !== "popupTries" ? v / SPEED : v]));
const X = SCRIPT, ME = ANSWERS.teams[TEAM - 1], SAVE = `y2k-${ROOM}-${TEAM}`;
const NAMES = { ceo: X.ceo.name, hunter: X.hunter.name };
const FINALE = 10;
for (const [k, v] of Object.entries(THEME)) document.documentElement.style.setProperty("--" + k, v);
const fill = s => String(s).replace(/\{(\w+)\}/g, (m, k) => ({ team: TEAM, color: ME.color.toLowerCase(), phrase: X.teams[TEAM].yell, code: X.teams[TEAM].code, first: ME.registers[0], second: ME.registers[1] })[k] ?? m);
const el = (tag, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const copy = o => JSON.parse(JSON.stringify(o));

/* ---------- saved progress ---------- */
const blank = () => ({ step: 1, ready: false, flags: {}, logs: { ceo: [], hunter: [] }, base: { ceo: [], hunter: [] }, began: 0, attempt: "", tail: [], hints: {}, times: {}, stepAt: 0, pics: [], mines: 0, name: "" });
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
  // in the popup step the chat shares a layer with the popups, so whichever came last is on top. Once calm, the chat stays above them
  w.style.zIndex = (w.dataset.top ? 6000 : S.step === 7 && w.dataset.chat && calm ? 5000 : w.classList.contains("popup") || (S.step === 7 && w.dataset.chat) ? 3000 : 0) + ++z; tabs();
}
function closeWin(id) { const w = wins.get(id); if (!w) return; wins.delete(id); w.remove(); w.gone?.(); tabs(); }
let tabsNow = "";
function tabs() {
  const list = [...wins.values()].filter(w => !w.classList.contains("popup")), key = list.map(w => w.dataset.title + w.classList.contains("front")).join("|");
  if (key === tabsNow) return; tabsNow = key;   // redrawing on every popup would swallow clicks
  $("tabs").replaceChildren(...list.map(w => {
    const b = el("button", w.classList.contains("front") ? "on" : "", w.dataset.title); b.onclick = () => front(w); return b; }));
}
// While "How?" is on offer, Hunter steps in if they keep closing and moving windows instead
let calm = false, tries = 0, stepIn = null;
function tried() { if (stepIn && ++tries >= T.popupTries) stepIn(); }
// During the popup flood nothing can be moved out of the way: windows slide back when let go
function snapBack(e, was) {
  if (S.step !== 7) return; if (e.style.left !== was.left || e.style.top !== was.top) tried(); e.style.transition = "left .25s, top .25s, width .25s, height .25s"; Object.assign(e.style, was); setTimeout(() => e.style.transition = "", 300);
}
const place = e => ({ left: e.style.left, top: e.style.top, width: e.style.width, height: e.style.height });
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
    const r = e.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top, was = place(e); bar.setPointerCapture(ev.pointerId);
    bar.onpointermove = m => { e.style.left = (Math.max(0, Math.min(m.clientX, innerWidth)) - dx) / scale + "px"; e.style.top = Math.max(0, Math.min(m.clientY, innerHeight - 60) - dy) / scale + "px"; };
    bar.onpointerup = bar.onpointercancel = () => { if (bar.onpointermove) snapBack(e, was); bar.onpointermove = null; };
  });
  if (resize) {
    const g = el("div", "grip"); e.append(g); e.classList.add("sized");
    g.addEventListener("pointerdown", ev => {
      ev.preventDefault(); g.setPointerCapture(ev.pointerId); const sx = ev.clientX, sy = ev.clientY, sw = e.offsetWidth, sh = e.offsetHeight, was = place(e);
      g.onpointermove = m => { e.style.width = Math.max(340, Math.min(W() - e.offsetLeft, sw + (m.clientX - sx) / scale)) + "px"; e.style.height = Math.max(260, Math.min(H() - 38 - e.offsetTop, sh + (m.clientY - sy) / scale)) + "px"; };
      g.onpointerup = g.onpointercancel = () => { if (g.onpointermove) snapBack(e, was); g.onpointermove = null; };
    });
  }
  $("windows").append(e); wins.set(id, e); if (cls === "popup") e.style.zIndex = 3000 + ++z; else front(e); return body;
}
function icon(img, name, open, cls = "") {
  const b = el("button", "icon " + cls), i = el("img"); i.src = img; i.alt = ""; b.append(i, el("span", "", name));
  b.ondblclick = open; b.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); open(); } }; return b;
}
function drawIcons() {
  const list = [icon(IMAGES.fileSystem, "File System", openFileSystem), icon(IMAGES.chat, "Buddy Chat", openBuddies), icon(IMAGES.mine, "Minesweeper", openMines)];
  list[0].id = "fsicon"; list[1].id = "chaticon";
  if (S.step === 2 && S.flags.cd) list.push(icon(IMAGES.cd, X.cd.icon, () => goTo(3), "cd"));
  $("icons").replaceChildren(...list);
}
function dialog(id, title, text) {
  const b = win(id, title, { w: 380, top: true }); if (!b) return;
  b.classList.add("pad"); b.append(el("div", "", text)); const ok = el("button", "", "OK"); ok.style.alignSelf = "center"; ok.onclick = () => closeWin(id); b.append(ok);
}

// A text box that is not a real <input>, so Safari never offers saved passwords for it
function field(label, { mask = false, map = c => c, onType = () => {} } = {}) {
  const e = el("div", "field in"), a = el("span"), caret = el("i"), b = el("span"); let v = "", at = 0, all = false, off = false;
  e.tabIndex = 0; e.setAttribute("role", "textbox"); e.setAttribute("aria-label", label); e.append(a, caret, b);
  const draw = () => { const t = mask ? "•".repeat(v.length) : v; a.textContent = t.slice(0, at); b.textContent = t.slice(at); e.classList.toggle("all", all && !!v); e.scrollLeft = Math.max(0, caret.offsetLeft - e.clientWidth + 20); };
  e.onpointerdown = () => { all = false; at = v.length; draw(); };
  e.onkeydown = k => {
    if (off) return; const go = n => { at = Math.max(0, Math.min(v.length, n)); all = false; };
    if (k.key === "Enter") { k.preventDefault(); return e.closest("form").requestSubmit(); }
    if ((k.ctrlKey || k.metaKey) && !k.altKey && k.key.toLowerCase() === "a") { k.preventDefault(); all = true; at = v.length; return draw(); }
    if (k.ctrlKey || k.metaKey || k.altKey) return;
    if ((k.key === "Backspace" || k.key === "Delete") && all) { v = ""; go(0); }
    else if (k.key === "Backspace") { if (at) { v = v.slice(0, at - 1) + v.slice(at); go(at - 1); } }
    else if (k.key === "Delete") v = v.slice(0, at) + v.slice(at + 1);
    else if (k.key === "ArrowLeft") go(all ? 0 : at - 1); else if (k.key === "ArrowRight") go(all ? v.length : at + 1);
    else if (k.key === "Home") go(0); else if (k.key === "End") go(v.length);
    else if (k.key.length === 1) { onType(); if (all) { v = ""; go(0); } if (v.length < 40) { v = v.slice(0, at) + map(k.key) + v.slice(at); go(at + 1); } }
    else return;
    k.preventDefault(); draw();
  };
  return { node: e, get value() { return v; }, focus: () => e.focus(), select() { all = true; at = v.length; draw(); }, disable() { off = true; }, show(on) { mask = !on; draw(); } };
}

/* ---------- score: time in each step, plus the hints they asked for ---------- */
const hintsUsed = () => Object.values(S.hints).reduce((a, n) => a + n, 0);
const hintMinutes = key => X.hint.minutes[X.hints[key]?.length] || [];
const penalty = () => Object.entries(S.hints).reduce((a, [key, n]) => a + hintMinutes(key).slice(0, n).reduce((x, m) => x + m, 0), 0) * 60000;
const played = () => Object.entries(S.times).reduce((a, [k, ms]) => a + (k < 9 ? ms : 0), 0);
const clock = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); };
function results(text) {
  const n = hintsUsed(), sections = Object.entries(X.sections).map(([k, name]) => `${name}: ${clock(S.times[k] || 0)}`).join("\n");
  const v = { time: clock(played()), clues: `${n} clue${n === 1 ? "" : "s"}`, sections, mines: S.mines || 0, penalty: clock(penalty()), score: clock(played() + penalty()) };
  return text.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
}

/* ---------- hints ---------- */
// Step 8 has two sets: the T9 message until they decode it, and the authorization code once the regulator is in place. None in between
const hintKey = () => S.step !== 8 ? S.step : S.flags.placed ? "8b" : S.flags.decoded ? "" : 8;
const hintNext = () => (S.hints[hintKey()] || 0) + 1, hintLeft = () => !!X.hints[hintKey()] && hintNext() <= X.hints[hintKey()].length;
const hinting = () => S.step > 3 && !!S.flags.told && hintLeft();   // the hunter has explained the puzzle and has hints left
const hintText = (t, n = hintNext()) => { const key = hintKey(), c = hintMinutes(key)[n - 1]; return t.replaceAll("{n}", n).replaceAll("{total}", X.hints[key]?.length).replaceAll("{cost}", c).replaceAll("{min}", `${c} minute${c === 1 ? "" : "s"}`); };
function offerHints() { S.flags.told = true; save(); drawChoices(); }
// What the team says to ask: each hint uses the next line. used = hints they had before this one
const askLine = used => X.hint.ask[used % X.hint.ask.length];
function askHint(give) {
  const n = hintNext(), key = hintKey(), b = win("hint", X.hint.title, { w: 430, top: true, x: Math.max(10, Math.min((W() - 430) / 2, W() - (S.step === 2 ? 900 : 440))) }); if (!b) return;
  const row = el("div", "row"), yes = el("button", "", X.hint.yes), no = el("button", "", X.hint.no), rules = el("div"); rules.append(el("div", "", hintText(X.hint.rules)), ...X.hints[key].map((h, i) => el("div", "", hintText(X.hint.rule, i + 1))));
  no.onclick = () => closeWin("hint");
  yes.onclick = () => { closeWin("hint"); if (hintKey() !== key || hintNext() !== n || !hintLeft()) return; S.hints[key] = n; save(); give(X.hints[key][n - 1].text, n); };
  row.style.justifyContent = "center"; row.append(yes, no); b.classList.add("pad"); b.append(rules, el("b", "", hintText(X.hint.sure)), row);
}

/* ---------- Mr. Staples and the Bug ---------- */
let idle = null, talking = false, skip = () => {};
$("bubble").onclick = e => { if (!e.target.closest("button")) skip(); };
function showAsst(who) {
  const bug = who !== "staples"; $("asst").hidden = $("bubble").hidden = false; $("asst").classList.toggle("bug", bug);
  $("bimg").src = IMAGES[who]; $("bimg").style.animationDuration = ""; $("bimg").className = who === "bugAngry" ? "angry" : ""; $("bopts").replaceChildren();
  // hints they paid for stay in the bubble until the right CD is in
  const paid = !bug && S.step === 2 && !S.flags.cd ? X.hints[2].slice(0, S.hints[2] || 0) : [];
  $("bhints").replaceChildren(...paid.map((h, i) => { const d = el("div"); d.append(el("b", "", hintText(X.hint.label, i + 1) + " "), fill(h.text)); return d; }));
}
const hideAsst = () => { $("asst").hidden = true; };
async function slideOut() { $("bubble").hidden = true; $("bimg").style.animationDuration = T.bugSlideOut + "ms"; $("bimg").className = "leave"; await wait(T.bugSlideOut); hideAsst(); }
function say(who, lines, manual = false) {
  return sayQ = sayQ.then(async () => {
    talking = true; showAsst(who);
    for (const [i, raw] of lines.entries()) {
      const text = fill(raw); tail(who === "staples" ? "staples" : "bug", false, text); $("bopts").replaceChildren();
      let skipped = false; skip = () => { skipped = true; };
      for (let n = 0; n < text.length && !skipped; n += 2) { $("btext").textContent = text.slice(0, n); if (n % 6 === 0) playSound(who === "staples" ? "keySoft" : "key"); await wait(T.typewriterPerLetter * 2); }
      $("btext").textContent = text;
      const next = new Promise(r => skip = r);
      if (manual) { const b = el("button", "", i < lines.length - 1 ? "Next" : "OK"); b.onclick = () => skip(); $("bopts").replaceChildren(b); await next; }
      else await Promise.race([next, wait(T.bubbleReadBase + text.length * T.bubbleReadPerLetter)]);
    }
    talking = false; skip = () => {}; idle ? idle() : hideAsst();
  });
}
function staplesMenu() {
  const f = S.flags, asked = f.asked || {}, bug = X.staples.options.find(o => o.id === "bug");
  showAsst("staples"); $("btext").textContent = f.cd ? X.staples.cdRight : f.tried ? X.staples.cdWrong : asked.bug ? X.staples.cdMenu : X.staples.menu;
  if (f.cd) return;
  const add = (label, lines, id) => { const b = el("button", "", label); b.onclick = () => { if (id) { f.asked = { ...asked, [id]: true }; save(); } say("staples", lines, true); }; $("bopts").append(b); };
  if (asked.bug || f.tried) add(X.staples.whichCD, bug.lines.slice(-1));
  if ((asked.bug || f.tried) && hintLeft()) { const b = el("button", "", askLine(hintsUsed())); b.onclick = () => askHint(() => { if (!talking) staplesMenu(); }); $("bopts").append(b); }
  if (!f.tried) X.staples.options.filter(o => !asked[o.id]).forEach(o => add(o.label, o.lines, o.id));   // each question can be asked once
}

/* ---------- chat ---------- */
// The team's name exactly as the runner typed it
const aim = () => S.name || X.playerName;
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
// Like Windows 95: a title bar flies from the icon to where the window goes, then the window appears
function zoomOpen(w, then) {
  const r = $("chaticon")?.querySelector("img").getBoundingClientRect(); if (!r?.width) return then();
  const g = el("div", "zoom", w.dataset.title), s = screenEl.getBoundingClientRect(); g.style.zIndex = 6900; $("windows").append(g); w.style.visibility = "hidden";
  const at = (x, y, wide) => ({ left: x + "px", top: y + "px", width: wide + "px" });
  g.animate([at((r.left - s.left) / scale, (r.top - s.top) / scale, r.width / scale), at(w.offsetLeft, w.offsetTop, w.offsetWidth)], { duration: T.windowZoom, easing: "steps(10)", fill: "both" });
  setTimeout(() => { g.remove(); w.style.visibility = ""; then(); }, T.windowZoom);
}
// The text box is only there while the register puzzle is waiting for an answer
const canType = who => who === "hunter" && S.step === 4 && S.ready && !S.flags.solved && !testing;
function openChat(who) {
  const b = win("chat-" + who, `${NAMES[who]} - Instant Message`, { x: who === "ceo" ? 140 : 172, y: who === "ceo" ? 14 : 58, w: 600, h: 572, resize: true });
  if (b) {
    wins.get("chat-" + who).dataset.chat = 1; front(wins.get("chat-" + who));
    const log = el("div", "log in"), form = el("form", "row"), input = el("input"), btn = el("button", "", "Send");
    input.maxLength = 300; input.autocomplete = "off"; input.setAttribute("aria-label", "Message"); form.append(input, btn);
    b.append(log, el("div", "typing"), el("div", "choices"), form);
    form.onsubmit = e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ""; playerSays(who, t, true); };
    S.logs[who].forEach(m => draw(who, m)); drawChoices(); zoomOpen(wins.get("chat-" + who), () => focusChat(who));
  }
  focusChat(who);
}
function focusChat(who) { const input = wins.get("chat-" + who)?.querySelector("input"); if (powered && input && !document.activeElement?.matches("input, .field")) input.focus(); }
function draw(who, m) {
  const log = wins.get("chat-" + who)?.querySelector(".log"); if (!log) return; const d = el("div");
  if (m.k === "sys") d.append(el("i", "", m.t)); else d.append(el("b", m.k === "me" ? "me" : who, (m.k === "me" ? aim() : NAMES[who]) + ": "), m.t);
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
    const w = wins.get("chat-" + who); if (!w) continue; const mine = choices?.who === who ? choices : null, form = w.querySelector("form");
    if (form.hidden === canType(who)) { form.hidden = !form.hidden; if (!form.hidden) focusChat(who); }
    w.querySelector(".choices").classList.toggle("pick", !!mine);
    w.querySelector(".choices").replaceChildren(...(mine ? mine.options : []).map(o => { const b = el("button", "", o.say); b.onclick = () => { choices = null; drawChoices(); playerSays(who, o.say); mine.pick(o); }; return b; }));
    if (who === "hunter" && (!mine || mine.hints) && hinting()) { const b = el("button", "hintbtn", hintText(X.hint.button)); b.onclick = () => askHint(text => { add("hunter", "me", askLine(hintsUsed() - 1)); playSound("sent"); drawChoices(); im("hunter", [text]); }); w.querySelector(".choices").append(b); }
    w.querySelector(".log").scrollTop = 1e9;
  }
}
// Shows reply buttons in a chat and waits for the team to click one. "hints" keeps the hint button next to them
const ask = (who, options, hints = false) => new Promise(pick => { choices = { who, pick, hints, options: options.map(o => typeof o === "string" ? { say: o } : o) }; openChat(who); drawChoices(); });
async function converse(who, items) {
  let lines = []; const flush = async () => { if (lines.length) await im(who, lines); lines = []; };
  for (const i of items) { if (typeof i === "string") lines.push(i); else { await flush(); await ask(who, i.options); } }
  await flush();
}
let puzzled = false, testing = false;
// Hunter only understands register answers. Real answers from other puzzles get no reply, so nobody thinks they are wrong
function confused(t) {
  const flat = x => x.toLowerCase().replace(/[^a-z0-9]/g, ""), said = flat(t), team = X.teams[TEAM];
  if (puzzled || (said.length > 5 && [team.yell, ANSWERS.t9Message].some(a => flat(a).includes(said) || said.includes(flat(a))))) return;
  puzzled = true; im("hunter", X.hunter.confused).then(() => puzzled = false);
}
function playerSays(who, t, typed = false) {
  add(who, "me", t); playSound("sent");
  if (S.step === 5 && looksLikePassword(t)) { S.attempt = t + " (typed in chat)"; save(); im(who, X.wrongBox).then(() => { if (who === "ceo") setTimeout(() => sign("ceo", false), T.chatGap * 2); }); return; }
  if (who !== "hunter") return;
  if (testing) return;
  const got = S.step === 4 && !S.flags.solved ? readRegisters(t) : null;
  if (!got) { if (typed && on.hunter) confused(t); return; }
  S.attempt = got; save();
  connectionTest(got === ME.registers);
}
// An antenna pings a satellite. The right registers cut the connection, so for the team a failed connection is the good result
async function connectionTest(right) {
  testing = true; drawChoices(); closeWin("contest"); const c = X.connection, b = win("contest", c.title, { w: 520, close: false, top: true });
  const sky = el("div", "sky"), stat = el("div", "constat"), big = el("b"), small = el("div"); sky.innerHTML = SKY; stat.append(big, small); b.append(sky, stat);
  for (const t of c.status) { big.textContent = t; playSound("keySoft"); await wait(T.connectTest / c.status.length); }
  sky.classList.add(right ? "cut" : "linked"); stat.classList.add(right ? "good" : "bad"); [big.textContent, small.textContent] = right ? c.right : c.wrong; playSound(right ? "ding" : "error");
  await wait(T.connectResult); closeWin("contest"); testing = false;
  if (right) { S.flags.solved = true; goTo(5); } else { drawChoices(); im("hunter", X.hunter.registersWrong); }
}
const SKY = `<svg viewBox="0 0 520 260" aria-hidden="true">
  <g fill="#fff"><circle cx="40" cy="40" r="1.5"/><circle cx="110" cy="90" r="1"/><circle cx="170" cy="30" r="1.5"/><circle cx="235" cy="70" r="1"/><circle cx="300" cy="24" r="1.5"/><circle cx="340" cy="110" r="1"/><circle cx="490" cy="130" r="1.5"/><circle cx="60" cy="130" r="1"/><circle cx="250" cy="150" r="1"/><circle cx="480" cy="24" r="1"/><circle cx="380" cy="170" r="1.5"/></g>
  <path d="M0 260V228Q90 196 210 226T520 222V260Z" fill="#1d5c2a"/>
  <line class="beam" x1="132" y1="142" x2="398" y2="72"/>
  <circle class="ping" r="7"/>
  <g class="dish"><path d="M96 214L108 160L120 214M100 196H116" fill="none" stroke="#c9c9c9" stroke-width="5"/><g transform="rotate(-15 108 154)"><path d="M118 116A40 40 0 0 0 118 192Q104 154 118 116Z" fill="#e6e6e6" stroke="#777" stroke-width="2"/><path d="M110 154H136" stroke="#777" stroke-width="3"/><circle cx="138" cy="154" r="5" fill="#d33"/></g></g>
  <g class="sat" stroke="#222" stroke-width="1.5"><g transform="rotate(-15 424 64)"><rect x="372" y="50" width="34" height="28" fill="#3b6fd4"/><rect x="442" y="50" width="34" height="28" fill="#3b6fd4"/><path d="M383 50V78M394 50V78M453 50V78M464 50V78M372 64H406M442 64H476" stroke="#9fc0ff"/><rect x="408" y="44" width="32" height="40" fill="#d8d8d8"/><path d="M412 84A12 9 0 0 0 436 84Z" fill="#f0c040"/></g></g>
  <g class="nope" stroke="#ff4040" stroke-width="12" stroke-linecap="round"><path d="M245 87L285 127M285 87L245 127"/></g>
</svg>`;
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
// The mantis chases the bug off the right side. The first time, the bug is already standing there
async function chase(first) {
  const speed = (W() + 300) / T.chaseRun, end = W() + 60;
  const runner = (src, h, flip, from, delay) => {
    const d = el("div", "runner"), i = el("img"); i.src = src; i.alt = ""; d.style.height = h + "px"; d.style.setProperty("--flip", flip); d.append(i); $("fx").append(d);
    const ms = (end - from) / speed; d.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${end}px)` }], { duration: ms, delay, fill: "both" }); return [d, delay + ms];
  };
  const [bug, a] = runner(IMAGES.bugWorried, 180, 1, first ? W() - 230 : -180, first ? W() * 0.5 / speed : 0), [man, b] = runner(IMAGES.mantis, 220, -1, -270, first ? 0 : T.chaseRun * 0.1);
  await wait(Math.max(a, b)); bug.remove(); man.remove();
}
// praying-mantis.exe: starts up once, then keeps posting status updates until the finale
async function mantisProgram(boot) {
  const m = X.mantisProgram, b = win("mantis", m.title, { w: 500, h: 370, x: Math.max(10, W() - 512), y: 270 }); if (!b) return;
  const s = el("div", "scan term"), line = t => { const d = el("div", "", fill(t)); s.append(d); while (s.children.length > 60) s.firstChild.remove(); s.scrollTop = 1e9; return d; }; b.append(s);
  line(m.prompt);
  for (const [text, result] of m.lines) {
    const d = line(text); if (!boot) { if (result) d.textContent += "... " + fill(result); continue; }
    playSound("keySoft"); if (result) { for (let n = 0; n < 3; n++) { await wait(T.mantisLine / 4); d.textContent += "."; } d.textContent += " " + fill(result); } s.scrollTop = 1e9; await wait(T.mantisLine / 4);
  }
  line(m.launch).className = "launch"; if (boot) { playSound("ding"); await wait(T.mantisLine * 1.5); }
  (async () => { for (let n = 0; ; n++) { await wait(T.mantisStatus); line("> " + m.status[n % m.status.length]); } })();
}
async function chaseAgain() { const e = epoch; while (e === epoch) { await wait(T.chaseEvery); await chase(false); } }
let popN = 0, loud = 0;
function popup(quiet) {
  const all = [...wins].filter(([k]) => k.startsWith("pop")); if (all.length >= T.popupMaxOnScreen) closeWin(all[0][0]);
  const id = "pop" + ++popN, w = 190 + Math.random() * 100, h = w * 1.294 + 34;
  const b = win(id, X.popupTitles[popN % X.popupTitles.length], { w, h, x: Math.random() * (W() - w), y: Math.random() * (H() - h - 40), cls: "popup" });
  const i = el("img", "pic"); i.src = IMAGES.sexyBugs[popN % IMAGES.sexyBugs.length]; i.alt = ""; b.append(i);
  wins.get(id).querySelector(".bar button").onclick = () => { closeWin(id); tried(); for (let n = 0; n < T.popupsPerClose; n++) popup(); };
  if (!quiet) playSound("popup");
}
async function flood() { loud = 0; const e = epoch; while (e === epoch) { popup(loud++ > 45); await wait(loud < T.popupMaxOnScreen ? T.popupEvery : T.popupEveryLater); } }

/* ---------- File System ---------- */
function openFileSystem() {
  if (S.step < 5) { playSound("error"); return dialog("busy", "File System", "The File System is being digitized. Please try again later."); }
  if (S.step > 5) return openFolder("File System", FILES_TREE);
  if (!S.ready) return;
  const b = win("pw", X.denied.title, { w: 400, x: Math.min(790, W() - 410), y: 280 }); playSound("error"); if (!b) return;
  b.classList.add("pad"); const f = el("form", "row"), i = field("Password"), e = el("div", "err"); f.append(i.node, el("button", "", "OK"));
  b.append(el("div", "", X.denied.text), f, e); i.focus();
  f.onsubmit = ev => {
    ev.preventDefault(); const t = i.value.toLowerCase().replace(/[^a-z0-9]/g, ""); if (!t) return; S.attempt = t; save(); i.select();
    if (t === ANSWERS.folderPassword) return goTo(6);
    playSound("error"); e.textContent = X.denied.title; say("bugAngry", t === ANSWERS.folderDecoy ? X.bugDecoy : X.bugWrong);
  };
  if (!S.flags.denied) { S.flags.denied = true; save(); say("bug", X.bugDenied); im("hunter", X.hunter.denied).then(offerHints); }
}
let folderN = 0;
function openFolder(name, items) {
  const b = win("dir-" + name, name, { x: Math.min(640, W() - 640) + folderN % 5 * 30, y: 30 + folderN++ % 5 * 34, w: 500, h: 370 }); if (!b) return;
  const g = el("div", "files in"); b.append(g);
  g.append(...items.map(f => { const n = f.name === "SECRET" ? ANSWERS.t9FileName : f.name;
    return icon(f.items ? IMAGES.folder : f.app === "mines" ? IMAGES.mine : f.app ? IMAGES.chat : f.picture != null || f.image ? IMAGES.picture : IMAGES.document, n, () => openFile(f, n)); }));
}
function openFile(f, n) {
  if (f.items) return openFolder(n, f.items);
  if (f.app) return f.app === "mines" ? openMines() : openBuddies();
  if (f.picture != null) {
    const b = win("pic-" + n, n, { w: 460, h: Math.min(625, H() - 60), x: Math.min(700, W() - 470) }); if (b) { const i = el("img", "pic"); i.src = IMAGES.sexyBugs[f.picture]; i.alt = n; b.append(i); }
    if (!S.pics.includes(n)) { const lines = X.hunter.pictures[S.pics.length]; S.pics.push(n); save(); if (lines) im("hunter", lines).then(() => backOnTrack(S.pics.length)); } return;
  }
  if (f.image) { const b = win("img-" + n, n, { w: f.tall ? 600 : 560, h: Math.min(f.tall ? 940 : 530, H() - 60), x: f.tall ? Math.max(10, W() - 620) : 40, y: 20 }); if (b) { const i = el("img", "pic"); i.src = f.image; i.alt = n; b.append(i); } return; }
  if (f.text === "SECRET") return S.step === 6 ? goTo(7) : note();
  const b = win("doc-" + n, n + " - Notepad", { w: 480, h: 320, x: Math.min(660, W() - 490) }); if (b) b.append(el("pre", "note in", f.text));
}
async function backOnTrack(count) { await wait(T.picturesAfter); if (count === S.pics.length && !S.flags.back) { S.flags.back = true; save(); im("hunter", X.hunter.picturesAfter); } }
function note() { const b = win("note", ANSWERS.t9FileName + " - Notepad", { x: Math.min(790, W() - 390), y: 50, w: 380, h: 590 }); if (b) b.append(el("pre", "note in", ANSWERS.t9Code.split(" / ").join("\n").replace(/([.])\n/g, "$1\n\n"))); }
function openMines() {
  const b = win("mines", "Minesweeper", { w: 300 }); if (!b) return; const N = 9, M = 10, g = el("div", "mines"), msg = el("div"), re = el("button", "", "New game");
  msg.style.textAlign = "center"; re.style.margin = "4px auto 8px"; b.append(msg, g, re); let bombs, over, left;
  const around = i => { const r = i / N | 0, c = i % N, o = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if ((x || y) && r + y >= 0 && r + y < N && c + x >= 0 && c + x < N) o.push((r + y) * N + c + x); return o; };
  const open = i => { const q = g.children[i]; if (over || q.classList.contains("open") || q.textContent === "⚑") return;
    if (!bombs) { bombs = new Set(); while (bombs.size < M) { const k = Math.random() * N * N | 0; if (k !== i) bombs.add(k); } }
    if (bombs.has(i)) { over = true; bombs.forEach(k => g.children[k].textContent = "✹"); msg.textContent = "Boom."; return playSound("error"); }
    q.classList.add("open"); const n = around(i).filter(k => bombs.has(k)).length; q.textContent = n || ""; if (!n) around(i).forEach(open); if (--left === 0) { over = true; S.mines = (S.mines || 0) + 1; save(); msg.textContent = "You win!"; dialog("mineswon", X.minesWon.title, X.minesWon.text); } };
  (re.onclick = () => { bombs = null; over = false; left = N * N - M; msg.textContent = "Right-click to flag"; g.replaceChildren(...Array.from({ length: N * N }, (_, i) => { const q = el("button"); q.onclick = () => open(i); q.oncontextmenu = e => { e.preventDefault(); if (!over && !q.classList.contains("open")) q.textContent = q.textContent ? "" : "⚑"; }; return q; })); })();
}

/* ---------- login with the shifted keyboard ---------- */
const ROWS = ["1234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
function shifted(ch) { const n = ROWS.findIndex(r => r.includes(ch.toLowerCase())); if (n < 0) return null; const r = ROWS[n], k = r[(r.indexOf(ch.toLowerCase()) + (ANSWERS.keyboardShift[n] === "left" ? 1 : r.length - 1)) % r.length]; return ch === ch.toLowerCase() ? k : k.toUpperCase(); }
const loginName = () => S.name ? aim() : fill(X.login.user);
function login() {
  const b = win("login", X.login.title, { w: 460, close: false, y: 170 }); b.classList.add("pad");
  const h = el("div", "", X.company); h.style.cssText = "font:bold 26px var(--chatFont)";
  const u = el("div", "field in user", loginName());
  const f = el("form", "row"), i = field("Password", { mask: true, map: c => shifted(c) ?? c, onType: () => { if (!S.began) { S.began = Date.now(); save(); } } }), eye = el("button", "", "👁"), msg = el("div", "err"); let sent = false; eye.type = "button"; eye.setAttribute("aria-label", "Show password");
  eye.onclick = () => { i.show(eye.classList.toggle("on")); i.focus(); };
  f.append(i.node, eye, el("button", "", "Log in")); b.append(h, el("div", "", "User name"), u, el("div", "", "Password"), f, msg); i.focus();
  f.onsubmit = async e => {
    e.preventDefault(); const t = i.value.trim(); if (!t || sent) return; S.attempt = t; save();
    if (t !== ANSWERS.loginPassword) { msg.textContent = X.login.wrong; return playSound("error"); }
    sent = true; i.disable(); msg.style.color = "#006400"; msg.textContent = X.login.right; playSound("startup"); await wait(T.loginSuccess); goTo(2);
  };
}

/* ---------- CD drive ---------- */
async function loadCD(right) {
  if (S.flags.loading) return; S.flags.loading = S.flags.tried = true; idle = null; talking = false; closeWin("hint"); hideAsst(); sayQ = Promise.resolve(); epoch++;
  const b = win("cd", X.cd.title, { w: 420, close: false }); b.classList.add("pad"); const i = el("img", "spin"), p = el("div", "prog in"), pct = el("div"); i.src = IMAGES.cd; i.alt = "";
  for (let n = 0; n < 20; n++) p.append(el("i")); const stat = el("div", "cdstat"); b.append(i, el("div", "", X.cd.reading), p, pct, stat);
  const total = right ? T.cdLoading : T.cdLoadingWrong, whir = playSound("cd", total / 1000), e = epoch, mix = [...X.cd.status].sort(() => Math.random() - 0.5); let m = 0;
  const flash = setInterval(() => { if (e !== epoch) { whir(); return clearInterval(flash); } stat.textContent = mix[m++ % mix.length]; }, T.cdStatusEvery); stat.textContent = mix[m++];
  const bar = n => { pct.textContent = n + "%"; [...p.children].forEach((c, k) => c.style.visibility = (k + 1) * 5 <= n ? "visible" : "hidden"); };
  for (let n = 0; n < 90; n += 5) { bar(n); await wait(T.cdFast / 18); }
  for (let n = 90; n < 99; n++) { bar(n); await wait(Math.max(0, total - T.cdFast - T.cdHang) / 9); }
  bar(99); await wait(T.cdHang);
  clearInterval(flash); whir(); closeWin("cd"); S.flags.loading = false; if (right) S.flags.cd = true; save(); drawIcons(); playSound(right ? "ding" : "error"); idle = staplesMenu; say("staples", [right ? X.staples.cdRight : X.staples.cdWrong]);
}

/* ---------- the steps ---------- */
const chats = () => { if (S.logs.hunter.length) openChat("hunter"); };
const done = () => { S.ready = true; save(); };
const STEPS = {
  1() { login(); done(); },
  async 2(resume) { S.began ||= Date.now(); idle = staplesMenu; done(); if (resume) return staplesMenu(); say("staples", X.staples.hello); },
  async 3(resume) {
    if (!resume) {
      const b = win("scan", X.scan.title, { w: 620, h: 400, close: false }), s = el("div", "scan"), no = el("button", "", X.scan.cancel); no.style.cssText = "align-self:flex-end;margin:6px 4px 4px"; b.append(s, no);
      const lines = async (l, c) => { for (const t of l) { const d = el("div", c, t); s.append(d); playSound("keySoft"); for (let n = 0; n < 3; n++) { await wait(T.scanLine / 4); d.textContent += "."; } await wait(T.scanLine / 4); } };
      await lines(X.scan.good); await lines(X.scan.evil, "evil");
      await glitch(); closeWin("scan"); playSound("laugh"); await face(ASCII.dead, T.asciiFace); await glitch();
      showAsst("staples"); $("btext").textContent = "..."; await wait(700 / SPEED); $("bimg").className = "morph"; playSound("glitch"); await wait(T.transform / 2); $("bimg").src = IMAGES.bug; await wait(T.transform / 2);
      idle = () => {}; await say("bug", X.bugReveal); idle = null; await slideOut(); openBuddies(); done(); await im("ceo", X.ceo.hello);
    } else { openBuddies(); if (S.flags.answered) return goTo(4); if (!S.logs.ceo.some(m => m.k === "ceo")) await im("ceo", X.ceo.hello); on.ceo = true; buddies(); openChat("ceo"); }
    const o = await ask("ceo", X.ceo.options); S.flags.answered = true; save();
    await im("ceo", o.reply); await wait(T.chatGap * 3); sign("ceo", false); await wait(T.chatGap * 2); goTo(4);
  },
  async 4(resume) { openBuddies(); if (resume) return chats(); await converse("hunter", X.hunter.registers); done(); offerHints(); },
  async 5(resume) {
    openBuddies(); if (resume) { chats(); if (S.flags.denied) offerHints(); return; }
    await im("hunter", X.hunter.registersRight); playSound("hangup"); dialog("net", X.disconnected.title, X.disconnected.text); S.flags.net = true; tray(); await wait(T.disconnect);
    closeWin("net"); showAsst("bugAngry"); $("btext").textContent = "!!!"; await wait(1200 / SPEED); await face(ASCII.angry, T.angryFace); playSound("laugh"); await face(ASCII.rofl, T.roflFace);
    idle = () => {}; await say("bugAngry", X.bugNoInternet); idle = null; await flyToFolder(); await im("hunter", X.hunter.escaped); done();
  },
  6(resume) { openBuddies(); openFolder("File System", FILES_TREE); done(); if (resume) { chats(); return offerHints(); } S.pics = []; playSound("ding"); im("hunter", X.hunter.unlocked).then(offerHints); },
  async 7(resume) {
    note(); if (resume) { calm = true; chats(); return void flood(); }
    chats(); front(wins.get("note")); await wait(T.noteBeforeBug); await say("bugAngry", X.bugFile); flood(); playSound("laugh"); say("bug", X.bugPopups); await wait(T.popupsBeforeHunter); await im("hunter", X.hunter.popups);
    const how = ask("hunter", [X.hunter.popupsHow]); tries = 0; stepIn = () => { const c = choices; stepIn = choices = null; drawChoices(); c.pick(null); };
    const asked = await how; stepIn = null; calm = true; openChat("hunter");
    await converse("hunter", asked ? X.hunter.popupsAsked : X.hunter.popupsIgnored); await converse("hunter", X.hunter.popupsCode); done();
  },
  async 8(resume) {
    if (!resume) {
      const b = el("img", "bomb"); b.src = IMAGES.bomb; b.style.animationDuration = T.bombDrop + "ms"; $("fx").append(b); playSound("ohno"); await wait(T.bombDrop); b.remove();
      const x = el("div", "boom"); x.style.animationDuration = T.explosion + "ms"; $("fx").append(x); playSound("bomb"); await wait(T.explosion * 0.5); clearPopups(); note(); chats(); await wait(T.explosion * 0.5); x.remove();
      await say("bugAngry", X.bugCockroach); await im("hunter", X.hunter.mantis);
    }
    clearPopups(); note(); chats(); done(); offerHints();
    if (!S.flags.decoded) { await ask("hunter", [X.hunter.decoded], true); S.flags.decoded = true; save(); closeWin("hint"); drawChoices(); }
    if (!S.flags.seek) { await im("hunter", X.hunter.regulator); S.flags.seek = true; save(); }
    if (!S.flags.found) { await ask("hunter", [X.hunter.found]); S.flags.found = true; save(); }
    if (!S.flags.placed) { await im("hunter", X.hunter.place); S.flags.placed = true; save(); drawChoices(); }
  },
  async 9(resume) {
    done(); if (resume) chats(); else { chats(); await mantisProgram(true); playSound("riff"); await say("bugAngry", X.bugMantis); await chase(true); }
    if (resume) mantisProgram(false);
    chaseAgain(); if (!resume) await im("hunter", X.hunter.waiting);
    const asked = S.flags.asked ||= []; let left;
    while ((left = X.hunter.afterMantis.filter(q => !asked.includes(q.say))).length) { const q = await ask("hunter", left); asked.push(q.say); save(); await im("hunter", q.reply.map(results)); }
  },
  async 10(resume) { if (!resume) await finale(); $("full").hidden = false; done(); party(); }
};
const clearPopups = () => [...wins.keys()].filter(k => k.startsWith("pop")).forEach(closeWin);
function goTo(n, resume = false) {
  n = Math.max(1, Math.min(FINALE, n)); epoch++; imQ = Promise.resolve(); sayQ = Promise.resolve(); idle = null; talking = false; choices = null; skip = () => {}; calm = puzzled = testing = false; stepIn = null;
  if (!resume) { const t = Date.now(); if (S.began) S.times[S.step] = (S.times[S.step] || 0) + t - (S.stepAt || S.began); S.stepAt = t; }
  if (!resume) S.base = copy(S.logs); else if (!S.ready) S.logs = copy(S.base);
  if (!resume || !S.ready) { S.ready = false; S.flags = {}; } S.flags.loading = false; const ready = resume && S.ready; S.step = n;
  if (!resume) S.attempt = "";
  // chats and the buddy list stay open from step to step
  for (const [k, w] of [...wins]) { if (n > 1 && (k.startsWith("chat-") || k === "buddies")) w.style.zIndex = ++z; else if (!(n === 8 && !resume && k.startsWith("pop"))) closeWin(k); }
  drawChoices(); Object.keys(NAMES).forEach(who => typing(who, false));
  $("fx").replaceChildren(); $("full").hidden = $("replay").hidden = true; hideAsst(); screenEl.classList.remove("glitch"); folderN = 0;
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
  $("replay").hidden = false; playSound("win"); const title = bigText(X.finale.end); let stars = []; const e = epoch;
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
  again: only([7], () => { X.hunter.again.forEach(t => deliver("hunter", t)); }, "Not on the popups step"),
  louder: only([7], () => { X.hunter.louder.forEach(t => deliver("hunter", t)); }, "Not on the popups step"),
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
  name: d => { S.name = String(d.name || "").trim().slice(0, 24); save(); document.querySelectorAll(".log b.me").forEach(b => b.textContent = aim() + ": "); document.querySelectorAll(".user").forEach(u => u.textContent = loginName()); },
  reset: () => { S = { ...blank(), name: S.name }; localStorage.setItem(SAVE, JSON.stringify(S)); setTimeout(() => location.reload(), 400); }
};
const acks = new Map();
function report() { if (ME) send("state", { team: TEAM, name: S.name, aim: aim(), step: S.step, ready: S.ready, powered, sound: soundOK(), attempt: S.attempt, cd: !!S.flags.cd, loading: !!S.flags.loading, clock: now().toLocaleTimeString("en-US"), hints: S.hints, hintKey: hintKey(), used: hintsUsed(), results: S.step > 8 ? results(X.runner.results) : "", penalty: clock(penalty()), time: clock(played()), score: clock(played() + penalty()), tail: S.tail }); }
const send = connectRoom((type, d, id) => {
  if (!ME) return; if (type === "hello") return report();
  if (type !== "cmd" || (d.team && d.team !== TEAM)) return;
  let note = powered || d.do === "reset" || d.do === "name" ? commands[d.do]?.(d) : "Waiting for a click on the start screen"; if (typeof note !== "string") note = "";
  const a = { id, team: TEAM, note }; acks.set(id, a); send("ack", a); report();
}, ok => { if (ok) report(); }, id => { if (acks.has(id)) send("ack", acks.get(id)); });

/* Backup keys if the internet drops: hold Ctrl+Alt (Ctrl+Option on a Mac) */
const KEYS = { KeyN: "next", KeyB: "back", KeyR: "cdRight", KeyW: "cdWrong", KeyS: "shock", KeyA: "again", KeyL: "louder", KeyC: "cleared", KeyM: "mantis", KeyF: "finale" };
addEventListener("keydown", e => { if (powered && e.ctrlKey && e.altKey && KEYS[e.code]) { e.preventDefault(); e.stopPropagation(); commands[KEYS[e.code]]({}); } }, true);
addEventListener("contextmenu", e => e.preventDefault());

$("replay").textContent = X.finale.replay; $("replay").onclick = () => goTo(FINALE);

/* ---------- power on ---------- */
if (!ME) {
  $("boot").textContent = "OPP WORKSTATION SETUP\n\nWhich team uses this computer?\n";
  $("boot").append(...ANSWERS.teams.map(t => { const a = el("a", "", `Team ${t.team} (${t.color})`), q = new URLSearchParams(location.search); q.set("team", t.team); a.href = "?" + q; return a; }));
} else {
  document.title = `OPP Workstation ${ME.color}`;
  const b = $("boot"); b.innerHTML = `OPP-BIOS v2.0  (C) 1994 Olly &amp; Porter Press\n\nWorkstation ${ME.color}\nMemory test ... 64 MB OK\nYear 2000 test ... <b>SKIPPED</b>\n\n<b>Click to start</b>`;
  const go = () => { if (powered) return; powered = true; initAudio(); document.documentElement.requestFullscreen?.().catch(() => {}); b.append("\n\nStarting OPP Desktop..."); setTimeout(() => { b.hidden = true; goTo(S.step, true); }, T.bootTime); };
  b.onclick = go; setInterval(report, 3000); setInterval(tray, 250); drawIcons(); tray();
}
