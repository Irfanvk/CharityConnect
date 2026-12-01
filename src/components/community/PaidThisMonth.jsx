import React from "react";
import { useQuery } from "@tanstack/react-query";
import { charityClient } from "@/api/charityClient";
import { useT, monthName } from "@/lib/appLanguage";

/* "142 of 210 members have paid for November": counts only, no names, nobody singled out. */

export default function PaidThisMonth() {
  const { t, locale } = useT();
  const { data } = useQuery({
    queryKey: ["community", "paid-this-month"],
    queryFn: () => charityClient.challans.communityPaidThisMonth(),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  if (!data || !data.members) return null;
  const pct = Math.min(100, Math.round((data.paid / data.members) * 100));
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
      <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0" role="img" aria-label={`${pct}%`}>
        <circle cx="40" cy="40" r={r} fill="none" strokeWidth="9" className="stroke-emerald-100 dark:stroke-emerald-900" />
        <circle cx="40" cy="40" r={r} fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-emerald-500"
          strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 40 40)" />
        <text x="40" y="45" textAnchor="middle" className="fill-emerald-800 text-[16px] font-bold dark:fill-emerald-200">{pct}%</text>
      </svg>
      <div className="min-w-0">
        <p className="font-semibold text-slate-900 dark:text-white">
          {t("{paid} of {members} members have paid for {month}", { paid: data.paid, members: data.members, month: monthName(data.month, locale) })}
        </p>
        {data.being_checked > 0 && (
          <p className="text-sm text-slate-600 dark:text-slate-300">{t("{n} more are being checked by the committee.", { n: data.being_checked })}</p>
        )}
        <p className="mt-1 text-xs text-slate-500">{t("Every payment helps someone in need. Thank you!")}</p>
      </div>
    </div>
  );
}
