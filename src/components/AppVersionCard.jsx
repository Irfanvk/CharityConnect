import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ChevronRight, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { APP_VERSION } from "@/lib/appVersion";
import { applyUpdate, checkAndUpdate, fetchServerVersion, useAppUpdate } from "@/lib/appUpdate";
import { isIOSDevice } from "@/lib/device";
import { versionLabel } from "@/config/whatsNew";
import { useT } from "@/lib/appLanguage";

/** Profile → App version: which version this phone runs, newest or not, one-tap update,
 *  the iPhone "close and open again" tip, and a link to What's new. */
export default function AppVersionCard() {
  const { t } = useT();
  const { needRefresh, applying } = useAppUpdate();
  const [server, setServer] = useState(undefined); // undefined = checking, null = cannot tell
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchServerVersion().then((v) => alive && setServer(v));
    return () => { alive = false; };
  }, []);

  const behind = needRefresh || (server && server !== APP_VERSION);
  const newest = server && server === APP_VERSION && !needRefresh;

  const check = async () => {
    setBusy(true);
    setResult(null);
    if (needRefresh) {
      applyUpdate();
      return;
    }
    const r = await checkAndUpdate();
    setResult(r);
    if (r !== "updating") setBusy(false);
  };

  return (
    <section>
      <h2 className="mb-2 px-1 text-sm font-semibold text-slate-700 dark:text-slate-300">{t("App version")}</h2>
      <Card className="overflow-hidden border-0 shadow-sm">
        <div className="space-y-3 p-4">
          <div className="flex items-start gap-3">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${behind ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
              {behind ? <RefreshCw className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900 dark:text-white">
                {t("Version {v}", { v: versionLabel(APP_VERSION) })}
              </p>
              <p className="text-sm text-slate-500">
                {server === undefined && !needRefresh ? t("Checking…")
                  : behind ? t("A newer version is ready.")
                  : newest ? t("You have the newest version.")
                  : t("Could not check right now.")}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant={behind ? "default" : "outline"}
            className={`w-full ${behind ? "bg-emerald-600 hover:bg-emerald-700" : ""}`}
            onClick={check}
            disabled={busy || applying}
          >
            {busy || applying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            {behind ? t("Update now") : t("Check for updates")}
          </Button>
          {result === "newest" && <p className="text-sm text-emerald-700">{t("You have the newest version.")}</p>}
          {result === "unknown" && <p className="text-sm text-slate-500">{t("Could not check right now. Check your internet and try again.")}</p>}

          {isIOSDevice() && (
            <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {t("iPhone: if the version does not change, close the app fully (swipe up from the bottom and swipe the app away), then open it again.")}
            </p>
          )}
          <p className="font-mono text-[11px] text-slate-400">{APP_VERSION}</p>
        </div>
        <Link to="/WhatsNew" className="flex items-center gap-3 border-t border-slate-100 p-4 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-slate-900 dark:text-white">{t("What's new")}</span>
            <span className="block text-sm text-slate-500">{t("What each update brought")}</span>
          </span>
          <ChevronRight className="h-5 w-5 text-slate-400" />
        </Link>
      </Card>
    </section>
  );
}
