/*
 * Fingerprint / face sign-in (WebAuthn passkeys) in the browser: turn the server's options
 * into what the phone needs, and the phone's answer back into JSON for the server.
 */

const toBytes = (b64url) => {
  const b64 = String(b64url).replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
  const bin = atob(b64 + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out.buffer;
};

const toB64url = (buf) => {
  if (!buf) return null;
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

/** True when this phone / computer can use its own fingerprint, face or screen lock. */
export async function passkeysAvailable() {
  try {
    if (!window.PublicKeyCredential || !navigator.credentials) return false;
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

function credentialJSON(cred) {
  const r = cred.response;
  const response = { clientDataJSON: toB64url(r.clientDataJSON) };
  if (r.attestationObject) {
    response.attestationObject = toB64url(r.attestationObject);
    if (typeof r.getTransports === "function") response.transports = r.getTransports();
  }
  if (r.authenticatorData) response.authenticatorData = toB64url(r.authenticatorData);
  if (r.signature) response.signature = toB64url(r.signature);
  if (r.userHandle) response.userHandle = toB64url(r.userHandle);
  return {
    id: cred.id,
    rawId: toB64url(cred.rawId),
    type: cred.type,
    authenticatorAttachment: cred.authenticatorAttachment || undefined,
    clientExtensionResults: cred.getClientExtensionResults ? cred.getClientExtensionResults() : {},
    response,
  };
}

/** Ask the phone to make a passkey from the server's registration options. */
export async function createPasskey(options) {
  const publicKey = {
    ...options,
    challenge: toBytes(options.challenge),
    user: { ...options.user, id: toBytes(options.user.id) },
    excludeCredentials: (options.excludeCredentials || []).map((c) => ({ ...c, id: toBytes(c.id) })),
  };
  const cred = await navigator.credentials.create({ publicKey });
  return credentialJSON(cred);
}

/** Ask the phone to sign in with its passkey (shows the fingerprint / face prompt). */
export async function getPasskey(options) {
  const publicKey = {
    ...options,
    challenge: toBytes(options.challenge),
    allowCredentials: (options.allowCredentials || []).map((c) => ({ ...c, id: toBytes(c.id) })),
  };
  const cred = await navigator.credentials.get({ publicKey });
  return credentialJSON(cred);
}

/** "Cancelled" is not an error worth shouting about. */
export const passkeyCancelled = (e) => ["NotAllowedError", "AbortError"].includes(e?.name);

const ADDED_KEY = "passkey_on_this_device";
export const passkeyAddedHere = () => { try { return localStorage.getItem(ADDED_KEY) === "1"; } catch { return false; } };
export const markPasskeyAdded = (on = true) => { try { if (on) localStorage.setItem(ADDED_KEY, "1"); else localStorage.removeItem(ADDED_KEY); } catch { /* optional */ } };
