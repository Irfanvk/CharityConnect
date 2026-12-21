import React, { useState } from "react";
import { AlertTriangle, Check, Copy, ExternalLink, Smartphone } from "lucide-react";
import { BANK_DETAILS, bankDetailsVerified, formatAccountNumber, upiQrPath, UPI_QR_SIZE } from "@/config/bankDetails";
import { monthList, payNote, upiLinks } from "@/lib/payNote";
import { isIOSDevice } from "@/lib/device";
import { useT } from "@/lib/appLanguage";

/*
 * How to pay one payment the server already saved. Everything shown comes from that payment
 * (number, months, amount) and the locked bank details; nothing here can be edited.
 * method: upi | bank_transfer | abroad
 * onOpenApp(name): called when a UPI app button is tapped (to ask "did it go through?" on return).
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const isAndroid = () => /android/i.test(navigator.userAgent || "");

function CopyRow({ label, value, display, big = false }) {
  const { t } = useT();
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch { /* clipboard blocked: the value is on screen to read */ }
  };
  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 last:border-0 dark:border-slate-800">
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className={`break-all font-semibold text-slate-900 dark:text-white ${big ? "text-lg" : "text-sm"}`}>{display || value}</p>
      </div>
      <button type="button" onClick={copy} aria-label={`${t("Copy")} ${label}`}
        className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200">
        {done ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}{done ? t("Copied") : t("Copy")}
      </button>
    </div>
  );
}

export default function PayInstructions({ payment, method, onOpenApp }) {
  const { t } = useT();
  const verified = bankDetailsVerified();
  const note = payNote({ number: payment.number, memberCode: payment.memberCode, months: payment.months, campaign: payment.campaign });
  const links = upiLinks({ amount: payment.amount, note });
  const what = payment.months?.length ? monthList(payment.months) : (payment.campaign ? `${t("Donation")} · ${payment.campaign}` : t("Donation"));

  if (!verified) {
    return (
      <p className="flex gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        {t("The bank details could not be verified, so they are hidden. Please ask an admin how to pay.")}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Exactly what is being paid */}
      <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-800 dark:bg-emerald-950/30">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-xs text-emerald-800 dark:text-emerald-300">{payment.number}</p>
            <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-50">{what}</p>
            {payment.months?.length > 1 && <p className="text-xs text-emerald-800 dark:text-emerald-300">{t("{n} months", { n: payment.months.length })}</p>}
          </div>
          <p className="shrink-0 text-2xl font-bold tabular-nums text-emerald-900 dark:text-emerald-100">{inr(payment.amount)}</p>
        </div>
      </div>

      {method === "upi" && (
        <div className="space-y-3">
          {isAndroid() && links && (
            <a href={links.any} onClick={() => onOpenApp?.("UPI")} className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-lg font-bold text-white shadow hover:bg-emerald-700">
              <Smartphone className="h-5 w-5" />{t("Pay {amount} with UPI", { amount: inr(payment.amount) })}
            </a>
          )}
          {isIOSDevice() && links && (
            <div className="grid grid-cols-3 gap-2">
              {[["GPay", links.gpay], ["PhonePe", links.phonepe], ["Paytm", links.paytm]].map(([name, href]) => (
                <a key={name} href={href} onClick={() => onOpenApp?.(name)} className="flex h-12 items-center justify-center gap-1 rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-700">
                  {name}<ExternalLink className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          )}
          {!isAndroid() && !isIOSDevice() && (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-sm font-medium">{t("Scan with your UPI app")}</p>
              <svg viewBox={`0 0 ${UPI_QR_SIZE + 4} ${UPI_QR_SIZE + 4}`} className="h-44 w-44 bg-white" shapeRendering="crispEdges" aria-label="UPI QR">
                <path d={upiQrPath()} transform="translate(2 2)" fill="#000" />
              </svg>
              <p className="text-xs text-slate-500">{t("Then type the amount and the note below yourself.")}</p>
            </div>
          )}
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t("The amount and the note are filled in for you. Check them in your UPI app before you pay. If your app does not open or does not allow it, pay to the UPI ID below and type them yourself.")}
          </p>
          <div className="rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
            <CopyRow label={t("UPI ID")} value={BANK_DETAILS.upiId} />
            <CopyRow label={t("Amount")} value={Number(payment.amount).toFixed(0)} display={inr(payment.amount)} big />
            <CopyRow label={t("Note")} value={note} />
          </div>
        </div>
      )}

      {(method === "bank_transfer" || method === "abroad") && (
        <div className="space-y-3">
          {method === "abroad" && (
            <p className="rounded-xl bg-sky-50 p-3 text-sm text-sky-900 dark:bg-sky-950/30 dark:text-sky-100">
              {t("At the exchange house (Al Ansari, Lulu, UAE Exchange…) or in your bank's NRI transfer, give these details. Make sure {amount} reaches the account in Indian rupees.", { amount: inr(payment.amount) })}
            </p>
          )}
          {method === "bank_transfer" && (
            <p className="text-sm text-slate-600 dark:text-slate-300">{t("Send by NEFT, IMPS or RTGS from your bank app to this account:")}</p>
          )}
          <div className="rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-900">
            <CopyRow label={t("Account name")} value={BANK_DETAILS.accountName} />
            <CopyRow label={t("Account number")} value={BANK_DETAILS.accountNumber} display={formatAccountNumber(BANK_DETAILS.accountNumber)} big />
            <CopyRow label="IFSC" value={BANK_DETAILS.ifsc} />
            <CopyRow label={t("Bank")} value={`${BANK_DETAILS.bankName}, ${BANK_DETAILS.branch}`} />
            <CopyRow label={t("Amount")} value={Number(payment.amount).toFixed(0)} display={inr(payment.amount)} big />
            <CopyRow label={t("Write this in remarks")} value={note} />
          </div>
        </div>
      )}
    </div>
  );
}
