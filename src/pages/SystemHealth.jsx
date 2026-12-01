import React from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, CircleHelp, HardDrive, Loader2, RefreshCw, Server, Smartphone, XCircle } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";

/*
 * Superadmins: is everything working? Green / amber / red checks from the server (duplicates,
 * members waiting, nightly backup and Drive copy, phone notifications, WhatsApp, automatic
 * reminders, superadmins with fingerprint sign-in, admins with a member record), and whether
 * the app on this phone is as new as the server (a hosting problem shows up here).
 */

const ICON = { ok: [CheckCircle2, "text-emerald-600"], warn: [CircleHelp, "text-amber-600"], bad: [XCircle, "text-rose-600"] };

// VITE_APP_VERSION = "YYYYMMDD.HHMM-<commit>"
function appBuild() {
  const v = String(import.meta.env.VITE_APP_VERSION || "");
  const m = /^(\d{4})(\d{2})(\d{2})\.(\d{2})(\d{2})/.exec(v);
  return { version: v || "unknown", date: m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])) : null };
}

export default function SystemHealth() {
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin", "health"],
    queryFn: () => charityClient.admin.health(),
  });
  const app = appBuild();
  const serverDate = data?.server?.date ? new Date(data.server.date) : null;
  const behindDays = app.date && serverDate ? Math.floor((serverDate - app.date) / 86400000) : null;
  const appBehind = behindDays !== null && behindDays >= 2;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">System health</h1>
          <p className="text-sm text-slate-500">{isLoading ? "Checking…" : data ? `${data.bad} problem${data.bad === 1 ? "" : "s"} · ${data.warn} to look at` : ""}</p>
        </div>
        <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="gap-2 bg-white">
          {isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}Check again
        </Button>
      </div>

      {/* The app vs the server */}
      <section className={`rounded-2xl border p-4 ${appBehind ? "border-rose-300 bg-rose-50" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
        <p className="mb-2 flex items-center gap-2 font-semibold">{appBehind ? <AlertTriangle className="h-5 w-5 text-rose-600" /> : <CheckCircle2 className="h-5 w-5 text-emerald-600" />}Versions</p>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p className="flex items-center gap-2"><Smartphone className="h-4 w-4 text-slate-500" />App: <b>{app.date ? app.date.toLocaleString() : app.version}</b></p>
          <p className="flex items-center gap-2"><Server className="h-4 w-4 text-slate-500" />Server: <b>{serverDate ? serverDate.toLocaleString() : "unknown"}</b>{data?.server?.commit ? ` (${data.server.commit})` : ""}</p>
        </div>
        {appBehind && (
          <p className="mt-2 text-sm text-rose-900">
            The app is {behindDays} days older than the server. If a new app version was released, the hosting (Netlify) did not publish it,
            or this phone has not updated yet (close and reopen the app).
          </p>
        )}
      </section>

      {isLoading ? (
        <p className="flex items-center gap-2 py-8 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />Checking…</p>
      ) : (
        <ul className="space-y-2">
          {(data?.checks || []).map((c) => {
            const [Icon, cls] = ICON[c.state] || ICON.warn;
            return (
              <li key={c.key} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                {c.key === "backup" || c.key === "drive" ? <HardDrive className={`mt-0.5 h-5 w-5 shrink-0 ${cls}`} /> : <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cls}`} />}
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-900 dark:text-white">{c.label}</span>
                  <span className="block text-sm text-slate-600 dark:text-slate-300">{c.detail}</span>
                  {c.fix && <span className="mt-0.5 block text-xs font-medium text-slate-500">What to do: {c.fix}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
