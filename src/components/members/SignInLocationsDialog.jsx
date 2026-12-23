import React from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Home, Loader2, MapPin } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatBusinessDate } from "@/lib/businessTime";

/*
 * Admins: the last places a member signed in from (approximate, from the internet connection),
 * next to where they say they live. Opening it is logged. Mobile networks can show a nearby big
 * city and a VPN shows the VPN's country, so it is a hint to follow up, not proof.
 */
export const seenText = (iso) => (iso ? formatBusinessDate(iso, { day: "numeric", month: "short", year: "numeric" }) : "");

export function ApproxNote() {
  return (
    <p className="text-xs text-slate-500">
      Approximate, from the internet connection: the country is usually right, the city may be a nearby big city
      (mobile networks), and a VPN shows the VPN&apos;s country. Use it as a hint to follow up, not as proof.
      Location data:{" "}
      <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="underline">IP Geolocation by DB-IP</a>.
    </p>
  );
}

export default function SignInLocationsDialog({ member, onOpenChange }) {
  const open = Boolean(member?.id);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["members", member?.id, "sign-in-locations"],
    enabled: open,
    staleTime: 60 * 1000,
    queryFn: () => charityClient.members.signInLocations(member.id),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-md overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-emerald-600" />Sign-in locations</DialogTitle>
          <DialogDescription>{member?.full_name || member?.name} ({member?.member_code})</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <p className="flex items-center gap-2 py-6 text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Loading…</p>
        ) : isError ? (
          <p className="text-sm text-rose-600">Could not load the sign-in locations.</p>
        ) : data && (
          <div className="space-y-3">
            <p className="flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 text-sm dark:bg-slate-800">
              <Home className="h-4 w-4 shrink-0 text-slate-500" />
              <span>Lives in (they told us): <b>{data.lives_in?.label || "Not added"}</b></span>
            </p>
            {data.places.length === 0 ? (
              <p className="text-sm text-slate-500">
                {data.database?.ready ? "No sign-in seen yet since this was switched on." : "The location file is not installed on the server yet, so nothing is recorded."}
              </p>
            ) : (
              <ol className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
                {data.places.map((p, i) => (
                  <li key={`${p.label}-${i}`} className="px-3 py-2.5">
                    <p className="flex items-center justify-between gap-2">
                      <span className="font-medium">{p.label}</span>
                      {i === 0 && <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">Latest</span>}
                    </p>
                    <p className="text-xs text-slate-500">
                      Last {seenText(p.last_seen)} · first {seenText(p.first_seen)} · {p.times} time{p.times === 1 ? "" : "s"}
                    </p>
                    {p.different_country && (
                      <p className="mt-1 flex items-center gap-1 text-xs font-medium text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" />Different country from where they live
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
            <ApproxNote />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
