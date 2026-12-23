import React from "react";
import { doneByText } from "@/components/common/DoneBy";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { formatMonth } from "@/lib/challanStatus";
import { useT } from "@/lib/appLanguage";

/*
 * A member's monthly fee over time: admins in the member form, the member on their Profile
 * (forMember: who changed it shows as "the committee"). A fee changed in the form starts NEXT
 * month; an admin can also set a fee from a chosen month ("Change fee from a month"). Entries
 * such a change overrode stay listed, crossed out ("replaced"). Paid months keep what was paid.
 */
const SOURCE = {
  start: "Starting fee",
  admin: "Changed by an admin",
  request: "Member's request approved",
  confirmed: "Confirmed when joining",
  admin_from_month: "Set by an admin from this month",
};
const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
// Entries that are a real change (not the starting fee or the fee confirmed when joining).
const CHANGE_SOURCES = ["admin", "request", "admin_from_month"];
/** True once the member's fee was ever changed (by an admin, a request, or from a month). */
export const feeWasChanged = (history = []) => history.some((h) => h.replaced || CHANGE_SOURCES.includes(h.source));

/*
 * onlyIfChanged (member Profile): shown only to members whose fee was changed, so members on
 * their starting fee are not prompted to ask for a lower one. Staff always see it.
 */
export default function FeeHistory({ memberId, currentFee, newFee, forMember = false, onlyIfChanged = false }) {
  const { t } = useT();
  const { data, isError } = useQuery({
    queryKey: ["members", memberId, "fees"],
    queryFn: () => charityClient.members.feeHistory(memberId),
    enabled: Boolean(memberId),
    staleTime: 30 * 1000,
  });
  const changing = !forMember && Number.isFinite(Number(newFee)) && Number(newFee) > 0 && Math.abs(Number(newFee) - Number(currentFee || 0)) > 0.005;
  const all = data?.history || [];
  const history = all.filter((h) => !h.replaced);
  const waiting = data?.upcoming || null;
  // the entry in force now: the last one that is not the waiting change
  const nowIndex = history.length - 1 - (waiting && history[history.length - 1]?.effective_from === waiting.effective_from ? 1 : 0);
  if (onlyIfChanged && !feeWasChanged(all)) return null;
  const tag = (h) => {
    if (h.replaced) return ` (${t("replaced")})`;
    if (h === history[nowIndex]) return ` (${t("now")})`;
    if (waiting && h.effective_from === waiting.effective_from && h === history[history.length - 1]) return ` (${t("starts next month")})`;
    return "";
  };

  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800/60">
      {changing && (
        <p className="rounded-md border border-amber-200 bg-amber-50 p-2 text-amber-900">
          The new fee ₹{Number(newFee).toLocaleString("en-IN")} starts next month. This month and earlier months stay at the fee of that time; paid months keep what was paid. To start it from another month, use “Change fee from a month”.
        </p>
      )}
      <p className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200"><History className="h-4 w-4" />{t("Fee history")}</p>
      {isError ? (
        <p className="text-slate-500">{t("Could not load the fee history.")}</p>
      ) : all.length === 0 ? (
        <p className="text-slate-500">{t("Loading…")}</p>
      ) : (
        <ol className="space-y-2">
          {[...all].reverse().map((h, i) => (
            <li key={`${h.effective_from}-${h.created_at}-${i}`} className={`flex flex-wrap justify-between gap-x-2 ${h.replaced ? "opacity-60" : ""}`}>
              <span className={h.replaced ? "line-through" : ""}>{t("From {month}", { month: formatMonth(h.effective_from) })}{tag(h)}</span>
              <span className={`font-semibold tabular-nums ${h.replaced ? "line-through" : ""}`}>
                {h.old_amount != null && Math.abs(h.old_amount - h.amount) > 0.005 && <span className="font-normal text-slate-500">{inr(h.old_amount)} → </span>}
                {inr(h.amount)}
              </span>
              <span className="w-full text-xs text-slate-500 dark:text-slate-400">
                {t(SOURCE[h.source] || h.source)}
                {h.changed_by ? ` · ${forMember ? `${t("by")} ${t(h.changed_by)}${h.created_at ? `, ${new Date(h.created_at).toLocaleDateString("en-IN")}` : ""}` : doneByText("Changed", h.changed_by, h.created_at)}` : ""}
                {h.replaced && h.replaced_at ? ` · ${t("replaced on {date}", { date: new Date(h.replaced_at).toLocaleDateString("en-IN") })}` : ""}
              </span>
              {h.note && <span className="w-full text-xs text-slate-600 dark:text-slate-300">{t("Reason: {reason}", { reason: h.note })}</span>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
