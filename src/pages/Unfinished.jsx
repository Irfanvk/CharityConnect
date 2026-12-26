import React, { useMemo, useState } from "react";
import { isAdminRole } from "@/lib/roles";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellRing, CheckCircle2, Clock, HandCoins, ListChecks, Loader2, Phone, Search, Trash2, X } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { formatISTDate } from "@/lib/dateTime";
import { emitNotificationsChanged } from "@/lib/notificationState";
import NewPaymentWizard from "@/components/challans/NewPaymentWizard";
import MovedBackSection from "@/components/challans/MovedBackSection";
import MemberQuickCard from "@/components/members/MemberQuickCard";
import { useSearchParams } from "react-router-dom";

/*
 * Admins: payments members started but never finished (no proof uploaded).
 * Members are reminded automatically at 48 hours and 7 days; admins get one summary each
 * morning. From here an admin can remind now, record the money as received, or cancel.
 * Payments are grouped by member; admins tick many (or "all of this member", "already paid",
 * "open 30+ days") and cancel them in one go with one reason. Each member is told once and
 * every cancel is logged. Admins get a clean-up summary on Sundays.
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const FILTERS = [["48", "Open 2+ days"], ["720", "Open 30+ days"], ["0", "All unfinished"]];
const OLD_HOURS = 30 * 24;

function age(hours) {
  if (hours == null) return "";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

const errorText = (e) => (typeof e?.data?.detail === "string" ? e.data.detail : e?.message) || "Please try again.";

export default function Unfinished() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [params] = useSearchParams();
  const [minHours, setMinHours] = useState(() => (FILTERS.some(([v]) => v === params.get("min")) ? params.get("min") : "48"));
  const [selected, setSelected] = useState(() => new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkReason, setBulkReason] = useState("");
  const [search, setSearch] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [recordFor, setRecordFor] = useState(null); // full member record for the form
  const [loadingMember, setLoadingMember] = useState(null);
  const [cardFor, setCardFor] = useState(null);
  const movedBackView = params.get("view") === "moved-back";

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => charityClient.auth.me(), staleTime: 5 * 60 * 1000 });
  const { data, isLoading } = useQuery({
    queryKey: ["challans", "unfinished", minHours],
    queryFn: () => charityClient.challans.unfinished({ min_hours: minHours }),
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["challans"] });

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    const all = data?.items || [];
    return q ? all.filter((i) => `${i.member_code} ${i.member_name} ${i.what}`.toLowerCase().includes(q)) : all;
  }, [data, search]);
  const members = new Set(items.map((i) => i.member_id)).size;
  // One card per member, in the order of their oldest payment.
  const groups = useMemo(() => {
    const map = new Map();
    for (const i of items) {
      if (!map.has(i.member_id)) map.set(i.member_id, { member_id: i.member_id, member_code: i.member_code, member_name: i.member_name, phone: i.phone, items: [] });
      map.get(i.member_id).items.push(i);
    }
    return [...map.values()];
  }, [items]);
  const canCancel = isAdminRole(user);
  // Selection only keeps payments that are still in the list.
  const chosen = items.filter((i) => selected.has(i.id));
  const chosenTotal = chosen.reduce((a, i) => a + Number(i.amount || 0), 0);
  const chosenMembers = new Set(chosen.map((i) => i.member_id)).size;
  const setMany = (ids, on) => setSelected((prev) => {
    const next = new Set(prev);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    return next;
  });
  const toggle = (id) => setMany([id], !selected.has(id));
  const leftovers = items.filter((i) => i.already_paid).length;

  const remind = useMutation({
    mutationFn: (item) => charityClient.challans.remind(item.id),
    onSuccess: (_, item) => { toast({ title: "Reminder sent", description: `${item.member_name || item.member_code} was reminded about ${item.what}.` }); refresh(); },
    onError: (e) => toast({ title: "Could not send the reminder", description: errorText(e), variant: "destructive" }),
  });
  const cancel = useMutation({
    mutationFn: ({ item, why }) => charityClient.challans.delete(item.id, why),
    onSuccess: (_, { item }) => {
      toast({ title: "Payment cancelled", description: `${item.what} for ${item.member_name || item.member_code}. The member was told.` });
      setCancelTarget(null); setReason(""); refresh(); emitNotificationsChanged("updated");
    },
    onError: (e) => toast({ title: "Could not cancel", description: errorText(e), variant: "destructive" }),
  });

  const bulk = useMutation({
    mutationFn: () => charityClient.challans.cancelUnfinished(chosen.map((i) => i.id), bulkReason.trim()),
    onSuccess: (out) => {
      const skipped = out?.skipped?.length || 0;
      toast({
        title: `${out.cancelled} payment${out.cancelled === 1 ? "" : "s"} cancelled`,
        description: `${out.members} member${out.members === 1 ? " was" : "s were"} told once each.${skipped ? ` ${skipped} skipped (already handed in or your own).` : ""}`,
      });
      setSelected(new Set()); setBulkOpen(false); setBulkReason(""); refresh(); emitNotificationsChanged("updated");
    },
    onError: (e) => toast({ title: "Could not cancel", description: errorText(e), variant: "destructive" }),
  });

  const openRecord = async (item) => {
    setLoadingMember(item.id);
    try {
      setRecordFor(await charityClient.members.get(item.member_id));
    } catch (e) {
      toast({ title: "Could not open the member", description: errorText(e), variant: "destructive" });
    } finally {
      setLoadingMember(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Unfinished payments</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Payments members started but never uploaded proof for. Members are reminded automatically after 2 days and
          again after 7 days; admins get one summary each morning and a clean-up summary on Sundays. Tick payments
          (or a whole member) to cancel many at once.
        </p>
      </div>

      <MovedBackSection highlight={movedBackView} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 sm:w-[28rem]">
          {FILTERS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => { setMinHours(value); setSelected(new Set()); }}
              aria-pressed={minHours === value}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${minHours === value ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, member ID or month" className="pl-9" />
        </div>
      </div>

      {!isLoading && items.length > 0 && (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {items.length} payment{items.length === 1 ? "" : "s"} from {members} member{members === 1 ? "" : "s"}
          {leftovers > 0 && ` · ${leftovers} already paid another way (safe to cancel)`}
        </p>
      )}

      {canCancel && !isLoading && items.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-900">
          <ListChecks className="ml-1 h-4 w-4 text-slate-500" />
          <span className="font-medium text-slate-700 dark:text-slate-200">Select:</span>
          <Button size="sm" variant="outline" className="h-8 bg-white" onClick={() => setMany(items.map((i) => i.id), true)}>All shown ({items.length})</Button>
          {leftovers > 0 && (
            <Button size="sm" variant="outline" className="h-8 bg-white" onClick={() => setMany(items.filter((i) => i.already_paid).map((i) => i.id), true)}>
              Already paid ({leftovers})
            </Button>
          )}
          {items.some((i) => (i.hours_open || 0) >= OLD_HOURS) && (
            <Button size="sm" variant="outline" className="h-8 bg-white" onClick={() => setMany(items.filter((i) => (i.hours_open || 0) >= OLD_HOURS).map((i) => i.id), true)}>
              Open 30+ days ({items.filter((i) => (i.hours_open || 0) >= OLD_HOURS).length})
            </Button>
          )}
          {chosen.length > 0 && (
            <Button size="sm" variant="ghost" className="h-8 gap-1 text-slate-600" onClick={() => setSelected(new Set())}><X className="h-3.5 w-3.5" />Clear</Button>
          )}
        </div>
      )}

      {isLoading ? (
        <p className="flex items-center justify-center gap-2 py-10 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />Loading…</p>
      ) : items.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center gap-2 py-10 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <p className="font-semibold text-slate-800 dark:text-slate-100">Nothing unfinished</p>
          <p className="text-sm text-slate-500">{minHours === "48" ? "No payment has been left without proof for 2 days or more." : "Every payment members started has its proof."}</p>
        </CardContent></Card>
      ) : (
        <ul className="space-y-3">
          {groups.map((g) => {
            const ids = g.items.map((i) => i.id);
            const allOn = ids.every((id) => selected.has(id));
            const total = g.items.reduce((sum, i) => sum + Number(i.amount || 0), 0);
            return (
              <li key={g.member_id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                  {canCancel && (
                    <input type="checkbox" className="h-5 w-5 accent-rose-600" checked={allOn} aria-label={`Select all of ${g.member_code}`}
                      onChange={() => setMany(ids, !allOn)} />
                  )}
                  <div className="min-w-0 flex-1">
                    <button type="button" onClick={() => setCardFor(g.member_id)} className="font-semibold text-sky-700 hover:underline">
                      {g.member_code} · {g.member_name || "Member"}
                    </button>
                    {g.phone && (
                      <a href={`tel:${g.phone}`} className="ml-2 inline-flex items-center gap-1 text-sm text-emerald-700 hover:underline"><Phone className="h-3.5 w-3.5" />{g.phone}</a>
                    )}
                    <p className="text-xs text-slate-500">{g.items.length} unfinished · {inr(total)}</p>
                  </div>
                  {canCancel && g.items.length > 1 && (
                    <Button size="sm" variant="outline" className="h-8 gap-1 border-rose-200 bg-white text-rose-700 hover:bg-rose-50"
                      onClick={() => { setSelected(new Set(ids)); setBulkReason(""); setBulkOpen(true); }}>
                      <Trash2 className="h-3.5 w-3.5" />Cancel all {g.items.length}
                    </Button>
                  )}
                </div>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {g.items.map((item) => (
                    <li key={item.id} className={`flex gap-3 p-4 ${selected.has(item.id) ? "bg-rose-50/60 dark:bg-rose-950/20" : ""}`}>
                      {canCancel && (
                        <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-rose-600" checked={selected.has(item.id)}
                          aria-label={`Select ${item.what}`} onChange={() => toggle(item.id)} />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-base font-bold text-slate-900 dark:text-white">{item.what}</p>
                            {item.challan_no && <p className="font-mono text-xs text-slate-500">{item.challan_no}</p>}
                          </div>
                          <p className="shrink-0 text-lg font-bold tabular-nums text-slate-900 dark:text-white">{inr(item.amount)}</p>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                            <Clock className="h-3.5 w-3.5" />Open {age(item.hours_open)}{item.created_at && ` · started ${formatISTDate(item.created_at, { day: "numeric", month: "short", year: "numeric" })}`}
                          </span>
                          {item.reminders_sent?.includes("48h") && <span className="rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-800">Reminded at 2 days</span>}
                          {item.reminders_sent?.includes("7d") && <span className="rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-800">Reminded at 7 days</span>}
                          {item.reminded_today && <span className="rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-800">Reminded today</span>}
                          {item.already_paid && <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800">Month already paid · safe to cancel</span>}
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {!item.already_paid && (
                            <Button variant="outline" className="h-10 gap-1.5 bg-white" disabled={item.reminded_today || remind.isPending} onClick={() => remind.mutate(item)}>
                              <BellRing className="h-4 w-4" />Remind now
                            </Button>
                          )}
                          {!item.already_paid && (
                            <Button variant="outline" className="h-10 gap-1.5 bg-white" disabled={loadingMember === item.id} onClick={() => openRecord(item)}>
                              {loadingMember === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <HandCoins className="h-4 w-4" />}Record as received
                            </Button>
                          )}
                          {canCancel && (
                            <Button variant="ghost" className="h-10 gap-1.5 text-slate-600 hover:text-rose-600" onClick={() => { setCancelTarget(item); setReason(item.already_paid ? "This month is already paid." : ""); }}>
                              <Trash2 className="h-4 w-4" />Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}

      {canCancel && chosen.length > 0 && (
        <div className="sticky bottom-20 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-white p-3 shadow-lg dark:border-rose-900 dark:bg-slate-900 lg:bottom-4">
          <p className="text-sm">
            <b>{chosen.length}</b> selected · {chosenMembers} member{chosenMembers === 1 ? "" : "s"} · {inr(chosenTotal)}
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" className="h-10" onClick={() => setSelected(new Set())}>Clear</Button>
            <Button className="h-10 gap-1.5 bg-rose-600 hover:bg-rose-700" onClick={() => { setBulkReason(""); setBulkOpen(true); }}>
              <Trash2 className="h-4 w-4" />Cancel selected
            </Button>
          </div>
        </div>
      )}

      <AlertDialog open={bulkOpen} onOpenChange={(open) => { if (!open && !bulk.isPending) setBulkOpen(false); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel {chosen.length} payment{chosen.length === 1 ? "" : "s"}?</AlertDialogTitle>
            <AlertDialogDescription>
              {chosen.length} unfinished payment{chosen.length === 1 ? "" : "s"} ({inr(chosenTotal)}) from {chosenMembers} member{chosenMembers === 1 ? "" : "s"}.
              Each member gets one notification listing theirs, with your reason, and can start a new payment any time.
              Every cancel is saved in the audit log. Payments that got a proof in the meantime are skipped.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="bulk-cancel-reason">Reason (optional, the members see it)</Label>
            <Textarea id="bulk-cancel-reason" value={bulkReason} maxLength={300} onChange={(e) => setBulkReason(e.target.value)}
              placeholder="e.g. Started many times by mistake; no proof for over a month" />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulk.isPending}>Keep them</AlertDialogCancel>
            <AlertDialogAction className="bg-rose-600 hover:bg-rose-700" disabled={bulk.isPending || chosen.length === 0}
              onClick={(e) => { e.preventDefault(); bulk.mutate(); }}>
              {bulk.isPending ? "Cancelling…" : `Yes, cancel ${chosen.length}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(cancelTarget)} onOpenChange={(open) => { if (!open) { setCancelTarget(null); setReason(""); } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this payment?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget && `${cancelTarget.what} (${inr(cancelTarget.amount)}) for ${cancelTarget.member_name || cancelTarget.member_code}. `}
              The member gets a notification with your reason, and the month can be paid again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">Reason (optional, the member sees it)</Label>
            <Textarea id="cancel-reason" value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Started twice by mistake" />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700"
              disabled={cancel.isPending}
              onClick={(e) => { e.preventDefault(); cancel.mutate({ item: cancelTarget, why: reason.trim() }); }}
            >
              {cancel.isPending ? "Cancelling…" : "Yes, cancel"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <MemberQuickCard memberId={cardFor} onOpenChange={(v) => { if (!v) setCardFor(null); }} />

      {recordFor && (
        <NewPaymentWizard
          open={Boolean(recordFor)}
          onOpenChange={(open) => { if (!open) setRecordFor(null); }}
          currentUser={user}
          presetMember={recordFor}
          onRecorded={() => { refresh(); emitNotificationsChanged("updated"); }}
        />
      )}
    </div>
  );
}
