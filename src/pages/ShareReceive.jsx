import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, ImageIcon, Loader2, Wallet } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/lib/AuthContext";
import { useT } from "@/lib/appLanguage";
import { isNotPaidYet } from "@/lib/challanStatus";
import { monthList } from "@/lib/payNote";
import { paymentFromEntry, sendProof } from "@/lib/memberPay";
import { clearSharedFile, forgetPayment, readSharedFile, rememberedPayment } from "@/lib/shareTarget";
import { emitNotificationsChanged } from "@/lib/notificationState";

/*
 * A screenshot shared from a payment app lands here. It is attached ONLY after the member
 * confirms the payment: first the one they were paying on this phone (if it is still open),
 * otherwise they pick one of their open payments. Nothing goes anywhere on its own.
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const sameIds = (a = [], b = []) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

export default function ShareReceive() {
  const [params] = useSearchParams();
  const sharedId = params.get("shared");
  const failed = params.get("error");
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { t } = useT();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loadingFile, setLoadingFile] = useState(Boolean(sharedId));
  const [chosen, setChosen] = useState(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    let url;
    readSharedFile(sharedId).then((f) => {
      setFile(f);
      if (f && f.type.startsWith("image/")) { url = URL.createObjectURL(f); setPreview(url); }
    }).catch(() => setFile(null)).finally(() => setLoadingFile(false));
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [sharedId]);

  const { data: me } = useQuery({ queryKey: ["members", "me"], queryFn: () => charityClient.members.me(), retry: false });
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["challans", "share-targets", me?.id],
    enabled: Boolean(me?.id),
    queryFn: async () => (await charityClient.challans.listPaginated({ member_id: me.id, skip: 0, limit: 200 })).items,
  });

  // The member's payments still waiting for a screenshot; several months with one number = one.
  const open = useMemo(() => {
    const waiting = rows.filter((c) => !c.bulk_group_id && (c.status === "generated" || isNotPaidYet(c)));
    const byNumber = {};
    const singles = [];
    waiting.forEach((c) => {
      if (c.type === "monthly" && c.challan_no) (byNumber[c.challan_no] = byNumber[c.challan_no] || []).push(c);
      else singles.push(c);
    });
    const entries = [...singles];
    Object.entries(byNumber).forEach(([no, list]) => {
      if (list.length === 1) entries.push(list[0]);
      else entries.push({ ...list[0], is_number_group: true, rows: list, challan_no: no });
    });
    const code = me?.member_code || me?.member_id || "";
    const made = (e) => (e.is_number_group ? e.rows : [e]).map((r) => r.created_at).filter(Boolean).sort()[0] || "";
    return entries
      .map((e) => {
        const p = paymentFromEntry(e, { memberCode: code, userId: user?.id });
        return p && { ...p, madeAt: made(e) };
      })
      .filter((p) => p && p.amount > 0)
      // Oldest first, as on My payments: by month (donations have none), then by when it was made.
      .sort((a, b) => String(a.months[0] || "9999").localeCompare(String(b.months[0] || "9999"))
        || String(a.madeAt).localeCompare(String(b.madeAt)));
  }, [rows, me, user?.id]);

  // The payment they were paying on this phone, if it is still open.
  // Matched by ids, so a refresh of the list (e.g. coming back from the payment app) keeps the choice.
  const remembered = rememberedPayment(user?.id);
  const suggested = remembered ? open.find((p) => sameIds(p.ids, remembered.ids)) : null;
  const target = (chosen && open.find((p) => sameIds(p.ids, chosen.ids))) || suggested || (open.length === 1 ? open[0] : null);
  const oldestKey = open.length > 1 ? open[0].ids.join("-") : null;
  const madeOn = (p) => {
    const d = p.madeAt ? new Date(p.madeAt) : null;
    return d && !Number.isNaN(d.getTime())
      ? t("Made on {date}", { date: d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) })
      : "";
  };
  const oldestTag = (p) => (p.ids.join("-") === oldestKey
    ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">{t("Oldest")}</span>
    : null);

  const send = async () => {
    if (!target || !file) return;
    setSending(true);
    try {
      await sendProof(target, file);
      await clearSharedFile(sharedId);
      forgetPayment();
      emitNotificationsChanged("updated");
      setDone(target);
    } catch (e) {
      toast({ title: t("Could not send the screenshot"), description: e?.message || t("Please try again."), variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  const describe = (p) => (p.months?.length ? monthList(p.months) : `${t("Donation")}${p.campaign ? ` · ${p.campaign}` : ""}`);

  if (done) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-8 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <p className="text-lg font-semibold">{t("Sent!")}</p>
        <p className="text-slate-600">{t("The screenshot was added to {number} ({what}). An admin will check it.", { number: done.number, what: describe(done) })}</p>
        <Button className="h-12 w-full bg-emerald-600 text-base hover:bg-emerald-700" onClick={() => navigate("/Challans")}>{t("See my payments")}</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("Add the payment screenshot")}</h1>

      {loadingFile ? (
        <p className="flex items-center gap-2 text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />{t("Loading…")}</p>
      ) : !file ? (
        <div className="space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-5 w-5" />{failed ? t("The screenshot did not arrive.") : t("No screenshot found.")}</p>
          <p className="text-sm">{t("Open My payments and tap “I've paid: add screenshot” on the payment.")}</p>
          <Button asChild className="bg-emerald-600 hover:bg-emerald-700"><Link to="/Challans">{t("My payments")}</Link></Button>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            {preview
              ? <img src={preview} alt={t("Shared screenshot")} className="max-h-72 w-full object-contain" />
              : <p className="flex items-center gap-2 p-4 text-sm"><ImageIcon className="h-5 w-5" />{file.name}</p>}
          </div>

          {isLoading ? (
            <p className="flex items-center gap-2 text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />{t("Finding your payment…")}</p>
          ) : open.length === 0 ? (
            <div className="space-y-3 rounded-2xl border border-slate-200 p-4">
              <p className="font-semibold">{t("No payment is waiting for a screenshot.")}</p>
              <p className="text-sm text-slate-600">{t("Start the payment first (choose the months), then add this screenshot.")}</p>
              <Button asChild className="bg-emerald-600 hover:bg-emerald-700"><Link to="/Challans?pay=1">{t("Start a payment")}</Link></Button>
            </div>
          ) : (
            <div className="space-y-3">
              {target && (
                <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
                  <p className="text-sm text-emerald-800">{suggested && target === suggested ? t("The payment you were paying:") : t("Add it to this payment?")}</p>
                  <p className="font-mono text-xs text-slate-600">{target.number}{madeOn(target) && ` · ${madeOn(target)}`}</p>
                  <p className="text-base font-semibold">{describe(target)}{oldestTag(target)}</p>
                  <p className="text-xl font-bold">{inr(target.amount)}</p>
                  <p className="mt-1 text-xs text-slate-600">{t("Check the screenshot shows this amount.")}</p>
                  <Button className="mt-3 h-12 w-full gap-2 bg-emerald-600 text-base hover:bg-emerald-700" disabled={sending} onClick={send}>
                    {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}{t("Yes, add it here")}
                  </Button>
                </div>
              )}
              {open.length > 1 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-700">{target ? t("Or choose another payment:") : t("Which payment is this screenshot for?")}</p>
                  {open.filter((p) => !target || !sameIds(p.ids, target.ids)).map((p) => (
                    <button key={p.ids.join("-")} type="button" onClick={() => { setChosen(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border-2 border-slate-200 bg-white p-3 text-left dark:border-slate-700 dark:bg-slate-900">
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{describe(p)}{oldestTag(p)}</span>
                        <span className="block font-mono text-xs text-slate-500">{p.number}</span>
                        {madeOn(p) && <span className="block text-xs text-slate-500">{madeOn(p)}</span>}
                      </span>
                      <span className="flex shrink-0 items-center gap-1 font-bold"><Wallet className="h-4 w-4" />{inr(p.amount)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <Button variant="ghost" className="w-full text-slate-500" onClick={async () => { await clearSharedFile(sharedId); navigate("/Challans"); }}>
            {t("Cancel, don't add it")}
          </Button>
        </>
      )}
    </div>
  );
}
