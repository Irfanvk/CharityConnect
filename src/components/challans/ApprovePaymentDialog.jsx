import React, { useEffect, useState } from "react";
import { SavingPausedNote, useSavingPaused } from "@/components/branding/MaintenanceBanner";
import { AlertTriangle, ExternalLink, Loader2, ShieldCheck } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { runWithUndo } from "@/lib/undoable";
import { currentBusinessDate } from "@/lib/businessTime";
import ProofPicker, { proofFileProblem } from "@/components/challans/ProofPicker";
import { formatMonth } from "@/lib/challanStatus";

/*
 * Approve a payment after checking it against the bank: date received, how it was paid,
 * the bank / UPI / UTR reference, the amount actually received, an optional note and an
 * optional bank record (screenshot or PDF of the statement line). A reference already used
 * for another payment is shown and needs "approve anyway".
 *
 * A proof warning ("Same proof file / Same UTR as ...") is always shown at the top: it comes with
 * the list item or, when the list did not carry it, with the proof link. The server approves such a
 * payment only when told the approver was shown it (seen_proof_warning) and logs what was shown;
 * what to do about it is up to the approver.
 *
 * The member's screenshot is shown next to the form (above it on phones), and the UTR, date and
 * amount the server read from it are filled in (marked "from the screenshot"; the admin checks
 * them against the bank and can change them).
 *
 * payment = { kind: "single" | "bulk", id, bulkGroupId, number, memberLabel, what, amount,
 *             duplicateNote, method, reference, receivedOn,
 *             readUtr, readDate, readAmount (read from the screenshot by the server) }
 */

const METHODS = [["upi", "UPI"], ["bank_transfer", "Bank transfer"], ["cash", "Cash"], ["cheque", "Cheque"], ["other", "Other (e.g. exchange house)"]];
const NEEDS_REF = ["upi", "bank_transfer", "cheque"];
// No reference number? Say how the money was checked instead (one tap).
const CHECKED_HOW = [
  "Seen in the bank statement",
  "Seen in the bank / UPI app",
  "Bank SMS or e-mail",
  "Other",
];
const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

/** A challan, a grouped list row or a bulk payment, as the approve screen shows it. */
export function toApprovalPayment(item) {
  if (!item) return null;
  const bulk = Boolean(item.is_bulk_group || (!item.id && item.bulk_group_id) || item.months_count > 1);
  const months = [...(item.months_covered || item.months || (item.month ? [item.month] : []))].filter(Boolean).sort();
  const monthText = months.length > 1
    ? `${formatMonth(months[0])} – ${formatMonth(months[months.length - 1])} (${months.length} months)`
    : months.length ? formatMonth(months[0]) : "";
  const donation = ["donation", "campaign"].includes(item.type) || item.backend_type === "campaign";
  return {
    kind: bulk ? "bulk" : "single",
    id: bulk ? null : item.id,
    bulkGroupId: item.bulk_group_id || null,
    number: item.challan_no || (!bulk && item.challan_number) || item.bulk_group_id || `CH-${item.id}`,
    memberLabel: [item.member_code, item.member_name].filter(Boolean).join(" · ") || "Member",
    what: donation ? `Donation${item.campaign_name ? ` · ${item.campaign_name}` : ""}` : `Monthly fee · ${monthText}`,
    amount: Number((bulk ? item.total_amount ?? item.amount : item.amount) || 0),
    duplicateNote: item.proof_duplicate_of || null,
    method: item.payment_method || null,
    reference: item.transaction_ref || "",
    readUtr: item.proof_utr || null, // read from the screenshot by the server (hints)
    readDate: item.proof_paid_on || null,
    readAmount: item.proof_amount != null && Number(item.proof_amount) > 0 ? Number(item.proof_amount) : null,
    receivedOn: item.received_on || null,
    // approved before and moved back for checking: why, and by whom
    movedBack: item.reversed_at ? { reason: item.reversal_reason || "", by: item.reversed_by_name || "" } : null,
  };
}

