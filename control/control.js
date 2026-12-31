/* Runner page: shows and controls all four stations. */
const $ = id => document.getElementById(id), X = SCRIPT;
const el = (tag, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const STEP = ["", "Login", "Mr. Staples and the CDs", "Scan, bug and CEO", "Registers", "Folder password", "File System", "Popups", "Map and mantis", "Waiting for finale", "Finale"];
const WHO = { hunter: "Hunter", ceo: "CEO", bug: "Bug", staples: "Staples" };
const MAIN = { 2: [["Right CD", "cdRight"], ["Wrong CD", "cdWrong"]], 4: [["Shock!", "shock"]], 7: [["Again", "again"], ["Louder", "louder"], ["Popups cleared", "cleared"]], 8: [["Mantis summoned", "mantis"]] };
const teams = {}; let relay = false, toastT;
function toast(t) { $("toast").textContent = t; $("toast").hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $("toast").hidden = true, 5000); }
// Names are kept here too, so they can be entered before a station is connected
const NAMES_KEY = "y2k-names-" + ROOM; let names = {}; try { names = JSON.parse(localStorage.getItem(NAMES_KEY)) || {}; } catch {}
const live = t => Date.now() - t.seen < 10000;

/* Commands are resent until every targeted station confirms */
const pending = new Map();
function cmd(team, d) {
  const need = new Set((team ? [team] : [1, 2, 3, 4]).filter(n => team || live(teams[n]))); if (!need.size) return toast("No stations are connected");
  const data = { ...d, team }, id = send("cmd", data); if (d.do !== "typing") pending.set(id, { data, need, tries: 1 });
}
setInterval(() => { for (const [id, p] of pending) { if (p.tries++ >= 5) { pending.delete(id); toast(`Team ${[...p.need].join(", ")} did not get that. Check the connection, then try again.`); } else send("cmd", p.data, id); } }, 1500);
function button(text, fn, cls) { const b = el("button", cls, text); b.type = "button"; b.onclick = fn; return b; }
function sender(form, who, input, team) { form.onsubmit = e => { e.preventDefault(); const text = input.value.trim(); if (!text) return; input.value = ""; cmd(team, { do: "say", who: who.value, text }); }; }
const options = s => s.append(...Object.entries(WHO).map(([v, t]) => { const o = el("option", "", t); o.value = v; return o; }));

