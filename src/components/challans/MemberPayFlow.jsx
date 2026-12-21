import React, { useEffect, useMemo, useRef, useState } from "react";
import { SavingPausedNote, useSavingPaused } from "@/components/branding/MaintenanceBanner";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle, ArrowLeft, Banknote, Camera, CalendarDays, CheckCircle2, ChevronRight, Clock, Globe2, HandCoins, Heart,
  HelpCircle, Landmark, Loader2, Share2, Smartphone, XCircle,
} from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { usePublicSettings } from "@/lib/usePublicSettings";
import { useT, monthName } from "@/lib/appLanguage";
import { monthList } from "@/lib/payNote";
import { createPayment, sendProof } from "@/lib/memberPay";
import { forgetPayment, rememberPayment } from "@/lib/shareTarget";
import { isIOSDevice } from "@/lib/device";
import PayInstructions from "@/components/challans/PayInstructions";
import { emitNotificationsChanged } from "@/lib/notificationState";

/*
 * A member pays, one question per screen:
 *   what for -> which months (or campaign) -> how you pay (UPI / bank / from abroad / cash)
 *   -> the payment is made on the server (its number, months and amount)
 *   -> pay: UPI with amount + note filled in, or bank details to copy
 *   -> add the screenshot (or share it from the payment app) -> sent, being checked.
 * Back from the UPI app, it asks "Did the payment go through?": yes -> the screenshot;
 * still pending -> wait, don't pay again; no -> why (logged in the payment's history, nothing
 * marked paid) -> try again or pay another way. The UPI app tells a web app nothing, so this is
 * the member's word; admins still check the bank.
 * resume = a payment already made (from My payments): starts at "how you pay".
 */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// Same codes as the server (challan_routes.PAY_ATTEMPT_REASONS).
const NOT_PAID_REASONS = [
  ["cancelled", "I cancelled it"],
  ["failed", "The UPI app said it failed"],
  ["balance", "Not enough balance"],
  ["declined", "The app declined or blocked it"],
  ["limit", "Over my daily limit"],
  ["no_app", "The UPI app did not open"],
  ["other", "Something else"],
];
const AWAY_MS = 1500; // shorter than this away from the app = the UPI app never really opened

function Big({ icon: Icon, title, sub, onClick, tone = "bg-emerald-50 text-emerald-700" }) {
  return (
    <button type="button" onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white p-4 text-left transition hover:border-emerald-400 active:scale-[0.99] dark:border-slate-700 dark:bg-slate-900">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${tone}`}><Icon className="h-6 w-6" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-slate-900 dark:text-white">{title}</span>
        {sub && <span className="block text-sm text-slate-500">{sub}</span>}
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
    </button>
  );
}

