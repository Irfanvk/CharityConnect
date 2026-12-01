import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, FileText, HandCoins, Loader2, MessageCircle, Phone } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { monthRuns } from "@/lib/payNote";
import { formatBusinessDate } from "@/lib/businessTime";
import NewPaymentWizard from "@/components/challans/NewPaymentWizard";

/*
 * One tap on a member: what they owe, when they last paid, and the next step —
 * Call · WhatsApp (from the admin's own WhatsApp, with the reminder typed) · Statement ·
 * Record a payment. No new service: tel: and wa.me links are free.
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const digits = (p) => String(p || "").replace(/\D/g, "");

export default function MemberQuickCard({ memberId, onOpenChange }) {
  const { user } = useAuth();
  const open = Boolean(memberId);
  const [recordFor, setRecordFor] = useState(null);
  const [loadingRecord, setLoadingRecord] = useState(false);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["reports", "member-statement", "quick", memberId],
    enabled: open,
    queryFn: () => charityClient.reports.memberStatement(memberId),
    staleTime: 60 * 1000,
  });
  const m = data?.member;
  const totals = data?.totals || {};
  const wa = digits(m?.whatsapp_phone || m?.phone);
  const owes = Number(totals.amount_due || 0) > 0;
  const text = owes
    ? `Assalamu Alaikum ${m?.name || ""}. A gentle reminder: ${inr(totals.amount_due)} is due for ${totals.months_due} month${totals.months_due === 1 ? "" : "s"} (${monthRuns(totals.due_months || []).join(", ")}). You can pay in the app: ${window.location.origin}/Challans?pay=1`
    : `Assalamu Alaikum ${m?.name || ""}.`;

  const record = async () => {
    setLoadingRecord(true);
    try {
      setRecordFor(await charityClient.members.get(memberId));
    } finally {
      setLoadingRecord(false);
    }
  };

  return (
    <>
      <Dialog open={open && !recordFor} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{m?.name || "Member"}</DialogTitle>
            <DialogDescription>{[m?.member_code, m?.city, m?.status !== "active" ? m?.status : null].filter(Boolean).join(" · ")}</DialogDescription>
          </DialogHeader>
          {isLoading ? (
            <p className="flex items-center gap-2 py-4 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Loading…</p>
          ) : isError ? (
            <p className="py-4 text-sm text-rose-600">Could not load this member.</p>
          ) : (
            <div className="space-y-3">
              <div className={`rounded-xl p-3 ${owes ? "bg-rose-50 text-rose-950" : "bg-emerald-50 text-emerald-950"}`}>
                {owes ? (
                  <>
                    <p className="text-2xl font-extrabold">{inr(totals.amount_due)}</p>
                    <p className="text-sm">{totals.months_due} month{totals.months_due === 1 ? "" : "s"} owed · {monthRuns(totals.due_months || []).join(", ")}</p>
                  </>
                ) : <p className="font-semibold">Nothing owed ✓</p>}
                <p className="mt-1 flex items-center gap-1 text-xs opacity-80">
                  <CalendarClock className="h-3.5 w-3.5" />
                  {totals.last_payment_on ? `Last paid ${formatBusinessDate(totals.last_payment_on, { day: "numeric", month: "short", year: "numeric" })}` : "No payment yet"}
                  {Number(totals.amount_waiting || 0) > 0 ? ` · ${inr(totals.amount_waiting)} waiting to be checked` : ""}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline" className="h-12 gap-2 bg-white" disabled={!m?.phone}>
                  <a href={m?.phone ? `tel:${m.phone}` : undefined}><Phone className="h-4 w-4" />Call</a>
                </Button>
                <Button asChild variant="outline" className="h-12 gap-2 bg-white text-emerald-700" disabled={!wa}>
                  <a href={wa ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}` : undefined} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />WhatsApp
                  </a>
                </Button>
                <Button asChild variant="outline" className="h-12 gap-2 bg-white">
                  <Link to={`/Reports?view=member&member=${memberId}`} onClick={() => onOpenChange(false)}><FileText className="h-4 w-4" />Statement</Link>
                </Button>
                <Button className="h-12 gap-2 bg-emerald-600 hover:bg-emerald-700" disabled={loadingRecord} onClick={record}>
                  {loadingRecord ? <Loader2 className="h-4 w-4 animate-spin" /> : <HandCoins className="h-4 w-4" />}Record payment
                </Button>
              </div>
              {!m?.phone && <p className="text-xs text-slate-500">No phone number saved for this member.</p>}
            </div>
          )}
        </DialogContent>
      </Dialog>
      {recordFor && (
        <NewPaymentWizard
          open
          onOpenChange={(v) => { if (!v) { setRecordFor(null); onOpenChange(false); } }}
          currentUser={user}
          presetMember={recordFor}
          onRecorded={() => {}}
        />
      )}
    </>
  );
}
