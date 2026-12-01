import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { HeartHandshake } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { PAGE_PATHS } from "@/config/appPaths";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useT } from "@/lib/appLanguage";

/* Running campaigns with a progress bar and a Donate button; finished ones get one line each. */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const DAY = 24 * 60 * 60 * 1000;

export default function CampaignProgress() {
  const { t } = useT();
  const navigate = useNavigate();
  const { data: campaigns = [], isError } = useQuery({
    queryKey: ["community", "campaigns"],
    queryFn: () => charityClient.campaigns.list({ skip: 0, limit: 100 }),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const now = Date.now();
  const running = campaigns.filter((c) => c.status === "active" && new Date(c.start_date || 0).getTime() <= now);
  const finished = campaigns
    .filter((c) => c.status === "completed")
    .sort((a, b) => new Date(b.end_date || 0) - new Date(a.end_date || 0))
    .slice(0, 3);
  if (isError || (!running.length && !finished.length)) return null;

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <HeartHandshake className="h-4 w-4 text-emerald-600" />{t("Campaigns")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {running.map((c) => {
          const target = Number(c.target_amount || 0);
          const raised = Number(c.collected_amount || 0);
          const pct = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : null;
          const daysLeft = c.end_date ? Math.max(0, Math.ceil((new Date(c.end_date).getTime() - now) / DAY)) : null;
          return (
            <div key={c.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    {t("{n} members gave", { n: c.participants_count || 0 })}
                    {daysLeft !== null && <> · {daysLeft === 0 ? t("Last day") : t("{n} days left", { n: daysLeft })}</>}
                  </p>
                </div>
                <Button onClick={() => navigate(`${PAGE_PATHS.CAMPAIGNS}?donate=${c.id}`)} className="h-10 shrink-0 bg-emerald-600 hover:bg-emerald-700">
                  {t("Donate")}
                </Button>
              </div>
              <div className="mt-3 h-3 rounded-full bg-slate-100 dark:bg-slate-800">
                <div className="h-3 rounded-full bg-emerald-500" style={{ width: `${pct === null ? 100 : Math.max(2, pct)}%`, opacity: pct === null ? 0.35 : 1 }} />
              </div>
              <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200">
                {target > 0
                  ? t("{raised} raised of {target} ({pct}%)", { raised: inr(raised), target: inr(target), pct })
                  : t("{raised} raised so far", { raised: inr(raised) })}
              </p>
            </div>
          );
        })}
        {finished.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Finished")}</p>
            <ul className="space-y-1 text-sm">
              {finished.map((c) => (
                <li key={c.id} className="flex justify-between gap-2 text-slate-700 dark:text-slate-200">
                  <span className="min-w-0 truncate">{c.title}</span>
                  <span className="whitespace-nowrap font-medium">{t("{raised} from {n} members", { raised: inr(c.collected_amount), n: c.participants_count || 0 })}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
