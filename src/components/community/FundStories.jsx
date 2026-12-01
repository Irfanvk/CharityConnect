import React, { useState } from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useT } from "@/lib/appLanguage";
import { formatBusinessDate } from "@/lib/businessTime";

/*
 * "Where your money went": each fund use as a short story card. Only approved entries are money
 * spent; a rejected one is crossed out with the committee's reason, a waiting one is marked as not
 * counted. Who received the money is never shown to members (the server does not send it).
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const day = (v) => (v ? formatBusinessDate(v, { month: "short", day: "2-digit", year: "numeric" }) : "");

function Story({ record }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const rejected = record.status === "rejected";
  const approved = record.status === "approved";
  const text = String(record.description || "").trim();
  const long = text.length > 160;
  return (
    <article className={`rounded-xl border p-4 ${rejected ? "border-rose-200 bg-rose-50/60 dark:border-rose-900 dark:bg-rose-950/20" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
            {t(record.category || "Other")}
          </span>
          <h3 className={`mt-1.5 font-semibold text-slate-900 dark:text-white ${rejected ? "line-through decoration-rose-400" : ""}`}>
            {record.title || t("Fund use")}
          </h3>
          <p className="text-xs text-slate-500">{day(record.date)}</p>
        </div>
        <span className={`whitespace-nowrap text-lg font-bold ${rejected ? "text-slate-400 line-through" : approved ? "text-rose-600" : "text-slate-400"}`}>
          {inr(record.amount)}
        </span>
      </div>
      {text && (
        <p className={`mt-2 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300 ${open || !long ? "" : "line-clamp-3"}`}>{text}</p>
      )}
      {long && (
        <button type="button" onClick={() => setOpen((v) => !v)} className="mt-1 text-xs font-medium text-emerald-700 hover:underline">
          {open ? t("Show less") : t("Read more")}
        </button>
      )}
      <div className="mt-3 text-xs">
        {approved && (
          <p className="flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {record.approved_at ? t("Approved by the committee on {date}", { date: day(record.approved_at) }) : t("Approved by the committee")}
          </p>
        )}
        {rejected && (
          <div className="text-rose-700 dark:text-rose-300">
            <p className="flex items-center gap-1 font-semibold"><XCircle className="h-3.5 w-3.5" />{t("Not accepted: this money was not spent and is not counted.")}</p>
            {record.rejection_reason && <p className="mt-0.5">{t("Reason: {reason}", { reason: record.rejection_reason })}</p>}
          </div>
        )}
        {!approved && !rejected && (
          <p className="flex items-center gap-1 text-amber-700 dark:text-amber-300"><Clock className="h-3.5 w-3.5" />{t("Waiting for approval: not counted yet.")}</p>
        )}
      </div>
    </article>
  );
}

export default function FundStories({ records = [], step = 6 }) {
  const { t } = useT();
  const [count, setCount] = useState(step);
  const sorted = [...records].sort((a, b) => new Date(b?.date || b?.created_at || 0) - new Date(a?.date || a?.created_at || 0));
  if (sorted.length === 0) return <p className="py-4 text-sm text-slate-500">{t("No spending records yet.")}</p>;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        {sorted.slice(0, count).map((r) => <Story key={r.id} record={r} />)}
      </div>
      {sorted.length > count && (
        <button type="button" onClick={() => setCount((c) => c + step)} className="w-full rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
          {t("Show more ({n} more)", { n: sorted.length - count })}
        </button>
      )}
    </div>
  );
}
