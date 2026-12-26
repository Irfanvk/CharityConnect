/**
 * App updates, in one place (main.jsx starts it; PWAUpdatePrompt and Profile read it).
 *
 * A new version downloads in the background and then waits. It is switched on:
 *  - by itself, right after the app is opened, or when it comes back after 15+ minutes away,
 *    unless the person is busy (a window is open or they are typing) so nothing is lost;
 *  - otherwise when they tap "Update now" (shown on every phone, iPhones included).
 * Before, iPhones never showed "Update now", so they stayed on an old version until the app
 * was fully closed.
 */
import { useSyncExternalStore } from "react";
import { registerSW } from "virtual:pwa-register";
import { APP_VERSION } from "@/lib/appVersion";

const START_WINDOW_MS = 30 * 1000;      // "just opened": switch by itself in this time
const AWAY_MS = 15 * 60 * 1000;          // back after this long: also a safe moment
const CHECK_EVERY_MS = 30 * 60 * 1000;   // look for a new version while open

let state = { needRefresh: false, applying: false };
const listeners = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

let updateSW = null;
let registration = null;
let safeUntil = Date.now() + START_WINDOW_MS;
let hiddenAt = null;

/** True while the person is in the middle of something we must not reload under. */
function isBusy() {
  if (typeof document === "undefined") return true;
  if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return true;
  const el = document.activeElement;
  if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return true;
  return false;
}

/** Switch to the waiting version now (the page reloads once it has taken over). */
export async function applyUpdate() {
  if (state.applying) return;
  set({ applying: true });
  try {
    if (updateSW && state.needRefresh) await updateSW(true);
  } catch {
    // fall through to the reload below
  }
  // The new version reloads the page when it takes over; if that does not happen soon
  // (no waiting version, or the browser is slow), reload anyway.
  setTimeout(() => window.location.reload(), state.needRefresh ? 4000 : 0);
}

function maybeApplyByItself() {
  if (state.needRefresh && Date.now() <= safeUntil && !isBusy()) applyUpdate();
}

/** Ask the server for a new version now. */
export async function checkForUpdate() {
  try {
    await registration?.update();
  } catch {
    // offline: try again later
  }
}

/** The build on the server now (from /version.json), or null when it cannot be read. */
export async function fetchServerVersion() {
  try {
    const res = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.version === "string" ? data.version : null;
  } catch {
    return null;
  }
}

/**
 * Profile "Check for updates": returns "newest" | "updating" | "unknown".
 * When the server has a different build, the new version is fetched and switched on.
 */
export async function checkAndUpdate() {
  const server = await fetchServerVersion();
  if (!server) return "unknown";
  if (server === APP_VERSION) return "newest";
  await checkForUpdate();
  // Give the new version a few seconds to download, then switch.
  for (let i = 0; i < 16 && !state.needRefresh; i += 1) {
    await new Promise((r) => setTimeout(r, 500));
  }
  applyUpdate();
  return "updating";
}

export function startAppUpdates() {
  if (!("serviceWorker" in navigator)) return;
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      set({ needRefresh: true });
      maybeApplyByItself();
    },
    onRegisteredSW(_swUrl, reg) {
      if (!reg) return;
      registration = reg;
      setInterval(checkForUpdate, CHECK_EVERY_MS);
    },
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      hiddenAt = Date.now();
      return;
    }
    const away = hiddenAt ? Date.now() - hiddenAt : 0;
    hiddenAt = null;
    if (away >= AWAY_MS) {
      safeUntil = Date.now() + START_WINDOW_MS;
      maybeApplyByItself();
    }
    checkForUpdate();
  });

  window.addEventListener("online", checkForUpdate);
}

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** { needRefresh, applying } for React. */
export function useAppUpdate() {
  return useSyncExternalStore(subscribe, () => state, () => state);
}
