import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Fingerprint, Loader2, Trash2, X } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/lib/AuthContext";
import { useT } from "@/lib/appLanguage";
import { createPasskey, markPasskeyAdded, passkeyAddedHere, passkeyCancelled, passkeysAvailable } from "@/lib/passkeys";

/* Fingerprint / face sign-in: turn it on for this phone, see and remove the ones added. */

export async function addPasskeyHere() {
  const { options, challenge_token } = await charityClient.auth.passkeys.registerOptions();
  const credential = await createPasskey(options);
  const row = await charityClient.auth.passkeys.register(credential, challenge_token);
  markPasskeyAdded(true);
  return row;
}

const errorText = (e) => {
  const d = e?.data?.detail;
  return (typeof d === "string" && d) || (Array.isArray(d) && d[0]?.msg) || e?.message || "Please try again.";
};

export default function PasskeySettings() {
  const { t } = useT();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [available, setAvailable] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { passkeysAvailable().then(setAvailable); }, []);

  const { data, isLoading } = useQuery({ queryKey: ["passkeys"], queryFn: () => charityClient.auth.passkeys.list() });
  const items = data?.items || [];

  const turnOn = async () => {
    setBusy(true);
    try {
      await addPasskeyHere();
      await queryClient.invalidateQueries({ queryKey: ["passkeys"] });
      toast({ title: t("Fingerprint sign-in is on for this phone") });
    } catch (e) {
      if (!passkeyCancelled(e)) toast({ title: t("Could not turn it on"), description: errorText(e), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };
  const remove = async (item) => {
    try {
      await charityClient.auth.passkeys.remove(item.id);
      if (items.length <= 1) markPasskeyAdded(false);
      await queryClient.invalidateQueries({ queryKey: ["passkeys"] });
      toast({ title: t("Removed") });
    } catch (e) {
      toast({ title: t("Could not remove it"), description: errorText(e), variant: "destructive" });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><Fingerprint className="h-5 w-5" /></span>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{t("Sign in with fingerprint")}</p>
          <p className="text-sm text-slate-500">{t("Use your phone's fingerprint, face or screen lock instead of the password. Your fingerprint never leaves your phone.")}</p>
        </div>
      </div>
      {available === false ? (
        <p className="text-sm text-slate-500">{t("This phone or browser does not support it.")}</p>
      ) : (
        <Button onClick={turnOn} disabled={busy || available === null} className="h-11 gap-2 bg-emerald-600 hover:bg-emerald-700">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Fingerprint className="h-4 w-4" />}
          {passkeyAddedHere() ? t("Add it again on this phone") : t("Turn on for this phone")}
        </Button>
      )}
      {isLoading ? null : items.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
          {items.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
              <span>{p.label}<span className="block text-xs text-slate-500">{p.last_used_at ? t("Last used {date}", { date: new Date(p.last_used_at).toLocaleDateString() }) : t("Not used yet")}</span></span>
              <button type="button" onClick={() => remove(p)} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600" aria-label={t("Remove")}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const OFFER_KEY = "passkey_offer_dismissed";

/** Once per phone, after signing in with the password: "Sign in faster next time?" */
export function PasskeyOffer() {
  const { t } = useT();
  const { toast } = useToast();
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    let dismissed = false;
    try { dismissed = localStorage.getItem(OFFER_KEY) === "1"; } catch { dismissed = true; }
    if (!user?.id || dismissed || passkeyAddedHere()) return undefined;
    passkeysAvailable().then((ok) => { if (alive && ok) setShow(true); });
    return () => { alive = false; };
  }, [user?.id]);
  if (!show) return null;
  const close = () => { try { localStorage.setItem(OFFER_KEY, "1"); } catch { /* optional */ } setShow(false); };
  const yes = async () => {
    setBusy(true);
    try {
      await addPasskeyHere();
      toast({ title: t("Fingerprint sign-in is on for this phone") });
      close();
    } catch (e) {
      if (!passkeyCancelled(e)) toast({ title: t("Could not turn it on"), description: errorText(e), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-[9990] mx-auto max-w-md rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xl lg:bottom-4 dark:border-emerald-900 dark:bg-slate-900">
      <button type="button" onClick={close} aria-label={t("Not now")} className="absolute right-2 top-2 rounded-full p-1 text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
      <p className="flex items-center gap-2 pr-6 font-semibold text-slate-900 dark:text-white"><Fingerprint className="h-5 w-5 text-emerald-600" />{t("Sign in faster next time?")}</p>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t("Use your fingerprint or face instead of typing the password.")}</p>
      <div className="mt-3 flex gap-2">
        <Button onClick={yes} disabled={busy} className="h-11 flex-1 gap-2 bg-emerald-600 hover:bg-emerald-700">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Fingerprint className="h-4 w-4" />}{t("Yes, turn it on")}
        </Button>
        <Button variant="outline" onClick={close} className="h-11">{t("Not now")}</Button>
      </div>
    </div>
  );
}

/** Superadmins hold the keys to everything: until they turn on fingerprint sign-in, remind them
 *  at the top of the app (once per visit; "Later" hides it until the app is opened again). */
export function SuperadminPasskeyNudge() {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isSuper = String(user?.role || "").toLowerCase() === "superadmin";
  const [hidden, setHidden] = useState(() => { try { return sessionStorage.getItem("super_passkey_later") === "1"; } catch { return false; } });
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (isSuper) passkeysAvailable().then(setAvailable); }, [isSuper]);
  const { data } = useQuery({ queryKey: ["passkeys"], queryFn: () => charityClient.auth.passkeys.list(), enabled: isSuper && available && !hidden });
  if (!isSuper || !available || hidden || !data || (data.items || []).length > 0) return null;
  const later = () => { try { sessionStorage.setItem("super_passkey_later", "1"); } catch { /* optional */ } setHidden(true); };
  const turnOn = async () => {
    setBusy(true);
    try {
      await addPasskeyHere();
      await queryClient.invalidateQueries({ queryKey: ["passkeys"] });
      toast({ title: "Fingerprint sign-in is on for this phone" });
    } catch (e) {
      if (!passkeyCancelled(e)) toast({ title: "Could not turn it on", description: errorText(e), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mb-4 flex flex-col gap-2 rounded-2xl border border-violet-300 bg-violet-50 p-3 text-sm text-violet-950 sm:flex-row sm:items-center dark:border-violet-800 dark:bg-violet-950/30 dark:text-violet-100">
      <Fingerprint className="h-6 w-6 shrink-0 text-violet-700" />
      <p className="flex-1"><b>Protect your superadmin account.</b> Turn on fingerprint sign-in: nobody can sign in as you with just the password from a look-alike page.</p>
      <div className="flex shrink-0 gap-2">
        <Button onClick={turnOn} disabled={busy} className="h-10 gap-1 bg-violet-700 hover:bg-violet-800">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Turn on</Button>
        <Button variant="outline" onClick={later} className="h-10 bg-white">Later</Button>
      </div>
    </div>
  );
}
