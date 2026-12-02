// The page draws what the core returns and decides nothing (PC-2).
//
// The calendar file lives on this device (T5). Each tap goes to the page's
// own copy of the core with the file text; when the core returns a new file,
// the page keeps it before drawing the screen it came with (PC-10).
// A button the core marks `ask` needs a browser step first: `export` saves a
// copy of the file, `import` picks a copy whose text is the value sent.
import init, { door } from "./pkg/tool_shim.js?v=c8a13280da9d";
import { held, keep, worker, saveCopy, pickCopy } from "./save/store.js?v=c8a13280da9d";

const el = (id) => document.getElementById(id);
const make = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

let file = "";
let view = { screen: "day" };
let busy = false;

const moment = () => ({ now_ms: Date.now(), zone_minutes: -new Date().getTimezoneOffset() });
const request = (action, value) => ({ action, value, view, waiting: 0 });
const ask = (m, req) => JSON.parse(door(file, JSON.stringify(m), JSON.stringify(req)));
const say = (text) => (el("message").textContent = text);

function adopt(reply) {
  if (reply.error) {
    say(reply.error);
    return;
  }
  say("");
  if (typeof reply.ok.file === "string") {
    keep(reply.ok.file);
    file = reply.ok.file;
  }
  draw(reply.ok.screen);
}

async function press(b, value) {
  if (busy) return;
  busy = true;
  try {
    if (b.ask === "export") {
      await saveCopy(b.value, file);
      return;
    }
    if (b.ask === "import") {
      value = await pickCopy();
      if (value === null) return;
    }
    adopt(ask(moment(), request(b.action, value)));
  } finally {
    busy = false;
  }
}

function button(b, cls, onPress) {
  const node = make("button", [cls, b.on ? "on" : ""].filter(Boolean).join(" "));
  node.type = "button";
  node.append(make("span", "label", b.label));
  if (b.note) node.append(make("span", "note", b.note));
  if (b.name) node.setAttribute("aria-label", b.name);
  if (b.on) node.setAttribute("aria-pressed", "true");
  node.disabled = !b.enabled;
  node.dataset.action = b.action;
  node.dataset.place = b.place;
  node.addEventListener("click", onPress || (() => press(b, b.value)));
  return node;
}

function item(b) {
  if (!b.side) return button(b);
  const pair = make("div", "pair");
  pair.append(button(b), button(b.side, "side"));
  return pair;
}

function line(l) {
  const cls = l.google ? "line google" : "line";
  if (l.tap) return button(l.tap, cls);
  const node = make("div", cls);
  node.append(make("span", "label", l.text));
  if (l.note) node.append(make("span", "note", l.note));
  return node;
}

function section(s) {
  const box = make("section", s.layout);
  if (s.heading) box.append(make("h2", "", s.heading));
  const list = make("div", "items " + s.layout);
  s.heads.forEach((h) => list.append(make("span", "head", h)));
  for (let i = 0; i < s.lead; i++) list.append(make("span", "blank"));
  s.buttons.forEach((b) => list.append(item(b)));
  s.lines.forEach((l) => list.append(line(l)));
  if (list.childElementCount) box.append(list);
  s.notes.forEach((n) => box.append(make("p", "note", n)));
  return box;
}

function field(f) {
  const wrap = make("div", "field");
  const label = make("label", "", f.label);
  const input = make("input");
  input.id = "name";
  input.maxLength = f.max;
  input.autocomplete = "off";
  input.enterKeyHint = "done";
  label.htmlFor = "name";
  const save = { label: f.submit, action: f.action, value: "", place: "here", on: false, enabled: true };
  const send = () => press(save, input.value);
  input.addEventListener("keydown", (e) => e.key === "Enter" && send());
  wrap.append(label, input, button(save, "save", send));
  return wrap;
}

function draw(ui) {
  const moved = view.screen !== ui.view.screen;
  view = ui.view;
  document.body.dataset.screen = ui.screen;
  el("title").textContent = ui.title;
  el("top").replaceChildren(...ui.top.map((b) => button(b)));
  el("tabs").replaceChildren(...ui.tabs.map((b) => button(b)));
  el("warning").textContent = ui.warning || "";
  el("sections").replaceChildren(...ui.sections.map(section));
  el("field").replaceChildren(...(ui.field ? [field(ui.field)] : []));
  el("bottom").replaceChildren(...ui.bottom.map((b) => button(b)));
  if (ui.field) el("name").focus();
  if (moved) window.scrollTo(0, 0);
}

// Draws today again when the app comes back, so the day is never stale.
const show = () => adopt(ask(moment(), request("show", "")));

async function main() {
  await init();
  file = held();
  adopt(ask(moment(), request("go.today", "")));
  worker();
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && show());
  document.body.dataset.ready = "true";
}

main();
