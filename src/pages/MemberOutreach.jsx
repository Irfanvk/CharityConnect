import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Loader2, MessageCircle, Pencil, Smartphone, UserX, Wrench } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import MemberQuickCard from "@/components/members/MemberQuickCard";

/*
 * Staff: two lists that make the app reach everyone.
 * - Not using the app: no login yet (activation link), or a login never used. One WhatsApp
 *   button each, sent from the admin's own WhatsApp with the message typed (free).
 * - Data to fix: no phone, no monthly fee, the same phone on two members, no name. Each opens
 *   the member to fix it.
 */

function Row({ r, action }) {
  return (
    <li className="flex items-center justify-between gap-2 px-3 py-2.5">
      <span className="min-w-0">
        <span className="block truncate font-medium">{r.name || "No name"}</span>
        <span className="block text-xs text-slate-500">{[r.member_code, r.phone, r.why].filter(Boolean).join(" · ")}</span>
      </span>
      {action}
    </li>
  );
}

export default function MemberOutreach() {
  const [tab, setTab] = useState("app");
  const [cardFor, setCardFor] = useState(null);
  const { data: outreach, isLoading: loadingOutreach } = useQuery({
    queryKey: ["admin", "not-using-app"], enabled: tab === "app", queryFn: () => charityClient.admin.notUsingApp(),
  });
  const { data: health, isLoading: loadingHealth } = useQuery({
    queryKey: ["admin", "data-health"], enabled: tab === "data", queryFn: () => charityClient.admin.dataHealth(),
  });

  const wa = (r) => (r.whatsapp_link ? (
    <Button asChild size="sm" variant="outline" className="shrink-0 gap-1 bg-white text-emerald-700">
      <a href={r.whatsapp_link} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />WhatsApp</a>
    </Button>
  ) : <span className="shrink-0 text-xs text-slate-400">No phone</span>);
  const fix = (r) => (
    <Button size="sm" variant="outline" className="shrink-0 gap-1 bg-white" onClick={() => setCardFor(r.member_id)}>
      <Pencil className="h-4 w-4" />Open
    </Button>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reach every member</h1>
        <p className="text-sm text-slate-500">Members who don't use the app yet, and member details that need fixing.</p>
      </div>
      <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {[["app", "Not using the app", Smartphone], ["data", "Data to fix", Wrench]].map(([v, l, Icon]) => (
          <button key={v} type="button" onClick={() => setTab(v)} aria-pressed={tab === v}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold ${tab === v ? "bg-white shadow-sm dark:bg-slate-900" : "text-slate-600 dark:text-slate-300"}`}>
            <Icon className="h-4 w-4" />{l}
          </button>
        ))}
      </div>

      {tab === "app" && (loadingOutreach ? (
        <p className="flex items-center gap-2 py-8 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />Loading…</p>
      ) : (
        <div className="space-y-4">
          {!outreach?.activation_enabled && outreach?.no_login?.length > 0 && (
            <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />Member self-activation is switched off in Settings, so the activation link in these messages won't work until it is on.</p>
          )}
          {[["no_login", "No login yet", "The message has the app link and their member ID to activate."],
            ["never_signed_in", "Has a login, never opened the app", "The message has the app link and their username."]].map(([key, title, hint]) => {
            const list = outreach?.[key] || [];
            return (
              <section key={key} className="space-y-1.5">
                <h2 className="flex items-center gap-2 font-semibold"><UserX className="h-4 w-4 text-slate-500" />{title} ({list.length})</h2>
                <p className="text-xs text-slate-500">{hint} Tap WhatsApp, check the message, send. One by one, from your own WhatsApp.</p>
                {list.length === 0 ? (
                  <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><CheckCircle2 className="h-4 w-4" />Nobody.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
                    {list.map((r) => <Row key={r.member_id} r={r} action={wa(r)} />)}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      ))}

      {tab === "data" && (loadingHealth ? (
        <p className="flex items-center gap-2 py-8 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />Checking {""}members…</p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">{health?.members_checked || 0} active members checked · {health?.total || 0} things to look at.</p>
          {(health?.groups || []).map((g) => (
            <section key={g.key} className="space-y-1.5">
              <h2 className="font-semibold">{g.title} ({g.items.length})</h2>
              <p className="text-xs text-slate-500">{g.hint}</p>
              {g.items.length === 0 ? (
                <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><CheckCircle2 className="h-4 w-4" />All good.</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
                  {g.items.slice(0, 100).map((r) => <Row key={`${g.key}-${r.member_id}`} r={r} action={fix(r)} />)}
                </ul>
              )}
            </section>
          ))}
          <p className="text-xs text-slate-500">To change a phone, fee or name: open the member from <Link to="/Members" className="underline">Members</Link> and edit them.</p>
        </div>
      ))}

      <MemberQuickCard memberId={cardFor} onOpenChange={(v) => { if (!v) setCardFor(null); }} />
    </div>
  );
}
