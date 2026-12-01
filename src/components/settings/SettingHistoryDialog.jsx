import React from "react";
import { useQuery } from "@tanstack/react-query";
import { History, Loader2 } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatISTDateTime } from "@/lib/dateTime";

/* Who changed this setting, from what to what (read from the audit log). */

const show = (v) => (v === true ? "On" : v === false ? "Off" : v === null || v === undefined || v === "" ? "(empty)" : String(v));

export default function SettingHistoryDialog({ setting, onOpenChange }) {
  const open = Boolean(setting);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "settings-history", setting?.key],
    enabled: open,
    queryFn: () => charityClient.admin.settingsHistory(setting.key),
  });
  const items = data?.items || [];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><History className="h-5 w-5" />{setting?.label}</DialogTitle>
          <DialogDescription>Every change, newest first.</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-slate-500">Never changed: it still has its first value.</p>
        ) : (
          <ol className="max-h-[60vh] space-y-2 overflow-y-auto">
            {items.map((h, i) => (
              <li key={`${h.at}-${i}`} className="rounded-lg border border-slate-200 p-2 text-sm dark:border-slate-700">
                <p><span className="text-slate-400 line-through">{show(h.from)}</span> → <b>{show(h.to)}</b>{h.reset ? " (reset to default)" : ""}</p>
                <p className="text-xs text-slate-500">{h.at ? formatISTDateTime(h.at) : ""}{h.by ? ` · ${h.by}` : ""}</p>
              </li>
            ))}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  );
}
