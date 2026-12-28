import { api, DEFAULTS, describe } from "./shared.js";

const REPEAT_MS = 110_000;

/** Sends the tab that plays sound now. The browser stops this script when idle, so all state is in storage. */
async function update() {
  const state = await chrome.storage.local.get({ ...DEFAULTS, sent: "", sentAt: 0 });
  if (state.pending) return connect(state.pending);
  if (!state.token) return;

  let now = null;
  if (!state.paused) {
    const tabs = await chrome.tabs.query({ audible: true });
    // The tab in front wins when two play.
    tabs.sort((a, b) => Number(b.active) - Number(a.active));
    now = tabs.map((tab) => describe(tab, state)).find(Boolean) ?? null;
  }

  const text = JSON.stringify(now);
  const same = text === state.sent;
  if (same && (!now || Date.now() - state.sentAt < REPEAT_MS)) return;
  const since = same && state.now ? state.now.since : Date.now();
  const body = now ? { ...now, since } : {};
  const { status } = await api("POST", state.token, body);
  if (status === 200) await chrome.storage.local.set({ now: now && body, sent: text, sentAt: Date.now(), problem: "" });
  else if (status === 401) await chrome.storage.local.set({ token: null, username: "", now: null, sent: "" });
  else await chrome.storage.local.set({ problem: "Cannot reach AuraBio. Trying again soon." });
}

async function connect(pending) {
  const { status, data } = await api("GET", pending.token);
  if (status === 200) await chrome.storage.local.set({ token: pending.token, username: data.username, pending: null, sent: "", problem: "" });
  else if (Date.now() > pending.until) await chrome.storage.local.set({ pending: null });
}

// Songs change the title and the sound state many times in a row: wait for it to settle, one run at a time.
let timer;
let running = Promise.resolve();
const soon = (ms = 1500) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    running = running.then(update).catch(console.error);
  }, ms);
};

chrome.tabs.onUpdated.addListener((_id, change) => {
  if ("audible" in change || change.title || change.url || change.status === "complete") soon();
});
chrome.tabs.onRemoved.addListener(() => soon());
chrome.tabs.onActivated.addListener(() => soon());
chrome.storage.onChanged.addListener((changes) => {
  if (["token", "paused", "titles", "off"].some((key) => key in changes)) soon(100);
});
chrome.runtime.onMessage.addListener((message) => {
  if (message === "check") soon(0);
});
chrome.runtime.onInstalled.addListener(() => chrome.alarms.create("repeat", { periodInMinutes: 1 }));
chrome.runtime.onStartup.addListener(() => chrome.alarms.create("repeat", { periodInMinutes: 1 }));
chrome.alarms.onAlarm.addListener(() => soon(0));
