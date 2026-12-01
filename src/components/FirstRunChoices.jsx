import React, { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { APP_LANGUAGES } from "@/lib/languageContext";
import { useT } from "@/lib/appLanguage";
import TextSizeSwitch from "@/components/TextSizeSwitch";
import { firstRunDone, markFirstRunDone } from "@/lib/textSize";

/** The first time the app opens on a phone: pick the language and the text size. Once. */
export default function FirstRunChoices({ onClosed }) {
  const { lang, setLang, t } = useT();
  const [open, setOpen] = useState(() => !firstRunDone());
  const close = () => { markFirstRunDone(); setOpen(false); onClosed?.(); };
  if (!open) return null;
  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) close(); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("Welcome")}</DialogTitle>
          <DialogDescription>{t("Choose your language and text size. You can change them later in Profile.")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          {APP_LANGUAGES.map((l) => (
            <button key={l.code} type="button" lang={l.code} onClick={() => setLang(l.code)}
              className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-lg font-semibold ${lang === l.code ? "border-emerald-600 bg-emerald-50 text-emerald-900" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"}`}>
              {l.label}{lang === l.code && <Check className="h-5 w-5 text-emerald-600" />}
            </button>
          ))}
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-semibold">{t("Text size")}</p>
          <TextSizeSwitch />
        </div>
        <Button onClick={close} className="h-12 w-full bg-emerald-600 text-base hover:bg-emerald-700">{t("Continue")}</Button>
      </DialogContent>
    </Dialog>
  );
}
