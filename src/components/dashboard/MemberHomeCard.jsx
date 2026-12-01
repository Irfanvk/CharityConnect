import React from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Clock, Upload, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isNotPaidYet } from "@/lib/challanStatus";
import { monthRuns } from "@/lib/payNote";
import { useT, monthName } from "@/lib/appLanguage";
import { PAGE_PATHS } from "@/config/appPaths";

/*
 * The member's home screen answer, in one card with one button:
 *   a payment was not accepted -> fix it; money owed -> Pay now; money sent -> being checked;
 *   nothing owed -> all paid. "Pay now" opens the pay flow (My payments ?pay=1).
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function MemberHomeCard({ challans = [], payable = null, monthlyAmount = 0 }) {
  const navigate = useNavigate();
  const L = useT();
  const { t } = L;
  const current = payable?.current_month || "";
  const monthly = challans.filter((c) => c.type === "monthly");
  const toPayRows = monthly.filter((c) => c.status === "generated" || isNotPaidYet(c));
  const rejected = challans.filter((c) => c.status === "rejected" && !c.reversed_at);
  const waiting = challans.filter((c) => c.status === "pending" && !isNotPaidYet(c));

  const owed = new Set([...(payable?.pending_months || []), ...(payable?.current_month_payable && current ? [current] : [])]);
  toPayRows.forEach((c) => { if (c.month && (!current || c.month <= current)) owed.add(c.month); });
  const owedMonths = [...owed].sort();
  const rowAmount = Object.fromEntries(toPayRows.map((c) => [c.month, Number(c.amount || 0)]));
  const owedAmount = owedMonths.reduce((s, m) => s + (rowAmount[m] ?? Number(payable?.month_fees?.[m] ?? monthlyAmount ?? 0)), 0);
  const waitingAmount = waiting.reduce((s, c) => s + Number(c.amount || 0), 0);
  const lastPaid = monthly.filter((c) => c.status === "approved").map((c) => c.month).filter(Boolean).sort().pop();
  const pay = () => navigate(`${PAGE_PATHS.CHALLANS}?pay=1`);

  if (rejected.length > 0) {
    return (
      <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 text-rose-950 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-100">
        <p className="flex items-center gap-2 text-lg font-bold"><AlertCircle className="h-6 w-6 shrink-0" />{t("A payment was not accepted")}</p>
        <p className="mt-1 text-sm">{t("Open it to see why, and add a new screenshot.")}</p>
        <Button onClick={() => navigate(PAGE_PATHS.CHALLANS)} className="mt-3 h-12 w-full gap-2 bg-rose-600 text-base hover:bg-rose-700 sm:w-auto sm:px-8">
          <Upload className="h-5 w-5" />{t("Fix it")}
        </Button>
      </div>
    );
  }
  if (owedMonths.length > 0 && owedAmount > 0) {
    return (
      <div className="rounded-2xl border-2 border-rose-200 bg-white p-4 shadow-sm dark:border-rose-900 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-500">{t("To pay")}</p>
        <p className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">{inr(owedAmount)}</p>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          {monthRuns(owedMonths).join(", ")} · {t(owedMonths.length === 1 ? "1 month" : "{n} months", { n: owedMonths.length })}
        </p>
        <Button onClick={pay} className="mt-3 h-14 w-full gap-2 bg-emerald-600 text-lg font-bold hover:bg-emerald-700">
          <Wallet className="h-6 w-6" />{t("Pay now")}
        </Button>
        {waiting.length > 0 && <p className="mt-2 text-xs text-amber-700">{t("{amount} you sent is being checked.", { amount: inr(waitingAmount) })}</p>}
      </div>
    );
  }
  if (waiting.length > 0) {
    return (
      <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
        <p className="flex items-center gap-2 text-lg font-bold"><Clock className="h-6 w-6 shrink-0" />{t("{amount} sent, being checked", { amount: inr(waitingAmount) })}</p>
        <p className="mt-1 text-sm">{t("You'll get a notification and the receipt when an admin approves it.")}</p>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
      <p className="flex items-center gap-2 text-lg font-bold"><CheckCircle2 className="h-6 w-6 shrink-0" />{t("All paid")}{lastPaid ? ` · ${monthName(lastPaid, L.locale)}` : ""} ✓</p>
      <p className="mt-1 text-sm">{t("JazakAllah khair. Nothing to pay right now.")}</p>
      <Button onClick={pay} variant="outline" className="mt-3 h-11 border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100">{t("Pay ahead or donate")}</Button>
    </div>
  );
}
