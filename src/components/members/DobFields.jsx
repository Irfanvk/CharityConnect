import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { useT } from "@/lib/appLanguage";

/*
 * Date of birth as three simple pickers (day, month, year) - easier on a phone than a
 * calendar for older members. value / onChange use "YYYY-MM-DD", or "" while incomplete.
 * Only the year is shown outside the member's profile (on the member ID card).
 */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DOB_OLDEST_YEAR = 1920;
export const DOB_YOUNGEST_AGE = 10;

export function dobProblem(value) {
  if (!value) return "Please enter your date of birth.";
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return "Please enter your date of birth.";
  const y = Number(m[1]);
  if (y < DOB_OLDEST_YEAR || y > new Date().getFullYear() - DOB_YOUNGEST_AGE) return "Please check the date of birth: the year looks wrong.";
  return "";
}

export function formatDob(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : "";
}

const pad = (n) => String(n).padStart(2, "0");

export default function DobFields({ value, onChange, idPrefix = "dob", required = true, label }) {
  const { t } = useT();
  const parsed = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
  const [day, setDay] = useState(parsed ? String(Number(parsed[3])) : "");
  const [month, setMonth] = useState(parsed ? String(Number(parsed[2])) : "");
  const [year, setYear] = useState(parsed ? parsed[1] : "");

  useEffect(() => {
    if (!day || !month || !year) { onChange(""); return; }
    const last = new Date(Number(year), Number(month), 0).getDate(); // days in that month
    const d = Math.min(Number(day), last);
    if (d !== Number(day)) setDay(String(d));
    onChange(`${year}-${pad(month)}-${pad(d)}`);
  }, [day, month, year]);

  const latest = new Date().getFullYear() - DOB_YOUNGEST_AGE;
  const years = [];
  for (let y = latest; y >= DOB_OLDEST_YEAR; y--) years.push(y);
  const cls = "h-10 w-full rounded-md border border-input bg-background px-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500";

  return (
    <div className="space-y-2">
      <Label htmlFor={`${idPrefix}-day`}>{label || t("Date of birth")}{required ? " *" : ""}</Label>
      <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
        <select id={`${idPrefix}-day`} aria-label={t("Day")} className={cls} value={day} onChange={(e) => setDay(e.target.value)}>
          <option value="">{t("Day")}</option>
          {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select id={`${idPrefix}-month`} aria-label={t("Month")} className={cls} value={month} onChange={(e) => setMonth(e.target.value)}>
          <option value="">{t("Month")}</option>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{t(m)}</option>)}
        </select>
        <select id={`${idPrefix}-year`} aria-label={t("Year")} className={cls} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">{t("Year")}</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <p className="text-xs text-slate-500">{t("Your personal details are kept confidential and used only for membership records.")}</p>
    </div>
  );
}
