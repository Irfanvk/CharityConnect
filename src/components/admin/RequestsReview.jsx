import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, KeyRound, Loader2, Lock, SkipForward, XCircle } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/lib/AuthContext";
import { runWithUndo } from "@/lib/undoable";
import { emitNotificationsChanged } from "@/lib/notificationState";
import { formatBusinessDate } from "@/lib/businessTime";

/*
 * Member requests, one at a time (same server calls as the Requests page): see what is asked,
 * Approve or Reject (with a reason; 6 seconds to Undo) or Skip. Your own requests wait for
 * another admin. Password resets are only counted here: approving one creates a link the admin
 * must hand over, so they open on the Requests page.
 */

const TYPE = {
  monthly_amount_change: "Change of monthly fee",
  profile_update: "Change of details",
  complaint: "Complaint",
  suggestion: "Suggestion",
  general: "Message",
};
const FIELD = { full_name: "Name", username: "Username", email: "Email", phone: "Phone", address: "Address", date_of_birth: "Date of birth", monthly_amount: "Monthly fee" };
const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

function changesOf(raw) {
  try {
    const v = typeof raw === "string" ? JSON.parse(raw || "{}") : raw;
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export default function RequestsReview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [skipped, setSkipped] = useState(() => new Set());
  const [done, setDone] = useState(() => new Set());
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["requests", "review", "pending"],
    queryFn: () => charityClient.requests.adminList({ status: "pending", skip: 0, limit: 100 }),
  });
  const { data: resets = [] } = useQuery({
    queryKey: ["admin", "password-reset-requests", "pending"],
    queryFn: () => charityClient.admin.listPasswordResetRequests({ status: "pending" }),
  });

  const all = (data?.items || []).filter((r) => !done.has(r.id));
  const mine = (r) => Number(r.user_id) === Number(user?.id);
  const queue = useMemo(() => {
    const open = all.filter((r) => !mine(r));
    return [...open.filter((r) => !skipped.has(r.id)), ...open.filter((r) => skipped.has(r.id))];
  }, [all, skipped]);
  const item = queue[0] || null;
  const own = all.filter(mine).length;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["requests"] });
    emitNotificationsChanged("updated");
    refetch();
  };
  const unmark = (r) => setDone((s) => { const n = new Set(s); n.delete(r.id); return n; });

  const decide = (r, approve, why = "") => {
    setDone((s) => new Set(s).add(r.id));
    runWithUndo({
      title: `${approve ? "Approving" : "Rejecting"} ${TYPE[r.request_type] || "request"}`,
      description: `${r.member_name || r.member_code || "Member"}${why ? ` · ${why}` : ""}`,
      action: () => (approve ? charityClient.requests.approve(r.id, "") : charityClient.requests.reject(r.id, why, "")),
      onDone: () => { toast({ title: approve ? "Request approved" : "Request rejected", description: "The member was told." }); refresh(); },
      onUndo: () => unmark(r),
      onError: (e) => { unmark(r); toast({ title: "Could not save", description: e?.message || "Please try again.", variant: "destructive" }); },
    });
  };

  const changes = item ? changesOf(item.requested_changes) : {};

  return (
    <div className="space-y-3">
      {resets.length > 0 && (
        <Link to="/admin/requests" className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
          <KeyRound className="h-4 w-4" />{resets.length} password reset{resets.length === 1 ? "" : "s"} waiting: open the Requests page (you will hand over a link).
        </Link>
      )}
      {isLoading ? (
        <p className="flex items-center gap-2 py-8 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />Loading…</p>
      ) : !item ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 py-12 text-center">
          <CheckCircle2 className="mx-auto mb-2 h-9 w-9 text-emerald-600" />
          <p className="font-semibold">No requests waiting for you</p>
          {own > 0 && <p className="text-sm text-slate-600">{own} of your own request{own === 1 ? "" : "s"} wait{own === 1 ? "s" : ""} for another admin.</p>}
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{TYPE[item.request_type] || item.request_type}</p>
          <p className="text-lg font-bold">{item.member_name || "Member"} <span className="text-sm font-normal text-slate-500">{item.member_code}</span></p>
          <p className="text-xs text-slate-500">Sent {formatBusinessDate(item.created_at, { day: "numeric", month: "short", year: "numeric" })}</p>
          {item.subject && <p className="font-semibold">{item.subject}</p>}
          {item.message && <p className="whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">{item.message}</p>}
          {item.request_type === "monthly_amount_change" && (
            <p className="rounded-lg bg-slate-50 p-2 text-sm dark:bg-slate-800">Monthly fee: <s className="text-slate-400">{inr(item.current_amount)}</s> → <b>{inr(item.requested_amount)}</b></p>
          )}
          {Object.keys(changes).length > 0 && (
            <ul className="space-y-0.5 rounded-lg bg-slate-50 p-2 text-sm dark:bg-slate-800">
              {Object.entries(changes).map(([k, v]) => <li key={k}>{FIELD[k] || k}: <b>{String(v ?? "—")}</b></li>)}
            </ul>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Button className="col-span-2 h-12 gap-2 bg-emerald-600 text-base hover:bg-emerald-700" onClick={() => decide(item, true)}><CheckCircle2 className="h-5 w-5" />Approve</Button>
            <Button variant="outline" className="h-11 gap-2 border-rose-200 bg-white text-rose-700" onClick={() => { setRejecting(item); setReason(""); }}><XCircle className="h-4 w-4" />Reject</Button>
            <Button variant="outline" className="h-11 gap-2 bg-white" onClick={() => setSkipped((s) => new Set(s).add(item.id))}><SkipForward className="h-4 w-4" />Skip</Button>
          </div>
          <p className="flex items-center gap-1 text-xs text-slate-500"><Lock className="h-3.5 w-3.5" />Big or unusual changes: open the full Requests page for every detail.</p>
          {queue.length > 1 && <p className="text-center text-xs text-slate-500">{queue.length - 1} more after this one</p>}
        </div>
      )}

      <Dialog open={Boolean(rejecting)} onOpenChange={(v) => { if (!v) setRejecting(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject this request</DialogTitle>
            <DialogDescription>The member sees the reason.</DialogDescription>
          </DialogHeader>
          <Textarea rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why (10 letters at least)" />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejecting(null)}>Back</Button>
            <Button className="bg-rose-600 hover:bg-rose-700" disabled={reason.trim().length < 10}
              onClick={() => { const r = rejecting; setRejecting(null); decide(r, false, reason.trim()); }}>Reject</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
