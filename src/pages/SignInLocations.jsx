import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ChevronRight, Loader2, MapPin, Search } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Input } from "@/components/ui/input";
import SignInLocationsDialog, { ApproxNote, seenText } from "@/components/members/SignInLocationsDialog";

/*
 * Admins and superadmins: where each member says they live next to where they last signed in
 * from (approximate, from the internet connection). Members signing in from another country come
 * first. Tap a member for their last places (that look is logged).
 */
export default function SignInLocations() {
  const [search, setSearch] = useState("");
  const [typed, setTyped] = useState("");
  const [country, setCountry] = useState("");
  const [onlyDifferent, setOnlyDifferent] = useState(false);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const id = setTimeout(() => setSearch(typed.trim()), 300);
    return () => clearTimeout(id);
  }, [typed]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "sign-in-locations", search, country, onlyDifferent],
    queryFn: () => charityClient.admin.signInLocations({ search, country, only_different: onlyDifferent, limit: 500 }),
    keepPreviousData: true,
  });
  const items = data?.items || [];

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-white"><MapPin className="h-6 w-6 text-emerald-600" />Sign-in locations</h1>
        <p className="text-sm text-slate-500">Where each member says they live, and where they last signed in from. Members signing in from another country come first.</p>
      </div>

      {data && !data.database?.ready && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          The location file is not installed on the server yet, so no places are recorded. Run “Setup-Sign-In-Locations” once.
        </p>
      )}

      {data && (
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-2xl font-bold">{data.total}</p><p className="text-xs text-slate-500">Members</p>
          </div>
          <button type="button" onClick={() => setOnlyDifferent((v) => !v)}
            className={`rounded-xl border p-3 ${onlyDifferent ? "border-amber-400 bg-amber-100" : "border-amber-200 bg-amber-50"}`}>
            <p className="text-2xl font-bold text-amber-800">{data.different_country}</p><p className="text-xs text-amber-800">Another country</p>
          </button>
          <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-2xl font-bold">{data.never_seen}</p><p className="text-xs text-slate-500">Not seen yet</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Name, member ID or city" className="pl-9" />
        </div>
        <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Country"
          className="h-10 rounded-md border border-input bg-background px-2 text-sm">
          <option value="">All countries</option>
          {(data?.countries || []).map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyDifferent} onChange={(e) => setOnlyDifferent(e.target.checked)} />
          Only another country
        </label>
      </div>

      {isLoading ? (
        <p className="flex items-center gap-2 py-8 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />Loading…</p>
      ) : isError ? (
        <p className="text-sm text-rose-600">Could not load the sign-in locations.</p>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-slate-500">No members match.</p>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
          {items.map((i) => (
            <li key={i.member_id}>
              <button type="button" onClick={() => setOpen({ id: i.member_id, full_name: i.name, member_code: i.member_code })}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{i.name || "No name"} <span className="text-xs font-normal text-slate-500">{i.member_code}</span></span>
                  <span className="mt-0.5 grid gap-x-4 text-sm sm:grid-cols-2">
                    <span className="truncate text-slate-600 dark:text-slate-300"><span className="text-xs text-slate-400">Lives in </span>{i.lives_in?.label || "Not added"}</span>
                    <span className={`truncate ${i.different_country ? "font-medium text-amber-800" : "text-slate-600 dark:text-slate-300"}`}>
                      <span className="text-xs font-normal text-slate-400">Signs in from </span>
                      {i.last_place ? i.last_place.label : <span className="text-slate-400">Not seen yet</span>}
                    </span>
                  </span>
                  {i.last_place && (
                    <span className="block text-xs text-slate-500">
                      Last seen {seenText(i.last_place.last_seen)}{i.places_count > 1 ? ` · ${i.places_count} places` : ""}
                    </span>
                  )}
                </span>
                {i.different_country && (
                  <span className="hidden shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 sm:flex">
                    <AlertTriangle className="h-3.5 w-3.5" />Another country
                  </span>
                )}
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ApproxNote />
      <SignInLocationsDialog member={open} onOpenChange={(v) => { if (!v) setOpen(null); }} />
    </div>
  );
}
