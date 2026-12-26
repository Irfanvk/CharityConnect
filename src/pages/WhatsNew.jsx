import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/lib/AuthContext";
import { useT } from "@/lib/appLanguage";
import { APP_VERSION } from "@/lib/appVersion";
import { releaseOf, whatsNewFor } from "@/config/whatsNew";
import { PAGE_PATHS } from "@/config/appPaths";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = (d) => `${+d.slice(8, 10)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;

const WHO_BADGE = {
  staff: { label: "Staff", cls: "bg-sky-100 text-sky-800" },
  admin: { label: "Admins", cls: "bg-amber-100 text-amber-800" },
  superadmin: { label: "Superadmins", cls: "bg-violet-100 text-violet-800" },
};

/** What each update brought; everyone sees member items, staff also see staff/admin items. */
export default function WhatsNew() {
  const { t } = useT();
  const { user } = useAuth();
  const releases = whatsNewFor(user?.role);
  const mine = releaseOf(APP_VERSION);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to={PAGE_PATHS.PROFILE || "/Profile"} className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft className="h-4 w-4" />{t("Profile")}
      </Link>
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-white">
          <Sparkles className="h-6 w-6 text-emerald-600" />{t("What's new")}
        </h1>
        <p className="text-sm text-slate-500">
          {mine ? t("You have version {v}.", { v: mine }) : null}{" "}
          {t("Don't see something here? Profile → App version → Check for updates.")}
        </p>
      </div>

      {releases.map((r) => (
        <Card key={r.release} className="border-0 p-4 shadow-sm">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-bold text-slate-900 dark:text-white">
              {t("Version {v}", { v: r.release })}
              {r.release === mine && (
                <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">{t("This phone")}</span>
              )}
            </h2>
            <span className="text-xs text-slate-500">{day(r.date)}</span>
          </div>
          <ul className="space-y-2">
            {r.items.map((item, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span className="min-w-0 flex-1">
                  {WHO_BADGE[item.who] && (
                    <span className={`mr-1.5 rounded px-1.5 py-0.5 text-[11px] font-semibold ${WHO_BADGE[item.who].cls}`}>{WHO_BADGE[item.who].label}</span>
                  )}
                  {item.who === "all" ? t(item.text) : item.text}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