for (const a of ANSWERS.teams) {
  const n = a.team, t = teams[n] = { seen: 0, state: null, step: 0 }, s = t.box = el("section", "team"); s.style.setProperty("--c", a.hex);
  const fill = x => x.replace(/\{(\w+)\}/g, (m, k) => ({ cd: a.correctCD, registers: a.registers, first: a.registers[0], second: a.registers[1], color: a.color.toLowerCase(), phrase: X.teams[n].yell, code: X.teams[n].code })[k] ?? m);
  const top = el("div", "top"); t.link = el("span", "off", "Not connected"); top.append(el("b", "", `Team ${n} (${a.color})`), t.link);
  t.name = el("div", "step", "-"); t.tip = el("div", "tip"); t.last = el("div"); t.score = el("div"); t.results = el("div", "results"); t.results.hidden = true; t.main = el("div", "btns"); t.log = el("div", "log"); t.hints = el("div", "hints");
  const nf = el("form"), ni = t.nameIn = el("input"); ni.autocomplete = "off"; ni.maxLength = 24; ni.placeholder = "Team name"; ni.setAttribute("aria-label", `Name for team ${n}`); ni.value = names[n] || ""; nf.append(ni, el("button", "", "Set name")); t.aim = el("div");
  nf.onsubmit = e => { e.preventDefault(); names[n] = ni.value.trim(); try { localStorage.setItem(NAMES_KEY, JSON.stringify(names)); } catch {} ni.blur(); if (live(t)) cmd(n, { do: "name", name: names[n] }); else toast(`Saved. Team ${n} gets its name when it connects.`); };
  const form = el("form"), who = el("select"), input = el("input"); who.setAttribute("aria-label", "Send as"); options(who); input.autocomplete = "off"; input.placeholder = "Message"; input.setAttribute("aria-label", `Message to team ${n}`); form.append(who, input, el("button", "", "Send")); sender(form, who, input, n);
  let typed = 0; input.oninput = () => { if (who.value !== "hunter" && who.value !== "ceo") return; if (!input.value) { typed = 0; cmd(n, { do: "typing", who: who.value, on: false }); } else if (Date.now() - typed > 3000) { typed = Date.now(); cmd(n, { do: "typing", who: who.value, on: true }); } };
  const more = el("details"), mb = el("div", "btns"), jump = el("select"); jump.setAttribute("aria-label", "Jump to step"); jump.style.width = "auto"; STEP.forEach((x, i) => { if (i) { const o = el("option", "", `${i}. ${x}`); o.value = i; jump.append(o); } });
  mb.append(button("Glitch", () => cmd(n, { do: "glitch" })), button("Replay this step", () => cmd(n, { do: "restart" })), jump, button("Jump", () => cmd(n, { do: "goto", step: +jump.value })), button("Reset team", () => confirm(`Reset team ${n} to the login screen?`) && cmd(n, { do: "reset" }))); more.append(el("summary", "", "More"), mb);
  const nav = el("div", "btns"); nav.append(button("Back a step", () => cmd(n, { do: "back" })), button("Skip to next step", () => cmd(n, { do: "next" })));
  s.append(top, nf, t.aim, t.name, t.tip, t.last, t.results, t.score, t.main, t.log, form, t.hints, nav, more); $("teams").append(s);
  t.draw = () => {
    const d = t.state; if (!d) return;
    if (!d.name && names[n] && ![...pending.values()].some(p => p.data.do === "name" && p.need.has(n))) cmd(n, { do: "name", name: names[n] });
    if (d.name && document.activeElement !== t.nameIn && names[n] === undefined) t.nameIn.value = d.name;
    t.aim.textContent = "AIM name: " + d.aim; t.name.textContent = `Step ${d.step}: ${STEP[d.step]}`; t.tip.textContent = fill(X.runner[d.step]);
    t.last.textContent = d.loading ? "CD loading..." : d.step === 2 && d.cd ? "Right CD is in. They need to double-click it." : d.attempt ? "Last answer: " + d.attempt : ""; t.last.hidden = !t.last.textContent;
    t.score.textContent = (d.used && !d.results ? `Hints asked for: ${d.used} (+${d.penalty})` : ""); t.score.hidden = !t.score.textContent; t.results.textContent = d.results || ""; t.results.hidden = !d.results;
    const end = t.log.scrollHeight - t.log.scrollTop - t.log.clientHeight < 30;
    t.log.replaceChildren(...d.tail.map(m => { const r = el("div", m.me ? "me" : ""); r.append(el("b", "", (m.me ? d.aim || "Team" : WHO[m.who]) + ": "), m.text); return r; })); if (end) t.log.scrollTop = 1e9;
    const set = d.hintKey ?? d.step, got = d.hints?.[set] || 0, key = d.step + ":" + set + ":" + got; if (t.key === key) return; t.key = key;
    t.main.replaceChildren(...(MAIN[d.step] || []).map(([x, c]) => button(x, () => cmd(n, { do: c }), "main")));
    const h = X.hints[set] || []; t.hints.replaceChildren(...(h.length ? [el("div", "lab", "Hints (free when you send them)")] : []), ...h.map((q, i) => button((i < got ? "✓ " : "") + fill(q.text), () => cmd(n, { do: "say", who: q.from, text: q.text }))));
  };
  t.tab = button(`Team ${n}`, () => pick(n)); t.tab.style.setProperty("--c", a.hex); $("tabs").append(t.tab);
}
function pick(n) { for (const [k, t] of Object.entries(teams)) { t.box.classList.toggle("sel", k == n); t.tab.classList.toggle("sel", k == n); } } pick(1);
options($("allwho")); sender($("allform"), $("allwho"), $("alltext"), 0);
$("allbtns").append(
  button("Start finale", () => { const late = Object.entries(teams).filter(([, t]) => live(t) && t.state.step < 9).map(([n]) => n), gone = Object.entries(teams).filter(([, t]) => !live(t)).map(([n]) => n);
    if (confirm((late.length ? `Team ${late.join(", ")} hasn't summoned the mantis yet.\n` : "") + (gone.length ? `Team ${gone.join(", ")} isn't connected.\n` : "") + "Start the finale on every connected screen?")) cmd(0, { do: "finale" }); }, "main"),
  button("Glitch", () => cmd(0, { do: "glitch" })), button("Laugh", () => cmd(0, { do: "sound", name: "laugh" })), button("Alarm", () => cmd(0, { do: "sound", name: "alarm" })),
  button("Reset all", () => confirm("Reset all four teams to the login screen?") && cmd(0, { do: "reset" })));
$("call").append(...X.runner.call.map(p => el("p", "", p)));
function status() {
  $("relay").textContent = relay ? "Online" : "Offline, retrying";
  for (const [n, t] of Object.entries(teams)) { const l = live(t); t.link.className = l && t.state.powered && t.state.sound ? "on" : "off"; t.link.textContent = !l ? "Not connected" : !t.state.powered ? "Click its start screen" : !t.state.sound ? "Sound is off: click its screen" : t.state.clock; t.tab.textContent = `Team ${n}${l ? ": " + t.state.step : ""}`; }
}
const send = connectRoom((type, d) => {
  const t = teams[d.team]; if (!t) return;
  if (type === "ack") { const p = pending.get(d.id); if (p) { p.need.delete(d.team); if (!p.need.size) pending.delete(d.id); if (d.note) toast(`Team ${d.team}: ${d.note}`); } }
  if (type === "state") { t.state = d; t.seen = Date.now(); t.draw(); status(); }
}, ok => { relay = ok; status(); if (ok) send("hello"); });
setInterval(status, 1000); setTimeout(() => send("hello"), 300);
const awake = () => navigator.wakeLock?.request("screen").catch(() => {}); document.addEventListener("visibilitychange", () => { if (!document.hidden) awake(); }); document.addEventListener("click", awake, { once: true });
