import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Apple, Copy, Loader2, Monitor, Search, Smartphone, Sparkles } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { fetchServerVersion } from "@/lib/appUpdate";
import { daysBetween, versionLabel } from "@/config/whatsNew";
import { seenText } from "@/components/members/SignInLocationsDialog";
import { formatMemberId } from "@/lib/utils";

const DEVICE = {
  ios: { label: "iPhone", icon: Apple },
  android: { label: "Android", icon: Smartphone },
  desktop: { label: "Computer", icon: Monitor },
};

const SHOW = [
  ["old", "Old version"],
  ["newest", "Newest"],
  ["none", "Not reported"],
  ["all", "Everyone"],
];

const MESSAGE = `Please update the app to get the newest features:

📱 iPhone: open the app, go to Profile → App version → "Update now". If the version stays the same, close the app fully (swipe up from the bottom and swipe the app away) and open it again.

🤖 Android: open the app and tap "Update now" when it shows, or Profile → App version → "Check for updates".`;

/*
 * Admins and superadmins: which version of the app each person's phone runs (reported when the
 * app opens), the kind of phone, and when they last opened it. Old versions first.
 */
export default function AppVersions() {
  const { toast } = useToast();
  const [show, setShow] = useState("old");
  const [device, setDevice] = useState("");
  const [typed, setTyped] = useState("");
  const [server, setServer] = useState(null);

  useEffect(() => { fetchServerVersion().then(setServer); }, []);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "app-versions"],
    queryFn: () => charityClient.admin.appVersions(),
  });

  // The build on the server now; if it cannot be read, the newest any phone reported.
  const newest = server || data?.newest_seen || null;
  const stateOf = (u) => (!u.app_version ? "none" : newest && u.app_version < newest ? "old" : "newest");

  const users = data?.users || [];
  const counts = useMemo(() => {
    const c = { old: 0, newest: 0, none: 0, oldIphone: 0 };
    users.forEach((u) => {
      const s = stateOf(u);
      c[s] += 1;
      if (s === "old" && u.device_type === "ios") c.oldIphone += 1;
    });
    return c;
  }, [users, newest]);

  const term = typed.trim().toLowerCase();
  const shown = users
    .filter((u) => show === "all" || stateOf(u) === show)
    .filter((u) => !device || u.device_type === device)
    .filter((u) => !term || `${u.full_name || ""} ${u.username || ""} ${u.member_code || ""}`.toLowerCase().includes(term))
    .sort((a, b) => (a.app_version || "").localeCompare(b.app_version || ""));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MESSAGE);
      toast({ title: "Message copied", description: "Paste it in WhatsApp." });
    } catch {
      toast({ title: "Could not copy", description: "Select the text and copy it.", variant: "destructive" });
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-white"><Sparkles className="h-6 w-6 text-emerald-600" />App versions</h1>
        <p className="text-sm text-slate-500">
          Which version of the app each person has, from the last time they opened it.
          {newest && <> Newest: <strong className="text-slate-700 dark:text-slate-200">{versionLabel(newest)}</strong>.</>}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[["newest", "On the newest", "text-emerald-700"], ["old", "On an old version", "text-amber-700"], ["none", "Not reported yet", "text-slate-600"]].map(([key, label, cls]) => (
          <button key={key} type="button" onClick={() => setShow(key)}
            className={`rounded-xl border bg-white p-3 text-left dark:bg-slate-900 ${show === key ? "border-emerald-500 ring-1 ring-emerald-500" : "border-slate-200 dark:border-slate-700"}`}>
            <span className={`block text-2xl font-bold ${cls}`}>{isLoading ? "…" : counts[key]}</span>
            <span className="block text-xs text-slate-500">{label}</span>
          </button>
        ))}
      </div>
      {counts.oldIphone > 0 && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {counts.oldIphone} of the old versions are on iPhone. From this update iPhones show "Update now" and update
          by themselves when the app is opened, but each phone has to open the new version once first. Send them the message below.
        </p>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
        <p className="mb-1 text-sm font-semibold text-slate-800 dark:text-slate-100">Message to send to people on an old version</p>
        <p className="whitespace-pre-line text-xs text-slate-600 dark:text-slate-300">{MESSAGE}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={copy}><Copy className="mr-1.5 h-4 w-4" />Copy</Button>
          <Button size="sm" variant="outline" asChild>
            <a href={`https://wa.me/?text=${encodeURIComponent(MESSAGE)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Name or member ID" className="pl-9" />
        </div>
        <div className="flex flex-wrap gap-1">
          {SHOW.map(([key, label]) => (
            <button key={key} type="button" onClick={() => setShow(key)}
              className={`rounded-full px-3 py-1 text-xs font-medium ${show === key ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {[["", "Any phone"], ["ios", "iPhone"], ["android", "Android"], ["desktop", "Computer"]].map(([key, label]) => (
            <button key={key || "any"} type="button" onClick={() => setDevice(key)}
              className={`rounded-full px-3 py-1 text-xs font-medium ${device === key ? "bg-slate-800 text-white dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className="flex items-center gap-2 py-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Loading…</p>
      ) : isError ? (
        <p className="py-6 text-sm text-red-600">Could not load the list. Try again.</p>
      ) : (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
          {shown.map((u) => {
            const s = stateOf(u);
            const d = DEVICE[u.device_type];
            const Icon = d?.icon || Smartphone;
            const behind = s === "old" ? daysBetween(u.app_version, newest) : 0;
            return (
              <div key={u.user_id} className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">
                    {u.full_name || u.username}
                    {u.member_code && <span className="ml-1.5 text-xs font-normal text-slate-500">{formatMemberId(u.member_code)}</span>}
                    {u.role !== "member" && <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">{u.role}</span>}
                  </p>
                  <p className="text-xs text-slate-500">
                    {d ? d.label : "Phone not known"}
                    {u.installed === true && " · installed app"}
                    {u.installed === false && " · in the browser"}
                    {u.app_version_seen_at && ` · last opened ${seenText(u.app_version_seen_at)}`}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`text-sm font-semibold ${s === "old" ? "text-amber-700" : s === "newest" ? "text-emerald-700" : "text-slate-400"}`}>
                    {u.app_version ? versionLabel(u.app_version) : "Not reported"}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {s === "newest" ? "newest" : s === "old" ? (behind > 0 ? `${behind} day${behind === 1 ? "" : "s"} behind` : "old") : "has not opened the app since this was added"}
                  </p>
                </div>
              </div>
            );
          })}
          {shown.length === 0 && <p className="px-4 py-6 text-sm text-slate-500">Nobody here.</p>}
        </div>
      )}
    </div>
  );
}
