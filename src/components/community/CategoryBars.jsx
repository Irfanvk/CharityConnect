import React from "react";
import { useT } from "@/lib/appLanguage";

/* Spending by category as a plain bar list (reads well on a phone, unlike pie labels). */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export default function CategoryBars({ items = [] }) {
  const { t } = useT();
  const total = items.reduce((s, i) => s + i.value, 0);
  if (!items.length || total <= 0) return <p className="py-2 text-sm text-slate-500">{t("No spending records yet.")}</p>;
  const top = items[0].value;
  return (
    <ul className="space-y-3">
      {items.map((i) => {
        const pct = Math.round((i.value / total) * 100);
        return (
          <li key={i.name}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-medium text-slate-800 dark:text-slate-100">{t(i.name)}</span>
              <span className="whitespace-nowrap text-slate-600 dark:text-slate-300"><b>{inr(i.value)}</b> · {pct}%</span>
            </div>
            <div className="mt-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-2.5 rounded-full bg-rose-500" style={{ width: `${Math.max(3, (i.value / top) * 100)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
