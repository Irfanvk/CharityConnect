import React, { useCallback, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Loader2, UserPlus, XCircle } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { doneByText } from "@/components/common/DoneBy";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { useDeepLink } from "@/lib/useDeepLink";
import { format } from "@/lib/dateTime";
import { formatMemberId } from "@/lib/utils";
import { formatLocation } from "@/lib/countries";
import { emitNotificationsChanged } from "@/lib/notificationState";
import { usePublicSettings } from "@/lib/usePublicSettings";

export const APPLICATIONS_QUERY_KEY = ["admin", "membership-applications"];
const DEEP_LINK_PARAMS = ["request"];
const MIN_REASON_LENGTH = 10;
const STATUS_STYLES = { pending: "bg-amber-100 text-amber-800", approved: "bg-emerald-100 text-emerald-800", rejected: "bg-rose-100 text-rose-800" };

function errorText(err, fallback) {
  const detail = err?.data?.detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  if (typeof detail === "string") return detail;
  return err?.message || fallback;
}

const safeDate = (v, f = "d MMM yyyy, h:mm a") => { try { return v ? format(new Date(v), f) : ""; } catch { return ""; } };

function thisMonth() {
  const d = new Date(Date.now() + 330 * 60000); // India date
  return d.toISOString().slice(0, 7);
}

function Row({ label, children }) {
  return (
    <div className="px-3 py-2">
      <p className="text-xs text-slate-500">{label}</p>
      <div className="mt-0.5 break-words text-sm font-medium">{children || "—"}</div>
    </div>
  );
}

/** Admin → Requests → Membership applications: new people who applied (from a member's card
 *  page or the login page). Approve = member record (next Member ID) + login; reject = reason. */
