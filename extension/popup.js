import { api, DEFAULTS, SITE, SITES } from "./shared.js";

const $ = (id) => document.getElementById(id);
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
const save = (values) => chrome.storage.local.set(values);
const read = () => chrome.storage.local.get(DEFAULTS);

async function draw() {
  const state = await read();
  $("welcome").hidden = Boolean(state.token || state.pending);
  $("waiting").hidden = !state.pending;
  $("main").hidden = !state.token || Boolean(state.pending);
  $("code").textContent = state.pending?.code ?? "";
  $("page").textContent = `aurabio.app/${state.username}`;
  $("page").href = `${SITE}/${state.username}`;
  $("title").textContent = state.paused ? "Paused" : (state.now?.name ?? "Nothing right now");
  $("detail").textContent = state.paused ? "" : (state.now?.detail ?? "");
  $("problem").textContent = state.problem;
  $("pause").textContent = state.paused ? "Resume" : "Pause";
  $("titles").checked = state.titles;
  for (const box of $("sites").querySelectorAll("input")) box.checked = !state.off.includes(box.value);
}

for (const [host, site] of Object.entries(SITES)) {
  const label = document.createElement("label");
  const box = Object.assign(document.createElement("input"), { type: "checkbox", value: host });
  box.setAttribute("role", "switch");
  box.addEventListener("change", async () => {
    const { off } = await read();
    save({ off: box.checked ? off.filter((h) => h !== host) : [...off, host] });
  });
  label.append(site.name, box);
  $("sites").append(label);
}

$("connect").addEventListener("click", async () => {
  // The key stays here. The page only gets its hash.
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const device = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  const code = `${device.slice(0, 3)}-${device.slice(3, 6)}`.toUpperCase();
  await save({ pending: { token, code, until: Date.now() + 10 * 60_000 } });
  chrome.tabs.create({ url: `${SITE}/connect?source=web&device=${device}` });
});
$("cancel").addEventListener("click", () => save({ pending: null }));
$("pause").addEventListener("click", async () => save({ paused: !(await read()).paused }));
$("titles").addEventListener("change", (event) => save({ titles: event.target.checked }));
$("disconnect").addEventListener("click", async () => {
  const { token } = await read();
  await save({ token: null, username: "", now: null, sent: "" });
  await api("DELETE", token);
});

chrome.storage.onChanged.addListener(draw);
draw();
chrome.runtime.sendMessage("check").catch(() => {});
