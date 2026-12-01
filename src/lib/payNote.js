/*
 * What the member pays and the note that goes with it, built ONLY from what the server saved
 * (the payment number, its months and amounts) and the locked bank details. Nothing typed on
 * the phone changes the amount, the account or the months.
 */
import { BANK_DETAILS, bankDetailsVerified } from "@/config/bankDetails";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const parse = (m) => {
  const x = /^(\d{4})-(\d{2})$/.exec(String(m || ""));
  return x ? { y: Number(x[1]), m: Number(x[2]) } : null;
};
const idx = (p) => p.y * 12 + (p.m - 1);
const label = (p) => `${MONTHS[p.m - 1]} ${p.y}`;

/** ["2026-09","2026-10","2026-11","2027-01"] -> ["Sep–Nov 2026", "Jan 2027"] (runs of months). */
export function monthRuns(months = []) {
  const list = [...new Set(months)].map(parse).filter(Boolean).sort((a, b) => idx(a) - idx(b));
  const runs = [];
  list.forEach((p) => {
    const last = runs[runs.length - 1];
    if (last && idx(p) === idx(last.to) + 1) last.to = p;
    else runs.push({ from: p, to: p });
  });
  return runs.map(({ from, to }) => {
    if (idx(from) === idx(to)) return label(from);
    if (from.y === to.y) return `${MONTHS[from.m - 1]}–${MONTHS[to.m - 1]} ${to.y}`;
    return `${label(from)}–${label(to)}`;
  });
}

/** Every month, written out: "Sep 2026, Oct 2026, Nov 2026". */
export const monthList = (months = []) =>
  [...new Set(months)].map(parse).filter(Boolean).sort((a, b) => idx(a) - idx(b)).map(label).join(", ");

/**
 * The note for the transfer: payment number, member ID and the months (or the campaign).
 * Kept short enough for UPI apps; the payment number always identifies it exactly.
 */
export function payNote({ number, memberCode, months = [], campaign = "" }) {
  const head = [number, memberCode].filter(Boolean).join(" ");
  if (!months.length) return `${head} ${campaign ? `Donation ${campaign}` : "Donation"}`.slice(0, 60).trim();
  const runs = monthRuns(months).join(", ");
  const full = `${head} ${runs}`;
  if (full.length <= 60) return full;
  const sorted = [...months].sort();
  const first = parse(sorted[0]);
  const last = parse(sorted[sorted.length - 1]);
  return `${head} ${label(first)}–${label(last)} (${months.length} months)`;
}

const amountText = (amount) => Number(amount || 0).toFixed(2);

/**
 * UPI links for the locked account with the exact amount and note. Android: one link that lets
 * the phone pick the UPI app. iPhone: one link per app (iPhones have no shared "upi://" picker).
 * Returns null when the bank details are not verified (the seal does not match).
 */
export function upiLinks({ amount, note }) {
  if (!bankDetailsVerified() || !(Number(amount) > 0)) return null;
  const q = new URLSearchParams({
    pa: BANK_DETAILS.upiId,
    pn: BANK_DETAILS.accountName,
    am: amountText(amount),
    cu: "INR",
    tn: note || "",
  }).toString();
  return {
    any: `upi://pay?${q}`,
    gpay: `gpay://upi/pay?${q}`,
    phonepe: `phonepe://pay?${q}`,
    paytm: `paytmmp://pay?${q}`,
  };
}