export default function MemberPayFlow({ open, onOpenChange, myMember, user, resume = null, openPayments = [], onDone, startCampaign = null }) {
  const paused = useSavingPaused(); // maintenance mode: used by the steps below, so first
  const { toast } = useToast();
  const L = useT();
  const { t } = L;
  const settings = usePublicSettings();
  const maxMonths = Number(settings.max_months_per_payment) || 12;
  const ahead = Number(settings.upcoming_months_payable) || 0;
  const maxMb = Number(settings.proof_max_upload_mb) || 5;
  const fileRef = useRef(null);

  const [step, setStep] = useState("what");
  const [history, setHistory] = useState([]);
  const [kind, setKind] = useState("monthly");
  const [months, setMonths] = useState([]);
  const [campaign, setCampaign] = useState(null);
  const [donation, setDonation] = useState("");
  const [method, setMethod] = useState(null);
  const [payment, setPayment] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonNote, setReasonNote] = useState("");
  const [attemptSaved, setAttemptSaved] = useState(true);
  const launch = useRef(null); // { app, at, away } after a UPI app button was tapped

  useEffect(() => {
    if (!open) return;
    setHistory([]); setMonths([]); setCampaign(null); setDonation(""); setMethod(null); setBusy(false);
    setReason(""); setReasonNote(""); launch.current = null;
    if (resume) { setPayment(resume); setKind(resume.type); setStep("how"); }
    else if (startCampaign) { setPayment(null); setKind("donation"); setCampaign(startCampaign); setStep("campaign"); }
    else { setPayment(null); setKind("monthly"); setStep("what"); }
  }, [open, resume, startCampaign]);

  const go = (next) => { setHistory((h) => [...h, step]); setStep(next); };
  /** Go back to an earlier screen (e.g. "pay" after "not paid"), dropping what came after it. */
  const backTo = (name) => {
    const i = history.lastIndexOf(name);
    setHistory(i >= 0 ? history.slice(0, i) : history);
    setStep(name);
  };
  const back = () => {
    if (!history.length) { onOpenChange(false); return; }
    setStep(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  };

  const { data: payable, isFetching: loadingMonths } = useQuery({
    queryKey: ["challans", "payable-months", "member-pay", myMember?.id, ahead],
    enabled: open && Boolean(myMember?.id),
    queryFn: () => charityClient.challans.payableMonths({ include_upcoming: ahead > 0, upcoming_count: ahead }),
    staleTime: 30 * 1000,
  });
  const { data: campaigns = [] } = useQuery({
    queryKey: ["campaigns"], enabled: open && kind === "donation", queryFn: () => charityClient.campaigns.list(),
  });
  const active = campaigns.filter((c) => String(c.status).toLowerCase() === "active");

  const allMonths = payable?.all_months || [];
  const thisMonth = payable?.current_month || "";
  const unpaid = allMonths.filter((m) => m <= thisMonth);
  const fees = payable?.month_fees || {};
  const fee = (m) => Number(fees[m] ?? myMember?.monthly_amount ?? 0);
  const estimate = kind === "monthly" ? months.reduce((s, m) => s + fee(m), 0) : Number(donation || 0);
  const monthly = payable?.monthly_member !== false;
  const memberCode = myMember?.member_code || myMember?.member_id || "";

  const toggle = (m) => setMonths((prev) => {
    if (prev.includes(m)) return prev.filter((x) => x !== m);
    if (prev.length >= maxMonths) {
      toast({ title: t("At most {n} months in one payment", { n: maxMonths }), variant: "destructive" });
      return prev;
    }
    return [...prev, m].sort();
  });

  const make = async () => {
    setBusy(true);
    try {
      const made = await createPayment({ kind, months, campaign, donation, method, memberCode, userId: user?.id });
      setPayment(made);
      go("pay");
      emitNotificationsChanged("updated");
    } catch (e) {
      toast({ title: t("Could not make the payment"), description: e?.message || t("Please try again."), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  // Remember exactly this payment on this phone, so a screenshot shared from the payment app
  // is offered for it (and only after the member confirms).
  useEffect(() => {
    if (step === "pay" && payment) rememberPayment({ ...payment, userId: user?.id, method });
  }, [step, payment, user?.id, method]);

  // Back from the UPI app (the page was hidden, then shown again): ask how it went.
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    if (!open) return undefined;
    const onVisible = () => {
      const l = launch.current;
      if (!l) return;
      if (document.visibilityState === "hidden") { l.away = Date.now(); return; }
      if (l.away && Date.now() - l.away >= AWAY_MS && stepRef.current === "pay") {
        launch.current = { ...l, away: null };
        setReason(""); setReasonNote("");
        go("check");
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, step, history]);

  const openedApp = (app) => { launch.current = { app, at: Date.now(), away: null }; };

  const saveAttempt = async (outcome) => {
    if (!payment) return;
    setBusy(true);
    let saved = true;
    try {
      await charityClient.challans.payAttempt({
        challanIds: payment.ids, outcome, reason: outcome === "not_paid" ? reason : undefined,
        note: outcome === "not_paid" ? reasonNote.trim() : undefined, app: launch.current?.app,
      });
    } catch {
      saved = false; // the member still gets the right message; only the note in the history is missing
    } finally {
      setBusy(false);
    }
    setAttemptSaved(saved);
    go(outcome === "pending" ? "pending" : "notpaid");
  };
  const reasonText = (code) => t(NOT_PAID_REASONS.find(([c]) => c === code)?.[1] || "");

  const pickFile = async (file) => {
    if (!file || !payment) return;
    if (file.size > maxMb * 1024 * 1024) {
      toast({ title: t("The file must be {n} MB or smaller.", { n: maxMb }), variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      await sendProof(payment, file);
      forgetPayment();
      emitNotificationsChanged("updated");
      go("done");
      onDone?.();
    } catch (e) {
      toast({ title: t("Could not send the screenshot"), description: e?.message || t("Please try again."), variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const whatText = payment
    ? (payment.months?.length ? monthList(payment.months) : `${t("Donation")}${payment.campaign ? ` · ${payment.campaign}` : ""}`)
    : "";

  const screens = {
    what: (
      <div className="space-y-3">
        <p className="text-lg font-semibold">{t("What are you paying for?")}</p>
        {openPayments.length > 0 && (
          <div className="space-y-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950/30">
            <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">{t("You already started these. Finish one:")}</p>
            {openPayments.map((p) => (
              <button key={p.ids.join("-")} type="button" onClick={() => { setPayment(p); setKind(p.type); go("how"); }}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white p-3 text-left dark:border-amber-900 dark:bg-slate-900">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{p.months?.length ? monthList(p.months) : `${t("Donation")} · ${p.campaign}`}</span>
                  <span className="block font-mono text-xs text-slate-500">{p.number}</span>
                </span>
                <span className="shrink-0 font-bold">{inr(p.amount)}</span>
              </button>
            ))}
          </div>
        )}
        {monthly && (
          <Big icon={CalendarDays} title={t("Monthly fee")} sub={myMember?.monthly_amount ? t("{amount} a month", { amount: inr(myMember.monthly_amount) }) : undefined}
            onClick={() => { setKind("monthly"); go("months"); }} />
        )}
        <Big icon={Heart} tone="bg-rose-50 text-rose-700" title={t("Donation to a campaign")} onClick={() => { setKind("donation"); go("campaign"); }} />
      </div>
    ),

    months: (
      <div className="space-y-3">
        <p className="text-lg font-semibold">{t("Which months?")}</p>
        {loadingMonths ? <Loader2 className="h-6 w-6 animate-spin text-slate-400" /> : allMonths.length === 0 ? (
          <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t("Nothing to pay right now. 🎉")}</p>
        ) : (
          <>
            {unpaid.length > 1 && (
              <Button variant="outline" className="h-11 w-full text-base" onClick={() => setMonths(unpaid.slice(0, maxMonths))}>
                {t("All I owe ({n})", { n: Math.min(unpaid.length, maxMonths) })}
              </Button>
            )}
            <div className="grid grid-cols-3 gap-2">
              {allMonths.map((m) => {
                const on = months.includes(m);
                return (
                  <button key={m} type="button" onClick={() => toggle(m)}
                    className={`rounded-xl border-2 px-2 py-2.5 text-sm font-semibold ${on ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
                    {monthName(m, L.locale)}
                    <span className={`block text-xs font-normal ${on ? "text-emerald-100" : m > thisMonth ? "text-sky-600" : "text-slate-500"}`}>
                      {m > thisMonth ? t("ahead") : inr(fee(m))}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
        {/* Stays at the bottom of the window: the month list can be long (months ahead). */}
        <div className="sticky -bottom-4 z-10 -mx-4 space-y-2 border-t border-slate-200 bg-white px-4 pb-4 pt-3 shadow-[0_-8px_16px_-8px_rgba(15,23,42,0.15)] sm:-bottom-6 sm:-mx-6 sm:px-6 sm:pb-6 dark:border-slate-700 dark:bg-slate-900">
          {months.length > 0 && (
            <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
              <p className="font-semibold">{monthList(months)}</p>
              <p className="text-base font-bold">{inr(estimate)}</p>
              {months.length > 1 && <p className="text-xs text-slate-500">{t("One payment, one screenshot for all these months.")}</p>}
            </div>
          )}
          <Button className="h-12 w-full bg-emerald-600 text-base hover:bg-emerald-700" disabled={!months.length} onClick={() => go("how")}>{t("Next")}</Button>
        </div>
      </div>
    ),

    campaign: (
      <div className="space-y-3">
        <p className="text-lg font-semibold">{t("Which campaign?")}</p>
        {active.length === 0 ? <p className="text-sm text-slate-500">{t("No campaign is running.")}</p> : active.map((c) => (
          <button key={c.id} type="button" onClick={() => setCampaign(c)}
            className={`w-full rounded-xl border-2 p-3 text-left font-medium ${campaign?.id === c.id ? "border-emerald-600 bg-emerald-50" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
            {c.title}
          </button>
        ))}
        {campaign && (
          <div className="space-y-1">
            <Label htmlFor="pay-don" className="text-base">{t("How much? (₹)")}</Label>
            <Input id="pay-don" type="number" inputMode="decimal" min={campaign.min_amount || 1} value={donation}
              onChange={(e) => setDonation(e.target.value)} className="h-12 text-lg" />
            {Number(campaign.min_amount) > 0 && <p className="text-xs text-slate-500">{t("At least {amount}", { amount: inr(campaign.min_amount) })}</p>}
          </div>
        )}
        <Button className="h-12 w-full bg-emerald-600 text-base hover:bg-emerald-700"
          disabled={!campaign || Number(donation) <= 0 || Number(donation) < Number(campaign?.min_amount || 0)} onClick={() => go("how")}>{t("Next")}</Button>
      </div>
    ),

    how: (
      <div className="space-y-3">
        <p className="text-lg font-semibold">{t("How will you pay?")}</p>
        {payment && <p className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800"><b>{whatText}</b> · {inr(payment.amount)}</p>}
        <Big icon={Smartphone} title={t("UPI app")} sub="GPay, PhonePe, Paytm, BHIM"
          onClick={() => { setMethod("upi"); go(payment ? "pay" : "confirm"); }} />
        <Big icon={Landmark} tone="bg-sky-50 text-sky-700" title={t("Bank transfer")} sub="NEFT, IMPS, RTGS"
          onClick={() => { setMethod("bank_transfer"); go(payment ? "pay" : "confirm"); }} />
        <Big icon={Globe2} tone="bg-violet-50 text-violet-700" title={t("From abroad")} sub={t("NRI transfer, exchange house (Al Ansari, Lulu…)")}
          onClick={() => { setMethod("abroad"); go(payment ? "pay" : "confirm"); }} />
        <Big icon={HandCoins} tone="bg-slate-100 text-slate-700" title={t("Cash to an admin")} sub={t("Hand it over in person")}
          onClick={() => { setMethod("cash"); go("cash"); }} />
      </div>
    ),

    cash: (
      <div className="space-y-4">
        <p className="text-lg font-semibold">{t("Give the cash to an admin")}</p>
        <p className="rounded-xl bg-amber-50 p-3 text-base text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          {t("Hand the money to an admin or the treasurer. They enter it in the app for you, and you get the receipt here. You don't need to do anything else.")}
        </p>
        <Button variant="outline" className="h-12 w-full text-base" onClick={() => onOpenChange(false)}>{t("OK")}</Button>
      </div>
    ),

    confirm: (
      <div className="space-y-4">
        <p className="text-lg font-semibold">{t("Is this right?")}</p>
        <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30">
          <p className="text-base font-semibold">{kind === "monthly" ? monthList(months) : `${t("Donation")} · ${campaign?.title}`}</p>
          {kind === "monthly" && months.length > 1 && <p className="text-sm">{t("{n} months", { n: months.length })}</p>}
          <p className="mt-1 text-2xl font-bold">{inr(estimate)}</p>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t("You get a payment number. Then pay exactly this amount and add the screenshot.")}</p>
        <Button className="h-12 w-full bg-emerald-600 text-base hover:bg-emerald-700" disabled={busy || paused} onClick={make}>
          {busy && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}{t("Yes, continue")}
        </Button>
      </div>
    ),

    pay: payment && (
      <div className="space-y-4">
        <p className="text-lg font-semibold">{method === "upi" ? t("Pay with UPI") : method === "abroad" ? t("Pay from abroad") : t("Pay by bank transfer")}</p>
        <PayInstructions payment={payment} method={method} onOpenApp={openedApp} />
        <Button className="h-14 w-full gap-2 bg-emerald-600 text-lg hover:bg-emerald-700" disabled={busy || paused} onClick={() => fileRef.current?.click()}>
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}{t("I've paid: add the screenshot")}
        </Button>
        {!isIOSDevice() && (
          <p className="flex items-start gap-2 text-xs text-slate-500">
            <Share2 className="mt-0.5 h-4 w-4 shrink-0" />
            {t("Or, in your payment app, tap Share on the receipt and choose this app. It will ask you to confirm it is for {number}.", { number: payment.number })}
          </p>
        )}
        {method === "upi" && (
          <button type="button" onClick={() => { setReason(""); setReasonNote(""); go("why"); }}
            className="flex items-center gap-1.5 text-sm font-medium text-rose-700 underline-offset-2 hover:underline dark:text-rose-300">
            <HelpCircle className="h-4 w-4" />{t("The payment did not go through")}
          </button>
        )}
        <p className="text-xs text-slate-500">{t("Not paying now? It stays in My payments as {number}; open it there to pay later.", { number: payment.number })}</p>
      </div>
    ),

    check: payment && (
      <div className="space-y-3">
        <p className="text-lg font-semibold">{t("Did the payment go through?")}</p>
        <p className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800"><b>{whatText}</b> · {inr(payment.amount)} · <span className="font-mono">{payment.number}</span></p>
        <Big icon={CheckCircle2} title={t("Yes, it's paid")} sub={t("Add the screenshot of the success screen")}
          onClick={() => fileRef.current?.click()} />
        <Big icon={Clock} tone="bg-amber-50 text-amber-700" title={t("It says pending or processing")}
          onClick={() => saveAttempt("pending")} />
        <Big icon={XCircle} tone="bg-rose-50 text-rose-700" title={t("No, it did not go through")}
          onClick={() => go("why")} />
        <button type="button" onClick={() => backTo("pay")} className="w-full py-1 text-center text-sm text-slate-500 hover:underline">
          {t("I haven't paid yet")}
        </button>
        {busy && <Loader2 className="mx-auto h-6 w-6 animate-spin text-slate-400" />}
      </div>
    ),

    why: payment && (
      <div className="space-y-3">
        <p className="text-lg font-semibold">{t("What happened?")}</p>
        <div role="radiogroup" aria-label={t("What happened?")} className="space-y-2">
          {NOT_PAID_REASONS.map(([code, text]) => (
            <button key={code} type="button" role="radio" aria-checked={reason === code} onClick={() => setReason(code)}
              className={`w-full rounded-xl border-2 p-3 text-left text-base font-medium ${reason === code ? "border-rose-500 bg-rose-50 dark:bg-rose-950/30" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
              {t(text)}
            </button>
          ))}
        </div>
        {reason && (
          <div className="space-y-1">
            <Label htmlFor="pay-why-note">{reason === "other" ? t("What happened? (needed)") : t("Anything to add? (optional)")}</Label>
            <Textarea id="pay-why-note" rows={2} maxLength={200} value={reasonNote} onChange={(e) => setReasonNote(e.target.value)}
              placeholder={t("For example, the message the UPI app showed")} />
          </div>
        )}
        <Button className="h-12 w-full text-base" variant="destructive"
          disabled={busy || !reason || (reason === "other" && !reasonNote.trim())} onClick={() => saveAttempt("not_paid")}>
          {busy && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}{t("Save: not paid")}
        </Button>
      </div>
    ),

    notpaid: payment && (
      <div className="space-y-4">
        <div className="text-center">
          <XCircle className="mx-auto h-14 w-14 text-rose-600" />
          <p className="mt-2 text-lg font-semibold">{t("No payment was made")}</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t("Reason: {reason}", { reason: [reasonText(reason), reasonNote.trim()].filter(Boolean).join(" · ") })}</p>
        </div>
        <p className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
          {t("Nothing is saved as paid. {number} ({amount}) is still waiting in My payments.", { number: payment.number, amount: inr(payment.amount) })}
          {!attemptSaved && <span className="mt-1 block text-xs text-slate-500">{t("(This could not be noted in the payment's history, but nothing else is affected.)")}</span>}
        </p>
        <p className="flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {t("If money did leave your account anyway, do not pay again. Add the screenshot from your UPI app's history, or tell an admin.")}
        </p>
        <Button className="h-12 w-full bg-emerald-600 text-base hover:bg-emerald-700" onClick={() => backTo("pay")}>{t("Try again")}</Button>
        <Button variant="outline" className="h-12 w-full text-base" onClick={() => go("how")}>{t("Pay another way")}</Button>
        <Button variant="ghost" className="w-full" onClick={() => onOpenChange(false)}>{t("Close")}</Button>
      </div>
    ),

    pending: payment && (
      <div className="space-y-4">
        <div className="text-center">
          <Clock className="mx-auto h-14 w-14 text-amber-600" />
          <p className="mt-2 text-lg font-semibold">{t("Wait: do not pay again")}</p>
        </div>
        <p className="rounded-xl bg-amber-50 p-3 text-base text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          {t("A pending UPI payment usually finishes on its own. Look at your UPI app's history in a few minutes.")}
        </p>
        <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-200">
          <li>✓ {t("Shows Success: add the screenshot here (or later in My payments → {number}).", { number: payment.number })}</li>
          <li>✗ {t("Shows Failed: open {number} in My payments and pay again.", { number: payment.number })}</li>
        </ul>
        <Button className="h-12 w-full bg-emerald-600 text-base hover:bg-emerald-700" disabled={busy || paused} onClick={() => fileRef.current?.click()}>
          {busy ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Camera className="mr-2 h-5 w-5" />}{t("It shows Success: add the screenshot")}
        </Button>
        <Button variant="outline" className="h-12 w-full text-base" onClick={() => onOpenChange(false)}>{t("Close")}</Button>
      </div>
    ),

    done: (
      <div className="space-y-4 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <p className="text-lg font-semibold">{t("Sent!")}</p>
        <p className="text-slate-600 dark:text-slate-300">{t("An admin will check it. You'll get a notification and the receipt when it is approved.")}</p>
        <div className="mx-auto flex max-w-xs items-center justify-between text-xs font-semibold">
          <span className="text-emerald-700">✓ {t("Sent")}</span><span className="text-amber-700">● {t("Being checked")}</span><span className="text-slate-400">○ {t("Approved")}</span>
        </div>
        <Button className="h-12 w-full bg-emerald-600 text-base hover:bg-emerald-700" onClick={() => onOpenChange(false)}>{t("Done")}</Button>
      </div>
    ),
  };

  const title = useMemo(() => (step === "done" ? t("Payment sent") : step === "notpaid" ? t("Not paid") : t("Pay")), [step, t]);

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <DialogContent className="max-h-[92vh] max-w-md overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {history.length > 0 && !["done", "pay", "notpaid", "pending"].includes(step) && (
              <button type="button" onClick={back} aria-label={t("Back")} className="-ml-1 rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-800"><ArrowLeft className="h-5 w-5" /></button>
            )}
            {step === "pay" ? <Banknote className="h-5 w-5 text-emerald-600" /> : null}{title}
          </DialogTitle>
          <DialogDescription className="sr-only">{t("Pay step by step")}</DialogDescription>
        </DialogHeader>
        <SavingPausedNote />
        <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden"
          onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }} />
        {screens[step]}
      </DialogContent>
    </Dialog>
  );
}
