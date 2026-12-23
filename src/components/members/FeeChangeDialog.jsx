import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CalendarClock, Loader2 } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { formatMonth } from "@/lib/challanStatus";
import FeeHistory from "@/components/members/FeeHistory";

/*
 * Admins: set a member's monthly fee FROM A CHOSEN MONTH (past, or up to 12 months ahead).
 * Step 1: month, amount, reason -> "Check" asks the server what would change (nothing saved).
 * Step 2: the preview (unpaid months re-priced, paid months kept, a later change replaced)
 * -> "Save change". If the fee before was ₹500 or more, the new fee cannot be below ₹500.
 * The member is notified and sees it, with the reason, in their fee history.
 */
const FLOOR = 500;
const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const errorText = (e) => {
  const d = e?.data?.detail;
  return (typeof d === "string" && d) || (Array.isArray(d) && d[0]?.msg) || d?.message || e?.message || "Please try again.";
};

export default function FeeChangeDialog({ member, open, onOpenChange }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [month, setMonth] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setMonth(""); setAmount(""); setReason(""); setPreview(null); setError(""); setBusy(false);
  }, [open]);
  useEffect(() => { setPreview(null); setError(""); }, [month, amount, reason]);

  const body = { amount: Number(amount), effective_from: month, reason: reason.trim() };
  const filled = /^\d{4}-\d{2}$/.test(month) && Number(amount) > 0 && reason.trim().length >= 3;

  const check = async () => {
    setBusy(true); setError("");
    try {
      setPreview(await charityClient.members.feeChange(member.id, { ...body, dry_run: true }));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setBusy(true); setError("");
    try {
      const out = await charityClient.members.feeChange(member.id, body);
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["challans"] });
      toast({
        title: `Fee set to ${inr(out.amount)} from ${formatMonth(out.effective_from)}`,
        description: `${out.unpaid_repriced.length} month(s) not paid yet changed. The member was notified.`,
      });
      onOpenChange(false);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <DialogContent className="max-h-[92vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><CalendarClock className="h-5 w-5 text-emerald-600" />Change fee from a month</DialogTitle>
          <DialogDescription>
            {member?.full_name} ({member?.member_code}) · now {inr(member?.monthly_amount)} a month
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="fee-from">From month</Label>
              <Input id="fee-from" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="fee-amount">New fee (₹)</Label>
              <Input id="fee-amount" type="number" inputMode="decimal" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="fee-reason">Reason (the member sees it)</Label>
            <Textarea id="fee-reason" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)}
              placeholder="For example: agreed with the member at the meeting on 15 Dec" />
          </div>
          <p className="text-xs text-slate-500">
            Months not paid yet from that month on take the new fee. Paid or sent months keep what was paid. If the fee before was {inr(FLOOR)} or more, the new fee cannot be below {inr(FLOOR)}.
          </p>
          {/* Earlier changes, so the admin sees them before deciding */}
          {!preview && member?.id && <FeeHistory memberId={member.id} />}

          {preview && (
            <div className="space-y-2 rounded-lg border-2 border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-800 dark:bg-emerald-950/30">
              <p className="font-semibold">
                From {formatMonth(preview.effective_from)}: {inr(preview.old_fee_at_month)} → {inr(preview.amount)} a month
              </p>
              {preview.unpaid_repriced.length > 0 ? (
                <div>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Not paid yet, will change ({preview.unpaid_repriced.length}):</p>
                  <ul className="mt-1 max-h-32 space-y-0.5 overflow-y-auto text-xs">
                    {preview.unpaid_repriced.map((r) => (
                      <li key={r.id}>{formatMonth(r.month)} · {r.number}: {inr(r.from)} → <b>{inr(r.to)}</b></li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-xs text-slate-600 dark:text-slate-300">No started payment changes; new payments from that month use the new fee.</p>
              )}
              {preview.paid_months_kept > 0 && (
                <p className="text-xs text-slate-600 dark:text-slate-300">{preview.paid_months_kept} month(s) already paid or sent from then keep what was paid.</p>
              )}
              {preview.replaced.length > 0 && (
                <p className="flex gap-1.5 text-xs text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Replaces the later change{preview.replaced.length > 1 ? "s" : ""}: {preview.replaced.map((r) => `${inr(r.amount)} from ${formatMonth(r.effective_from)}`).join(", ")} (kept in the history, crossed out).
                </p>
              )}
              <p className="text-xs text-slate-600 dark:text-slate-300">Fee now (this month): {inr(preview.current_fee)}. The member gets a notification with the reason.</p>
            </div>
          )}
          {error && <p className="rounded-md bg-rose-50 p-2 text-sm text-rose-700" role="alert">{error}</p>}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
          {preview ? (
            <Button type="button" className="bg-emerald-600 hover:bg-emerald-700" onClick={save} disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save change
            </Button>
          ) : (
            <Button type="button" onClick={check} disabled={busy || !filled}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Check
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
