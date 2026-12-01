import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle, CheckCircle2, ChevronRight, ExternalLink, Loader2, Lock, RotateCcw, ShieldCheck, SkipForward, UserRound, XCircle,
} from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/lib/AuthContext";
import { isAdminRole } from "@/lib/roles";
import { formatBusinessDate } from "@/lib/businessTime";
import { monthList } from "@/lib/payNote";
import { runWithUndo } from "@/lib/undoable";
import { emitNotificationsChanged } from "@/lib/notificationState";
import { updateBulkGroupStatus } from "@/lib/bulkGroupStore";
import ApprovePaymentDialog, { toApprovalPayment } from "@/components/challans/ApprovePaymentDialog";
import MemberQuickCard from "@/components/members/MemberQuickCard";
import RequestsReview from "@/components/admin/RequestsReview";
import FeeConfirmBar from "@/components/members/FeeConfirmBar";

/*
 * Check payments, one at a time: the screenshot big, the details next to it,
 * Approve (checked against the bank) · Reject (tap a reason) · Skip. Oldest first.
 * Payments this admin may not approve (own, entered or collected by them, moved back by them)
 * are kept for another admin and skipped by default.
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const METHOD = { upi: "UPI", bank_transfer: "Bank transfer", cash: "Cash", cheque: "Cheque", other: "Other" };
const REJECT_REASONS = [
  "Amount does not match",
  "Screenshot is not clear",
  "Money is not in the bank",
  "Wrong month",
  "Same screenshot used before",
  "Other",
];

function ProofView({ item }) {
  const [state, setState] = useState({ loading: true, url: null, failed: false, isImage: true });
  useEffect(() => {
    let alive = true;
    setState({ loading: true, url: null, failed: false, isImage: true });
    charityClient.files.proofLink(item.kind === "bulk" ? { bulkGroupId: item.bulk_group_id } : { challanId: item.id })
      .then((r) => alive && setState({ loading: false, url: r?.url || null, failed: !r?.url, isImage: !/\.pdf(\?|$)/i.test(r?.url || "") }))
      .catch(() => alive && setState({ loading: false, url: null, failed: true, isImage: true }));
    return () => { alive = false; };
  }, [item.kind, item.id, item.bulk_group_id]);
  if (state.loading) return <div className="flex h-72 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>;
  if (state.failed || !state.url) {
    return <div className="flex h-40 items-center justify-center rounded-2xl bg-slate-100 text-sm text-slate-500 dark:bg-slate-800">{item.payment_method === "cash" ? "Cash: no screenshot" : "No screenshot"}</div>;
  }
  return (
    <div className="space-y-2">
      {state.isImage ? (
        <a href={state.url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700">
          <img src={state.url} alt="Payment screenshot" className="max-h-[60vh] w-full object-contain"
            onError={() => setState((s) => ({ ...s, isImage: false }))} />
        </a>
      ) : null}
      <Button asChild variant="outline" className="h-10 w-full gap-2 bg-white">
        <a href={state.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />Open the screenshot</a>
      </Button>
    </div>
  );
}

function RejectDialog({ item, onOpenChange, onConfirm }) {
  const [kind, setKind] = useState(null);
  const [note, setNote] = useState("");
  useEffect(() => { if (item) { setKind(null); setNote(""); } }, [item]);
  const reason = kind ? (kind === "Other" ? note.trim() : `${kind}${note.trim() ? `: ${note.trim()}` : ""}`) : "";
  const ready = reason.length >= 10;
  return (
    <Dialog open={Boolean(item)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><XCircle className="h-5 w-5 text-rose-600" />Reject {item?.challan_no}</DialogTitle>
          <DialogDescription>The member sees this reason and can send a new screenshot.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          {REJECT_REASONS.map((r) => (
            <button key={r} type="button" onClick={() => setKind(r)}
              className={`rounded-xl border-2 px-3 py-2.5 text-left text-sm font-medium ${kind === r ? "border-rose-500 bg-rose-50 text-rose-900" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
              {r}
            </button>
          ))}
        </div>
        {kind && (
          <Textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder={kind === "Other" ? "Write the reason (10 letters at least)" : "Add a short note (optional)"} />
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Back</Button>
          <Button className="bg-rose-600 hover:bg-rose-700" disabled={!ready} onClick={() => onConfirm(reason)}>Reject</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Review() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const canDecide = isAdminRole(user);
  const [showAll, setShowAll] = useState(false);
  const [tab, setTab] = useState("payments"); // payments | requests | members
  const [done, setDone] = useState(() => new Set()); // decided here (hidden while the list refreshes)
  const [skipped, setSkipped] = useState(() => new Set());
  const [approving, setApproving] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [cardFor, setCardFor] = useState(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin", "review-queue"],
    queryFn: () => charityClient.admin.reviewQueue(),
    refetchInterval: 60 * 1000,
  });
  const keyOf = (i) => (i.kind === "bulk" ? `b:${i.bulk_group_id}` : `c:${i.id}`);
  const all = (data?.items || []).filter((i) => !done.has(keyOf(i)));
  const mine = all.filter((i) => !i.blocked_reason);
  const list = showAll ? all : mine;
  const queue = useMemo(() => [...list.filter((i) => !skipped.has(keyOf(i))), ...list.filter((i) => skipped.has(keyOf(i)))], [list, skipped]);
  const item = queue[0] || null;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["challans"] });
    queryClient.invalidateQueries({ queryKey: ["admin-area"] });
    emitNotificationsChanged("updated");
    refetch();
  };
  const markDone = (i) => setDone((s) => new Set(s).add(keyOf(i)));
  const unmark = (i) => setDone((s) => { const n = new Set(s); n.delete(keyOf(i)); return n; });
  // The approve screen hands back its own payment ({ kind, id, bulkGroupId }).
  const fromPayment = (p) => (p.kind === "bulk" ? { kind: "bulk", bulk_group_id: p.bulkGroupId } : { kind: "single", id: p.id });
  const skip = (i) => setSkipped((s) => new Set(s).add(keyOf(i)));

  const reject = (i, reason) => {
    setRejecting(null);
    markDone(i);
    runWithUndo({
      title: `Rejecting ${i.challan_no}`,
      description: `${i.member_name || i.member_code} · ${reason}`,
      action: () => (i.kind === "bulk"
        ? charityClient.bulkOperations.reject(i.bulk_group_id, { reason, action: "reject" })
        : charityClient.challans.reject(i.id, { rejection_reason: reason })),
      onDone: () => {
        if (i.kind === "bulk") updateBulkGroupStatus(i.bulk_group_id, "rejected");
        toast({ title: "Rejected", description: "The member was told the reason." });
        refresh();
      },
      onUndo: () => unmark(i),
      onError: (e) => { unmark(i); toast({ title: "Reject failed", description: e?.message || "Please try again.", variant: "destructive" }); },
    });
  };

  const what = (i) => (i.type === "campaign" ? `Donation · ${i.campaign_name || "campaign"}` : monthList(i.months));

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-white"><ShieldCheck className="h-6 w-6 text-emerald-600" />Check payments</h1>
          <p className="text-sm text-slate-500">
            {isLoading ? "Loading…" : `${mine.length} for you to check${all.length > mine.length ? ` · ${all.length - mine.length} for another admin` : ""}. Oldest first.`}
          </p>
        </div>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {[[false, "For me"], [true, "All waiting"]].map(([v, l]) => (
            <button key={l} type="button" onClick={() => setShowAll(v)} aria-pressed={showAll === v}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${showAll === v ? "bg-white shadow-sm dark:bg-slate-900" : "text-slate-600 dark:text-slate-300"}`}>{l}</button>
          ))}
        </div>
      </div>

      {canDecide && (
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {[["payments", `Payments${mine.length ? ` (${mine.length})` : ""}`], ["requests", "Requests"], ["members", "New members"]].map(([v, l]) => (
            <button key={v} type="button" onClick={() => setTab(v)} aria-pressed={tab === v}
              className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${tab === v ? "bg-white shadow-sm dark:bg-slate-900" : "text-slate-600 dark:text-slate-300"}`}>{l}</button>
          ))}
        </div>
      )}

      {tab === "requests" && canDecide ? (
        <RequestsReview />
      ) : tab === "members" && canDecide ? (
        <div className="space-y-2">
          <FeeConfirmBar />
          <p className="text-center text-sm text-slate-500">New members who joined by invite appear here until you approve them.</p>
        </div>
      ) : isLoading ? (
        <p className="flex items-center gap-2 py-10 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />Loading…</p>
      ) : !item ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 py-14 text-center dark:border-emerald-900 dark:bg-emerald-950/20">
          <CheckCircle2 className="mx-auto mb-2 h-10 w-10 text-emerald-600" />
          <p className="text-lg font-semibold">All checked</p>
          <p className="text-sm text-slate-600">Nothing is waiting for you.{all.length > 0 && !showAll ? " Others wait for another admin." : ""}</p>
          <Button asChild variant="outline" className="mt-3 bg-white"><Link to="/AdminArea">Back to Admin area</Link></Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
          <ProofView item={item} />
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <p className="font-mono text-xs text-slate-500">{item.challan_no}{item.kind === "bulk" ? " · several months, one screenshot" : ""}</p>
              <button type="button" onClick={() => setCardFor(item.member_id)} className="mt-0.5 flex items-center gap-1 text-left text-lg font-bold text-slate-900 hover:underline dark:text-white">
                <UserRound className="h-4 w-4 text-sky-600" />{item.member_name || "Member"} <span className="text-sm font-normal text-slate-500">{item.member_code}</span>
              </button>
              <p className="text-sm text-slate-700 dark:text-slate-300">{what(item)}</p>
              <p className="mt-1 text-3xl font-extrabold tabular-nums">{inr(item.amount)}</p>
              <dl className="mt-2 space-y-0.5 text-sm text-slate-600 dark:text-slate-300">
                {item.payment_method && <div>Paid by: <b>{METHOD[item.payment_method] || item.payment_method}</b></div>}
                {item.transaction_ref && <div>Reference: <b className="font-mono">{item.transaction_ref}</b></div>}
                {item.received_on && <div>Date received: <b>{formatBusinessDate(item.received_on)}</b></div>}
                {item.sent_at && <div>Sent: {formatBusinessDate(item.sent_at, { day: "numeric", month: "short", year: "numeric" })}</div>}
              </dl>
              {item.proof_duplicate_of && (
                <p className="mt-2 flex gap-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />{item.proof_duplicate_of}</p>
              )}
              {item.reversed_at && (
                <p className="mt-2 flex gap-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900"><RotateCcw className="mt-0.5 h-4 w-4 shrink-0" />Moved back{item.reversal_reason ? `: ${item.reversal_reason}` : ""}</p>
              )}
            </div>

            {item.blocked_reason ? (
              <p className="flex items-center gap-2 rounded-xl bg-slate-100 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200"><Lock className="h-4 w-4 shrink-0" />{item.blocked_reason}</p>
            ) : canDecide ? (
              <div className="grid grid-cols-2 gap-2">
                <Button className="col-span-2 h-14 gap-2 bg-emerald-600 text-lg hover:bg-emerald-700"
                  onClick={() => { setApproving(toApprovalPayment({ ...item, is_bulk_group: item.kind === "bulk", months_covered: item.months, total_amount: item.amount })); }}>
                  <CheckCircle2 className="h-5 w-5" />Approve
                </Button>
                <Button variant="outline" className="h-12 gap-2 border-rose-200 bg-white text-rose-700 hover:bg-rose-50" onClick={() => setRejecting(item)}>
                  <XCircle className="h-4 w-4" />Reject
                </Button>
                <Button variant="outline" className="h-12 gap-2 bg-white" onClick={() => skip(item)}>
                  <SkipForward className="h-4 w-4" />Skip
                </Button>
              </div>
            ) : null}
            {(item.blocked_reason || !canDecide) && (
              <Button variant="outline" className="h-12 w-full gap-2 bg-white" onClick={() => skip(item)}><ChevronRight className="h-4 w-4" />Next</Button>
            )}
            {queue.length > 1 && <p className="text-center text-xs text-slate-500">{queue.length - 1} more after this one</p>}
          </div>
        </div>
      )}

      <ApprovePaymentDialog
        payment={approving}
        onOpenChange={(open) => { if (!open) setApproving(null); }}
        onSubmitted={(p) => markDone(fromPayment(p))}
        onUndone={(p) => unmark(fromPayment(p))}
        onApproved={(_, p) => {
          if (p.kind === "bulk" && p.bulkGroupId) updateBulkGroupStatus(p.bulkGroupId, "approved");
          refresh();
        }}
        onFailed={(p) => { unmark(fromPayment(p)); refresh(); }}
      />
      <RejectDialog item={rejecting} onOpenChange={(v) => { if (!v) setRejecting(null); }} onConfirm={(reason) => reject(rejecting, reason)} />
      <MemberQuickCard memberId={cardFor} onOpenChange={(v) => { if (!v) setCardFor(null); }} />
    </div>
  );
}
