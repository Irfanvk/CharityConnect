import React, { forwardRef, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { useT, monthName } from "@/lib/appLanguage";
import { getOrgName } from "@/lib/branding";
import { downloadFile } from "@/lib/receiptShare";

/*
 * The group's passbook: money in and money spent each month, with opening and closing balance.
 * Same money rule as the Available Balance card (approved payments in, approved fund use out),
 * so this year's closing balance is the balance on the card. Download makes a PDF on the phone.
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const short = (n) => (Math.abs(n) >= 100000 ? `${(n / 100000).toFixed(1)}L` : Math.abs(n) >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
const FIRST_YEAR = 2020;

const PassbookSheet = forwardRef(function PassbookSheet({ book, locale, labels }, ref) {
  const cell = { padding: "4px 6px", textAlign: "right" };
  return (
    <div ref={ref} style={{ width: 520, background: "#fff", color: "#0f172a", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 12, padding: 16 }}>
      <div style={{ background: "#0070C0", color: "#fff", margin: -16, marginBottom: 12, padding: "12px 16px" }}>
        <div style={{ fontWeight: 800, fontSize: 15 }}>{getOrgName()}</div>
        <div style={{ fontSize: 11, letterSpacing: 1 }}>{labels.title} · {book.year}</div>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #cbd5e1", color: "#475569" }}>
            <th style={{ ...cell, textAlign: "left" }}>{labels.month}</th>
            <th style={cell}>{labels.opening}</th><th style={cell}>{labels.in}</th>
            <th style={cell}>{labels.spent}</th><th style={cell}>{labels.closing}</th>
          </tr>
        </thead>
        <tbody>
          {book.months.map((m) => (
            <tr key={m.month} style={{ borderBottom: "1px solid #e2e8f0" }}>
              <td style={{ ...cell, textAlign: "left" }}>{monthName(m.month, locale)}</td>
              <td style={cell}>{inr(m.opening)}</td><td style={{ ...cell, color: "#047857" }}>{inr(m.money_in)}</td>
              <td style={{ ...cell, color: "#be123c" }}>{inr(m.spent)}</td><td style={{ ...cell, fontWeight: 700 }}>{inr(m.closing)}</td>
            </tr>
          ))}
          <tr style={{ fontWeight: 800 }}>
            <td style={{ ...cell, textAlign: "left" }}>{labels.total}</td>
            <td style={cell}>{inr(book.opening_balance)}</td><td style={cell}>{inr(book.total_in)}</td>
            <td style={cell}>{inr(book.total_spent)}</td><td style={cell}>{inr(book.closing_balance)}</td>
          </tr>
        </tbody>
      </table>
      <div style={{ marginTop: 8, fontSize: 10, color: "#64748b" }}>{labels.note} {new Date().toLocaleDateString("en-GB")}.</div>
    </div>
  );
});

export default function GroupPassbook() {
  const { t, locale } = useT();
  const { toast } = useToast();
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [busy, setBusy] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const sheet = useRef(null);
  const { data: book, isLoading, isError, refetch } = useQuery({
    queryKey: ["community", "passbook", year],
    queryFn: () => charityClient.challans.communityPassbook(year),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const labels = {
    title: t("Group passbook"), month: t("Month"), opening: t("Opening"), in: t("Money in"),
    spent: t("Spent"), closing: t("Closing"), total: t("Year"), note: t("Approved payments and approved fund use only. Made in the app on"),
  };
  const chart = (book?.months || []).map((m) => ({ name: monthName(m.month, locale).split(" ")[0], in: m.money_in, spent: m.spent }));

  const download = async () => {
    if (!sheet.current || !book) return;
    setBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
      const canvas = await html2canvas(sheet.current, { scale: 2, backgroundColor: "#ffffff" });
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
      const w = pdf.internal.pageSize.getWidth() - 20;
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", 10, 10, w, (canvas.height / canvas.width) * w);
      const file = new File([pdf.output("blob")], `Group passbook ${book.year}.pdf`, { type: "application/pdf" });
      let shared = false;
      try {
        if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: file.name }); shared = true; }
      } catch (e) {
        shared = e?.name === "AbortError";
      }
      if (!shared) downloadFile(file);
    } catch (e) {
      toast({ title: t("Could not make the PDF"), description: e?.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base"><BookOpen className="h-4 w-4 text-blue-600" />{t("Group passbook")}</CardTitle>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label={t("Previous year")} disabled={year <= FIRST_YEAR} onClick={() => setYear((y) => y - 1)}><ChevronLeft className="h-4 w-4" /></Button>
            <span className="w-12 text-center font-semibold">{year}</span>
            <Button variant="ghost" size="icon" aria-label={t("Next year")} disabled={year >= thisYear} onClick={() => setYear((y) => y + 1)}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <p className="py-6 text-center text-sm text-slate-400">{t("Loading…")}</p>
        ) : isError || !book ? (
          <div className="py-6 text-center text-sm text-slate-500">
            {t("Could not load the passbook.")}{" "}
            <button type="button" onClick={() => refetch()} className="font-medium text-emerald-700 underline">{t("Try again")}</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[[t("Start of year"), book.opening_balance, ""], [t("Money in"), book.total_in, "text-emerald-600"],
                [t("Spent"), book.total_spent, "text-rose-600"], [year === thisYear ? t("Balance now") : t("End of year"), book.closing_balance, "text-violet-600"]].map(([l, v, c]) => (
                <div key={l} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <p className="text-xs text-slate-500">{l}</p>
                  <p className={`text-lg font-bold ${c}`}>{inr(v)}</p>
                </div>
              ))}
            </div>
            {chart.length > 0 && (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={short} />
                    <Tooltip formatter={(v) => inr(v)} />
                    <Legend formatter={(k) => (k === "in" ? labels.in : labels.spent)} />
                    <Bar dataKey="in" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="spent" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            {showTable && (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full min-w-[420px] text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-800">
                    <tr>{[labels.month, labels.opening, labels.in, labels.spent, labels.closing].map((h, i) => <th key={h} className={`px-3 py-2 ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {book.months.map((m) => (
                      <tr key={m.month}>
                        <td className="px-3 py-2">{monthName(m.month, locale)}</td>
                        <td className="px-3 py-2 text-right">{inr(m.opening)}</td>
                        <td className="px-3 py-2 text-right text-emerald-700">{inr(m.money_in)}</td>
                        <td className="px-3 py-2 text-right text-rose-700">{inr(m.spent)}</td>
                        <td className="px-3 py-2 text-right font-semibold">{inr(m.closing)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setShowTable((v) => !v)} className="h-11">
                {showTable ? t("Hide month by month") : t("Show month by month")}
              </Button>
              <Button variant="outline" onClick={download} disabled={busy || !book.months.length} className="h-11 gap-2">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                {t("Download {year} group statement", { year })}
              </Button>
            </div>
            <p className="text-xs text-slate-400">{t("Counts approved payments and approved fund use only.")}</p>
            <div aria-hidden style={{ position: "fixed", left: -10000, top: 0 }}>
              <PassbookSheet ref={sheet} book={book} locale={locale} labels={labels} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
