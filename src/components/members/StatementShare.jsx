import React, { forwardRef, useRef, useState } from "react";
import { Loader2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useT, monthName } from "@/lib/appLanguage";
import { downloadFile } from "@/lib/receiptShare";
import { receiptDate } from "@/components/challans/ReceiptCard";

/*
 * "Share my {year} statement": a one-page PDF made on the phone from the statement (no server
 * work), shared with the phone's share sheet (WhatsApp is there) or saved.
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const LABEL = { paid: "Paid", waiting: "Waiting", not_paid: "Not paid", rejected: "Not accepted", excused: "Excused", pledge: "Pledge year", not_monthly: "—" };

const StatementCard = forwardRef(function StatementCard({ data, totals, locale }, ref) {
  const current = data?.current_month || "";
  return (
    <div ref={ref} style={{ width: 420, background: "#fff", color: "#0f172a", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 12, padding: 16, border: "1px solid #cbd5e1", borderRadius: 12 }}>
      <div style={{ background: "#0070C0", color: "#fff", margin: -16, marginBottom: 12, padding: "12px 16px", borderRadius: "12px 12px 0 0" }}>
        <div style={{ fontWeight: 800, fontSize: 15 }}>{data?.organisation || ""}</div>
        <div style={{ fontSize: 11, letterSpacing: 1 }}>STATEMENT · {data?.label || data?.year}</div>
      </div>
      <div style={{ fontWeight: 700 }}>{data?.member?.name} ({data?.member?.member_code})</div>
      <div style={{ display: "flex", gap: 8, margin: "10px 0" }}>
        {[["Paid", totals.paid, "#ecfdf5"], ["Waiting", totals.waiting, "#fffbeb"], ["Still owed", totals.owed, "#fff1f2"]].map(([l, v, bg]) => (
          <div key={l} style={{ flex: 1, background: bg, borderRadius: 8, padding: 8 }}>
            <div style={{ fontSize: 10, color: "#64748b" }}>{l}</div>
            <div style={{ fontWeight: 800, fontSize: 14 }}>{inr(v)}</div>
          </div>
        ))}
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <tbody>
          {(data?.months || []).map((m) => (
            <tr key={m.month} style={{ borderBottom: "1px solid #e2e8f0" }}>
              <td style={{ padding: "4px 0" }}>{monthName(m.month, locale)}</td>
              <td>{m.state === "not_paid" && m.month > current ? "Later" : LABEL[m.state] || m.state}</td>
              <td style={{ textAlign: "right" }}>{["excused", "pledge", "not_monthly"].includes(m.state) ? "" : inr(m.amount)}</td>
              <td style={{ textAlign: "right", color: "#64748b" }}>{m.paid_on ? receiptDate(m.paid_on) : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 8, fontSize: 10, color: "#64748b" }}>Made in the app on {new Date().toLocaleDateString("en-GB")}.</div>
    </div>
  );
});

export default function StatementShare({ data, totals }) {
  const { t, locale } = useT();
  const { toast } = useToast();
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);

  const share = async () => {
    if (!ref.current) return;
    setBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
      const canvas = await html2canvas(ref.current, { scale: 2, backgroundColor: "#ffffff" });
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });
      const w = pdf.internal.pageSize.getWidth() - 20;
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", 10, 10, w, (canvas.height / canvas.width) * w);
      const file = new File([pdf.output("blob")], `Statement ${data?.member?.member_code || ""} ${data?.year || ""}.pdf`, { type: "application/pdf" });
      const text = `${data?.organisation || ""}: statement ${data?.label || data?.year} for ${data?.member?.name}. Paid ${inr(totals.paid)}, still owed ${inr(totals.owed)}.`;
      let shared = false;
      try {
        if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: file.name, text }); shared = true; }
      } catch (e) {
        shared = e?.name === "AbortError";
      }
      if (!shared) downloadFile(file);
    } catch (e) {
      toast({ title: t("Could not make the statement"), description: e?.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button variant="outline" onClick={share} disabled={busy} className="h-11 gap-2 bg-white">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}
        {t("Share or save {year} statement", { year: data?.label || data?.year || "" })}
      </Button>
      {/* Off screen: only used to make the PDF */}
      <div aria-hidden style={{ position: "fixed", left: -10000, top: 0 }}>
        <StatementCard ref={ref} data={data} totals={totals} locale={locale} />
      </div>
    </>
  );
}