export default function ApprovePaymentDialog({ payment, onOpenChange, onApproved, onFailed, onSubmitted, onUndone }) {
  const { toast } = useToast();
  const paused = useSavingPaused();
  const open = Boolean(payment);
  const [receivedOn, setReceivedOn] = useState(currentBusinessDate());
  const [method, setMethod] = useState("upi");
  const [reference, setReference] = useState("");
  const [checkedHow, setCheckedHow] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [record, setRecord] = useState(null);
  const [recordError, setRecordError] = useState("");
  const [duplicate, setDuplicate] = useState(null);
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);
  const busy = false; // the approval itself runs after the Undo time (lib/undoable)
  const [opening, setOpening] = useState(false);
  const [proof, setProof] = useState({ state: "none", url: "", warning: null }); // loading | ready | failed | missing | none

  // What the server read from the screenshot, when it can be used as is
  const today = currentBusinessDate();
  const readDate = payment?.readDate && payment.readDate <= today ? payment.readDate : null;
  const readAmount = payment?.readAmount ?? null;

  useEffect(() => {
    if (!payment) return;
    setReceivedOn(payment.receivedOn || readDate || currentBusinessDate());
    setMethod(METHODS.some(([v]) => v === payment.method) ? payment.method : "upi");
    setReference(payment.reference || payment.readUtr || "");
    setCheckedHow("");
    setAmount(String(payment.movedBack || readAmount == null ? payment.amount ?? "" : readAmount));
    setNote("");
    setRecord(null);
    setRecordError("");
    setDuplicate(null);
    setConfirmDuplicate(false);
  }, [payment]);

  // Load the member's proof to show it in the window (a short-lived private link)
  useEffect(() => {
    if (!payment) return undefined;
    let live = true;
    setProof({ state: "loading", url: "", warning: null });
    charityClient.files.proofLink(payment.kind === "bulk" ? { bulkGroupId: payment.bulkGroupId } : { challanId: payment.id })
      .then((link) => {
        if (live) setProof({ state: link?.url ? "ready" : "missing", url: link?.url || "", warning: link?.proof_warning || null });
      })
      .catch((e) => { if (live) setProof({ state: e?.status === 404 ? "missing" : "failed", url: "", warning: null }); });
    return () => { live = false; };
  }, [payment]);

  // Reference used for another payment? Checked while the form is open, so "approve anyway" shows
  // before approving (the approval itself runs after the window closes). Older servers: no check here.
  useEffect(() => {
    const ref = reference.trim();
    if (!payment || !ref || !NEEDS_REF.includes(method)) { setDuplicate(null); return undefined; }
    let live = true;
    const timer = setTimeout(() => {
      charityClient.challans.referenceCheck({ ref, challanId: payment.id, bulkGroupId: payment.kind === "bulk" ? payment.bulkGroupId : null })
        .then((r) => { if (live) setDuplicate(r?.duplicate_of || null); })
        .catch(() => {});
    }, 500);
    return () => { live = false; clearTimeout(timer); };
  }, [payment, reference, method]);

  // Shown to whoever approves; the server is told it was shown (and logs it)
  const warning = payment?.duplicateNote || proof.warning || null;
  const due = Number(payment?.amount || 0);
  const received = amount === "" ? NaN : Number(amount);
  const amountDiffers = Number.isFinite(received) && Math.abs(received - due) > 0.5;
  // A reference is welcome but not required: without one, the admin says how they checked the money.
  const refMissing = NEEDS_REF.includes(method) && !reference.trim();
  const noteNeeded = amountDiffers || method === "other" || (refMissing && checkedHow === "Other");
  const ready = receivedOn && Number.isFinite(received) && received >= 0
    && (!refMissing || checkedHow) && (!noteNeeded || note.trim()) && (!duplicate || confirmDuplicate);

  const viewProof = async () => {
    if (proof.url) { window.open(proof.url, "_blank", "noopener,noreferrer"); return; }
    setOpening(true);
    try {
      const link = await charityClient.files.proofLink(payment.kind === "bulk" ? { bulkGroupId: payment.bulkGroupId } : { challanId: payment.id });
      if (link?.url) window.open(link.url, "_blank", "noopener,noreferrer");
    } catch (e) {
      toast({ title: "Could not open the proof", description: e?.message || "Please try again.", variant: "destructive" });
    } finally {
      setOpening(false);
    }
  };

  // Approve with a few seconds to Undo (see lib/undoable). The bank check is sent as typed.
  const approve = () => {
    const p = payment;
    const file = record;
    const verificationBase = {
      received_on: receivedOn,
      payment_method: method,
      transaction_ref: reference.trim() || undefined,
      received_amount: received,
      verification_note: [refMissing && checkedHow && checkedHow !== "Other" ? `No reference · ${checkedHow}` : "", note.trim()]
        .filter(Boolean).join(" · ") || undefined,
      confirm_duplicate_ref: confirmDuplicate || undefined,
      seen_proof_warning: warning ? true : undefined,
    };
    const notes = note.trim() || undefined;
    onSubmitted?.(p);
    onOpenChange(false);
    runWithUndo({
      title: `Approving ${p.number || ""}`.trim(),
      description: `${p.memberLabel} · ${inr(p.amount)}. Tap Undo if this was a mistake.`,
      action: async () => {
        let recordId;
        if (file) {
          const up = await charityClient.files.upload(file);
          recordId = up?.file_url || undefined;
        }
        const verification = { ...verificationBase, bank_record_file_id: recordId };
        return p.kind === "bulk"
          ? charityClient.bulkOperations.approve(p.bulkGroupId, { admin_notes: notes, ...verification })
          : charityClient.challans.approve(p.id, verification);
      },
      onDone: (result) => {
        toast({ title: "Payment approved", description: `${p.number || ""} · the member was told and the receipt is ready.` });
        onApproved?.(result, p);
      },
      onError: (e) => {
        const detail = e?.data?.detail;
        const usedFor = (Array.isArray(detail) ? detail[0]?.input?.duplicate_of : detail?.duplicate_of) || null;
        const text = detail?.proof_warning
          ? `Please look at this first: ${detail.proof_warning}. Open the payment again to approve it.`
          : usedFor
          ? `This bank reference was already used for ${usedFor}. Open the payment again and tick "approve anyway" if one transfer covers both.`
          : (typeof detail === "string" && detail) || (Array.isArray(detail) && detail[0]?.msg) || detail?.message || e?.message || "Please try again.";
        toast({ title: `Not approved: ${p.number || ""}`, description: text, variant: "destructive" });
        onFailed?.(p, e);
      },
      onUndo: () => onUndone?.(p),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <DialogContent className="max-h-[92vh] max-w-md overflow-y-auto md:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-600" />Approve payment</DialogTitle>
          <DialogDescription>Check the money in the bank (statement or bank app), then fill in what you see.</DialogDescription>
        </DialogHeader>
        <SavingPausedNote />

        {warning && (
          <div role="alert" className="rounded-lg border-2 border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            <p className="flex gap-2 font-semibold"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />Check before approving: this proof was seen before</p>
            <p className="mt-1">{warning}.</p>
            <p className="mt-1 text-xs">Make sure this is a different payment in the bank. The decision is yours; your approval records that you saw this.</p>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-start md:gap-5">
        {/* The member's proof, beside the form (above it on phones). Tap to open full size. */}
        <div className="rounded-lg border bg-slate-100 p-2 dark:bg-slate-900 md:sticky md:top-0">
          {proof.state === "loading" && (
            <p className="flex h-32 items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Loading the member's proof…</p>
          )}
          {proof.state === "ready" && (
            <button type="button" onClick={viewProof} title="Open full size" className="block w-full cursor-zoom-in">
              <img src={proof.url} alt={`Member's proof for ${payment?.number || "this payment"}`}
                className="mx-auto max-h-64 w-auto rounded object-contain md:max-h-[68vh]"
                onError={() => setProof((p) => ({ ...p, state: "noimage" }))} />
            </button>
          )}
          {proof.state === "missing" && <p className="py-6 text-center text-sm text-slate-500">No proof was uploaded for this payment.</p>}
          {(proof.state === "noimage" || proof.state === "failed") && (
            <p className="py-4 text-center text-sm text-slate-600 dark:text-slate-300">
              {proof.state === "noimage" ? "This proof (e.g. a PDF) can't be shown here." : "The proof could not be loaded here."}
            </p>
          )}
          {proof.state !== "missing" && proof.state !== "loading" && (
            <Button type="button" variant="outline" size="sm" className="mt-2 h-8 w-full gap-1.5 bg-white dark:bg-slate-950" onClick={viewProof} disabled={opening}>
              {opening ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ExternalLink className="h-3.5 w-3.5" />}
              {proof.state === "ready" ? "Open full size" : "View member's proof"}
            </Button>
          )}
        </div>

        <div className="space-y-4">

        <div className="rounded-lg border bg-slate-50 p-3 text-sm dark:bg-slate-900">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-xs text-slate-500">{payment?.number}</p>
              <p className="font-semibold text-slate-900 dark:text-white">{payment?.memberLabel}</p>
              <p className="text-slate-600 dark:text-slate-300">{payment?.what}</p>
            </div>
            <p className="shrink-0 text-lg font-bold tabular-nums">{inr(due)}</p>
          </div>
        </div>

        {payment?.movedBack && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            <p className="flex gap-2 font-semibold"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />Approved before, then moved back for checking</p>
            {payment.movedBack.reason && <p className="mt-1">Reason: {payment.movedBack.reason}</p>}
            <p className="mt-1 text-xs">Check that this was fixed. The date and reference from before are filled in; change only what was wrong.</p>
          </div>
        )}


        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="ap-date">Date received *</Label>
            <Input id="ap-date" type="date" value={receivedOn} max={currentBusinessDate()} onChange={(e) => setReceivedOn(e.target.value)} />
            {!payment?.receivedOn && readDate && receivedOn === readDate && (
              <p className="text-xs text-slate-500">From the member's screenshot.</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Paid by *</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{METHODS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>

        {NEEDS_REF.includes(method) && (
          <div className="space-y-1.5">
            <Label htmlFor="ap-ref">Bank / UPI reference (UTR) <span className="font-normal text-slate-500">(if shown)</span></Label>
            <Input id="ap-ref" value={reference} maxLength={100}
              onChange={(e) => { setReference(e.target.value); setConfirmDuplicate(false); }}
              placeholder="e.g. 431245678901" />
            {!payment?.reference && payment?.readUtr && reference.trim() === payment.readUtr && (
              <p className="text-xs text-slate-500">Read from the member's screenshot. Check it matches the proof.</p>
            )}
            {refMissing && (
              <div className="space-y-1.5 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">No reference? How did you check the money came in? *</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {CHECKED_HOW.map((how) => (
                    <button key={how} type="button" onClick={() => setCheckedHow(how)}
                      className={`rounded-md border px-2 py-1.5 text-left text-xs ${checkedHow === how ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-900" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
                      {how}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {duplicate && (
          <div className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900">
            <p className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>This reference was already used for <b>{duplicate}</b>.</span></p>
            <label className="mt-2 flex items-center gap-2">
              <input type="checkbox" checked={confirmDuplicate} onChange={(e) => setConfirmDuplicate(e.target.checked)} />
              I checked: one transfer really covers both. Approve anyway.
            </label>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="ap-amount">Amount received (₹) *</Label>
          <Input id="ap-amount" type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} />
          {!payment?.movedBack && readAmount != null && received === readAmount && (
            <p className="text-xs text-slate-500">From the member's screenshot. Check what reached the bank.</p>
          )}
          {amountDiffers && (
            <p className="text-xs text-amber-700">
              Different from the amount due ({inr(due)}). Please add a note.{" "}
              <button type="button" className="font-semibold underline" onClick={() => setAmount(String(due))}>Use {inr(due)}</button>
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ap-note">Note {noteNeeded ? "*" : "(optional)"}</Label>
          <Textarea id="ap-note" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder={amountDiffers ? "e.g. Bank charge of ₹50 deducted" : "e.g. Paid through Al Ansari exchange"} />
        </div>

        <div className="space-y-1.5">
          <Label>Bank record (optional)</Label>
          <ProofPicker file={record} onClear={() => setRecord(null)} prompt="Screenshot or PDF of the bank statement line" maxUploadMb={5} error={recordError}
            onPick={(f) => { if (!f) { setRecord(null); return; } const p = proofFileProblem(f, 5); setRecordError(p); setRecord(p ? null : f); }} />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
          <Button type="button" onClick={approve} disabled={busy || !ready || paused} className="bg-emerald-600 hover:bg-emerald-700">
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Approve
          </Button>
        </div>
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
