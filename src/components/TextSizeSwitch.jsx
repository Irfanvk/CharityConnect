import React, { useEffect, useState } from "react";
import { TEXT_SIZES, getTextSize, setTextSize } from "@/lib/textSize";
import { useT } from "@/lib/appLanguage";

/** A / A+ / A++ : bigger text for the whole app, on this phone. */
export default function TextSizeSwitch({ className = "" }) {
  const { t } = useT();
  const [size, setSize] = useState(getTextSize);
  useEffect(() => {
    const sync = () => setSize(getTextSize());
    window.addEventListener("charityhub:text-size", sync);
    return () => window.removeEventListener("charityhub:text-size", sync);
  }, []);
  return (
    <div role="radiogroup" aria-label={t("Text size")} className={`inline-flex rounded-full border border-slate-200 bg-white p-0.5 shadow-sm dark:border-slate-700 dark:bg-slate-900 ${className}`}>
      {TEXT_SIZES.map((s, i) => {
        const on = size === s.value;
        return (
          <button key={s.value} type="button" role="radio" aria-checked={on} onClick={() => { setTextSize(s.value); setSize(s.value); }}
            className={`rounded-full px-4 py-1.5 font-bold transition-colors ${on ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300"}`}
            style={{ fontSize: `${0.85 + i * 0.2}rem` }}>
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
