/*
 * Screenshots shared from a payment app (GPay, PhonePe, bank app…) to this app.
 *
 * Safety: a shared screenshot is NEVER attached on its own. When the member reaches the "pay"
 * screen of a payment, we remember that exact payment (its ids, number, months and amount) on
 * this phone. When a screenshot arrives, the app shows that payment and asks "Add it here?";
 * the member can also pick another of their open payments. Nothing is uploaded without a tap.
 */
const PENDING_KEY = "share_target_payment";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const SHARE_CACHE = "share-target-v1";

/** Remember the payment the member is paying right now (called on its pay screen). */
export function rememberPayment(payment) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ ...payment, at: Date.now() }));
  } catch { /* optional */ }
}

export function rememberedPayment(userId) {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) || "null");
    if (!p || Date.now() - Number(p.at || 0) > MAX_AGE_MS) return null;
    if (userId != null && String(p.userId) !== String(userId)) return null; // another person on this phone
    return p;
  } catch {
    return null;
  }
}

export function forgetPayment() {
  try { localStorage.removeItem(PENDING_KEY); } catch { /* optional */ }
}

/** The screenshot the service worker kept for us (see public/push-sw.js). */
export async function readSharedFile(id) {
  if (!id || !("caches" in window)) return null;
  const cache = await caches.open(SHARE_CACHE);
  const res = await cache.match(`/shared/${id}`);
  if (!res) return null;
  const blob = await res.blob();
  const name = decodeURIComponent(res.headers.get("x-file-name") || "screenshot.jpg");
  return new File([blob], name, { type: blob.type || "image/jpeg" });
}

export async function clearSharedFile(id) {
  if (!id || !("caches" in window)) return;
  const cache = await caches.open(SHARE_CACHE);
  await cache.delete(`/shared/${id}`);
}
