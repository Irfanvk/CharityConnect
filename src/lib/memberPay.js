import { charityClient } from "@/api/charityClient";

/*
 * One member payment as the pay screens use it:
 *   { ids: [challan ids], number, months: ["2026-09", …], amount, type: "monthly"|"donation",
 *     campaign, memberCode, userId }
 * Built from what the server saved, never from what the phone assumed.
 */

/** From a card in My payments: a single payment, or several months with one number. */
export function paymentFromEntry(entry, { memberCode, userId } = {}) {
  if (!entry) return null;
  const rows = entry.is_number_group ? entry.rows || [] : [entry];
  const monthly = entry.type === "monthly";
  return {
    ids: rows.map((r) => Number(r.id)).filter(Boolean),
    number: entry.challan_no || entry.challan_number || `CH-${rows[0]?.id}`,
    months: monthly ? rows.map((r) => r.month).filter(Boolean).sort() : [],
    amount: rows.reduce((s, r) => s + Number(r.amount || 0), 0),
    type: monthly ? "monthly" : "donation",
    campaign: entry.campaign_name || entry.campaign_title || "",
    memberCode: memberCode || entry.member_code || "",
    userId,
  };
}

/** Make the payment on the server for exactly these months (or this donation). */
export async function createPayment({ kind, months = [], campaign, donation, method, memberCode, userId }) {
  const payment_method = method === "abroad" ? "other" : method;
  if (kind === "monthly" && months.length > 1) {
    const out = await charityClient.challans.createMonths({ months, payment_method, sameNumber: true });
    const items = Array.isArray(out?.items) && out.items.length
      ? out.items
      : (out?.challan_ids || []).map((id, i) => ({ id, month: months[i], amount: null, challan_no: out?.challan_numbers?.[i] }));
    if (items.some((i) => i.amount == null)) throw new Error("The payment was made but its amounts could not be read. Open My payments.");
    return {
      ids: items.map((i) => Number(i.id)),
      number: items[0]?.challan_no,
      months: items.map((i) => i.month).sort(),
      amount: Number(out?.total_amount ?? items.reduce((s, i) => s + Number(i.amount || 0), 0)),
      type: "monthly", campaign: "", memberCode, userId,
    };
  }
  const created = kind === "monthly"
    ? await charityClient.challans.create({ type: "monthly", month: months[0], amount: 0, payment_method })
    : await charityClient.challans.create({ type: "donation", campaign_id: campaign.id, amount: Number(donation), payment_method });
  return {
    ids: [Number(created.id)],
    number: created.challan_no || created.challan_number,
    months: kind === "monthly" ? [created.month] : [],
    amount: Number(created.amount || 0),
    type: kind === "monthly" ? "monthly" : "donation",
    campaign: kind === "monthly" ? "" : (campaign?.title || ""),
    memberCode, userId,
  };
}

/** Attach the screenshot to that payment: one proof for all of its months. */
export async function sendProof(payment, file) {
  if (!payment?.ids?.length || !file) throw new Error("Nothing to send.");
  if (payment.ids.length > 1) {
    const up = await charityClient.files.upload(file);
    const proofId = up?.file_url || up?.proof_file_id || up?.filename;
    if (!proofId) throw new Error("The screenshot could not be uploaded. Please try again.");
    return charityClient.challans.payTogether({ challan_ids: payment.ids, proof_file_id: proofId });
  }
  return charityClient.challans.uploadProof(payment.ids[0], file);
}
