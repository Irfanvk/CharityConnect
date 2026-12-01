import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BellRing, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

/*
 * One tap: remind every member who owes N+ months. App notification for each (free, at most
 * once a day each). Those without app notifications get a WhatsApp button that opens the
 * admin's own WhatsApp with the message typed (free; nothing is sent automatically).
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const CHOICES = [1, 2, 3, 6];

export default function RemindDuesDialog({ open, onOpenChange }) {
  const { toast } = useToast();
  const [months, setMonths] = useState(2);
  const [result, setResult] = useState(null);
  const [sending, setSending] = useState(false);
  useEffect(() => { if (open) setResult(null); }, [open, months]);

  const { data: preview, isFetching } = useQuery({
    queryKey: ["admin", "remind-dues", months],
    enabled: open,
    queryFn: () => charityClient.admin.remindDuesPreview(months),
    staleTime: 30 * 1000,
  });
  const shown = result || preview;
  const list = shown?.members || [];
  const withLogin = list.filter((m) => m.status !== "no_login");
  const noApp = list.filter((m) => !m.has_app_notifications && m.whatsapp_link);

  const send = async () => {
    setSending(true);
    try {
      const out = await charityClient.admin.remindDues(months);
      setResult(out);
      toast({ title: `Reminder sent to ${out.sent} member${out.sent === 1 ? "" : "s"}`, description: out.already_today ? `${out.already_today} already got one today.` : undefined });
    } catch (e) {
      toast({ title: "Could not send", description: e?.message || "Please try again.", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><BellRing className="h-5 w-5 text-amber-600" />Remind everyone who owes</DialogTitle>
          <DialogDescription>Each member gets a short reminder with the amount, the months and a Pay now link. At most one a day each.</DialogDescription>
        </DialogHeader>
        <div>
          <p className="mb-1.5 text-sm font-semibold">Who owes at least…</p>
          <div className="grid grid-cols-4 gap-2">
            {CHOICES.map((n) => (
              <button key={n} type="button" onClick={() => setMonths(n)}
                className={`rounded-xl border-2 py-2.5 text-sm font-bold ${months === n ? "border-amber-500 bg-amber-50 text-amber-900" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
                {n} month{n === 1 ? "" : "s"}
              </button>
            ))}
          </div>
        </div>

        {isFetching && !shown ? (
          <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Counting…</p>
        ) : list.length === 0 ? (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><CheckCircle2 className="h-4 w-4" />Nobody owes {months} month{months === 1 ? "" : "s"} or more.</p>
        ) : (
          <>
            <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
              <p><b>{list.length}</b> member{list.length === 1 ? "" : "s"} owe {inr(list.reduce((s, m) => s + m.amount_due, 0))} in all.</p>
              <p className="text-slate-600 dark:text-slate-300">{withLogin.length} can get it in the app{noApp.length ? `; ${noApp.length} don't have app notifications on (WhatsApp buttons below)` : ""}.</p>
            </div>
            {result ? (
              <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><CheckCircle2 className="h-4 w-4" />Sent to {result.sent}{result.already_today ? ` · ${result.already_today} already reminded today` : ""}.</p>
            ) : (
              <Button onClick={send} disabled={sending || withLogin.length === 0} className="h-12 w-full gap-2 bg-amber-600 text-base hover:bg-amber-700">
                {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <BellRing className="h-5 w-5" />}Send to {withLogin.length} in the app
              </Button>
            )}
            {noApp.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-sm font-semibold">On WhatsApp (from your own WhatsApp, one by one)</p>
                <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
                  {noApp.map((m) => (
                    <li key={m.member_id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{m.name}</span>
                        <span className="block text-xs text-slate-500">{m.member_code} · {inr(m.amount_due)} · {m.months_due} month{m.months_due === 1 ? "" : "s"}</span>
                      </span>
                      <Button asChild size="sm" variant="outline" className="shrink-0 gap-1 bg-white text-emerald-700">
                        <a href={m.whatsapp_link} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />WhatsApp</a>
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