export default function MembershipApplicationsPanel({ enabled }) {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ monthly_member: true, monthly_amount: "", start_month: thisMonth(), notes: "", reason: "" });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { min_monthly_fee: minFee } = usePublicSettings();

  const { data = { items: [] }, isLoading } = useQuery({
    queryKey: [...APPLICATIONS_QUERY_KEY, statusFilter],
    queryFn: () => charityClient.membershipApplications.list({ status: statusFilter, limit: 100 }),
    enabled,
  });

  const openReview = useCallback((item) => {
    setSelected(item);
    setForm({ monthly_member: true, monthly_amount: String(minFee || ""), start_month: thisMonth(), notes: "", reason: "" });
  }, [minFee]);

  const onDeepLink = useCallback((_p, value) => {
    const item = (data.items || []).find((i) => String(i.id) === String(value));
    if (item) openReview(item);
  }, [data.items, openReview]);
  useDeepLink({ params: DEEP_LINK_PARAMS, ready: enabled && !isLoading, onFound: onDeepLink });

  const after = (title, description) => {
    queryClient.invalidateQueries({ queryKey: APPLICATIONS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: ["admin-area"] });
    queryClient.invalidateQueries({ queryKey: ["members"] });
    emitNotificationsChanged?.();
    setSelected(null);
    toast({ title, description });
  };

  const approve = useMutation({
    mutationFn: () => charityClient.membershipApplications.approve(selected.id, {
      monthly_member: form.monthly_member,
      monthly_amount: form.monthly_member ? Number(form.monthly_amount || 0) : 0,
      start_month: form.start_month,
      admin_notes: form.notes.trim() || null,
    }),
    onSuccess: (item) => after("Member added", `${item.full_name} is now ${formatMemberId(item.created_member_code)} and can sign in.`),
    onError: (err) => toast({ title: "Could not approve", description: errorText(err, "Please try again."), variant: "destructive" }),
  });
  const reject = useMutation({
    mutationFn: () => charityClient.membershipApplications.reject(selected.id, form.reason.trim(), form.notes.trim() || null),
    onSuccess: (item) => after("Application rejected", `${item.full_name} will see your reason when they sign in.`),
    onError: (err) => toast({ title: "Could not reject", description: errorText(err, "Please try again."), variant: "destructive" }),
  });

  const items = data.items || [];
  const busy = approve.isPending || reject.isPending;
  const conflicts = selected?.checks?.conflicts || [];
  const possible = selected?.checks?.possible_members || [];
  const feeOk = !form.monthly_member || Number(form.monthly_amount) > 0;
  const canApprove = selected?.status === "pending" && !conflicts.length && feeOk && /^\d{4}-\d{2}$/.test(form.start_month);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          New people who applied to become members, from a member&apos;s card (QR or shared link) or the login page.
          Approving makes their member record and login.
        </p>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
            <SelectItem value="all">All</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
      ) : items.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-12 text-center text-slate-500">
            <UserPlus className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            {statusFilter === "pending" ? "No applications waiting." : "Nothing to show."}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} data-deeplink={`request-${item.id}`} className="border-0 shadow-sm">
              <CardContent className="flex items-start gap-3 p-4">
                {item.photo_url
                  ? <img src={item.photo_url} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                  : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400"><UserPlus className="h-5 w-5" /></span>}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="break-words font-semibold text-slate-900">{item.full_name}</p>
                    <Badge className={`${STATUS_STYLES[item.status] || ""} shrink-0 capitalize`}>{item.status}</Badge>
                  </div>
                  <p className="text-sm text-slate-500">
                    {formatLocation(item) || "—"}
                    {item.referred_by ? ` · from ${formatMemberId(item.referred_by.member_code)}'s card` : " · from the login page"}
                  </p>
                  <p className="text-xs text-slate-400">{safeDate(item.created_at)}</p>
                  {item.status === "pending" && (item.checks?.conflicts?.length > 0 || item.checks?.possible_members?.length > 0) && (
                    <p className="flex items-center gap-1 text-xs font-medium text-amber-700"><AlertTriangle className="h-3.5 w-3.5" />Check before approving</p>
                  )}
                  {item.status === "approved" && item.created_member_code && <p className="text-sm text-emerald-700">Now {formatMemberId(item.created_member_code)}</p>}
                  {item.status === "rejected" && item.rejection_reason && <p className="break-words text-sm text-rose-700">Reason: {item.rejection_reason}</p>}
                  <Button size="sm" variant={item.status === "pending" ? "default" : "outline"} onClick={() => openReview(item)}>
                    {item.status === "pending" ? "Review" : "View"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Membership application</DialogTitle>
            <DialogDescription>Sent {safeDate(selected?.created_at)}</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {selected.photo_url
                  ? <a href={selected.photo_url} target="_blank" rel="noopener noreferrer"><img src={selected.photo_url} alt="" className="h-20 w-20 rounded-full object-cover" /></a>
                  : <span className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-400">No photo</span>}
                <div>
                  <p className="text-lg font-bold text-slate-900">{selected.full_name}</p>
                  <p className="text-sm text-slate-500">
                    {selected.referred_by
                      ? <>Came from the card of <strong>{formatMemberId(selected.referred_by.member_code)}</strong> {selected.referred_by.full_name}</>
                      : "Came from the login page (no member card)"}
                  </p>
                </div>
              </div>

              {selected.status === "pending" && (conflicts.length > 0 || possible.length > 0) && (
                <div className="space-y-1 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                  {conflicts.map((c, i) => <p key={i} className="flex gap-1.5"><XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />{c}</p>)}
                  {possible.map((p) => (
                    <p key={p.member_code} className="flex gap-1.5">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      May already be a member: {formatMemberId(p.member_code)} {p.full_name} ({p.why}). If so, reject and ask them to use &quot;I&apos;m already a member&quot;.
                    </p>
                  ))}
                </div>
              )}

              <div className="divide-y rounded-lg border">
                <Row label="Mobile">{selected.phone}</Row>
                <Row label="WhatsApp">{selected.whatsapp_phone || "Same / not given"}</Row>
                <Row label="Email">{selected.email || "Not given"}</Row>
                <Row label="Lives in">{formatLocation(selected)}</Row>
                <Row label="Date of birth">{safeDate(selected.date_of_birth, "d MMM yyyy")}</Row>
                <Row label="Note to the committee">{selected.note || "No note"}</Row>
                <Row label="Username they chose">{selected.username}</Row>
              </div>

              {selected.status === "pending" ? (
                <>
                  <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                    <p className="text-sm font-semibold text-slate-800">If you approve</p>
                    <label className="flex items-center gap-2 text-sm">
                      <Checkbox checked={form.monthly_member} onCheckedChange={(v) => set({ monthly_member: v === true })} />
                      Monthly member (pays a monthly fee)
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {form.monthly_member && (
                        <div className="space-y-1">
                          <label className="text-xs text-slate-600" htmlFor="app-fee">Monthly fee (₹)</label>
                          <Input id="app-fee" type="number" min="1" inputMode="numeric" value={form.monthly_amount} onChange={(e) => set({ monthly_amount: e.target.value })} />
                        </div>
                      )}
                      <div className="space-y-1">
                        <label className="text-xs text-slate-600" htmlFor="app-start">Member from (month)</label>
                        <Input id="app-start" type="month" value={form.start_month} onChange={(e) => set({ start_month: e.target.value })} />
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">They get the next Member ID and can sign in with the username and password they chose. Fees are due from this month.</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Admin notes (optional)</label>
                    <Textarea value={form.notes} onChange={(e) => set({ notes: e.target.value })} rows={2} placeholder="e.g. Met at the Friday gathering" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Rejection reason (needed to reject)</label>
                    <Textarea value={form.reason} onChange={(e) => set({ reason: e.target.value })} rows={2} placeholder="Shown to the person when they sign in" />
                    {form.reason.trim() && form.reason.trim().length < MIN_REASON_LENGTH && <p className="text-xs text-rose-600">At least {MIN_REASON_LENGTH} characters.</p>}
                  </div>
                  <div className="sticky bottom-0 -mx-6 -mb-6 flex gap-3 border-t bg-background px-6 py-3">
                    <Button variant="destructive" className="flex-1" disabled={busy || form.reason.trim().length < MIN_REASON_LENGTH} onClick={() => reject.mutate()}>
                      {reject.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reject"}
                    </Button>
                    <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" disabled={busy || !canApprove} onClick={() => approve.mutate()}>
                      {approve.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Approve and add member"}
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-1 rounded-md border p-3 text-sm text-slate-600">
                  <p>Status: <strong className="capitalize">{selected.status}</strong>
                    {selected.reviewed_by_name && (
                      <span className="block text-xs text-slate-500">
                        {doneByText(selected.status === "rejected" ? "Rejected" : "Approved", selected.reviewed_by_name, selected.reviewed_at)}
                      </span>
                    )}
                  </p>
                  {selected.created_member_code && <p>Member ID: <strong>{formatMemberId(selected.created_member_code)}</strong></p>}
                  {selected.admin_notes && <p className="break-words">Notes: {selected.admin_notes}</p>}
                  {selected.rejection_reason && <p className="break-words">Reason: {selected.rejection_reason}</p>}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
