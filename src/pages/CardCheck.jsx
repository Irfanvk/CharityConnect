import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { BadgeCheck, CheckCircle2, Loader2, UserPlus, XCircle } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { initialsOf } from "@/components/UserAvatar";
import { LOGO_SRC, monthLabel } from "@/components/members/memberCardImage";

/*
 * Public page behind a member card's QR code (/c/<token>): anyone can check the card is
 * genuine and the person is an active member today. Shows only what is printed on the card.
 */
export default function CardCheck({ token }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["card-check", token],
    queryFn: () => charityClient.members.cardCheck(token),
    retry: false,
  });

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto flex max-w-md flex-col items-center gap-4">
        <img src={LOGO_SRC} alt="" className="h-20 w-20" />
        {isLoading ? (
          <p className="flex items-center gap-2 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />Checking the card…</p>
        ) : error || !data ? (
          <div className="w-full rounded-2xl border border-rose-200 bg-white p-6 text-center">
            <XCircle className="mx-auto h-10 w-10 text-rose-600" />
            <p className="mt-2 text-lg font-bold text-slate-900">Card not found</p>
            <p className="text-sm text-slate-600">This is not a genuine member card link, or it was typed wrongly.</p>
          </div>
        ) : (
          <>
            <div className={`flex w-full items-center gap-3 rounded-2xl border bg-white p-4 ${data.active ? "border-emerald-200" : "border-rose-200"}`}>
              {data.active ? <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" /> : <XCircle className="h-8 w-8 shrink-0 text-rose-600" />}
              <div>
                <p className="font-bold text-slate-900">{data.active ? "Genuine member card" : "This card is no longer valid"}</p>
                <p className="text-sm text-slate-600">
                  {data.active ? `An active member of ${data.organisation} today.` : `This person is not an active member of ${data.organisation} now. Please contact the committee.`}
                </p>
              </div>
            </div>
            <div className="flex w-full flex-col items-center rounded-2xl bg-white p-6 text-center shadow-sm">
              {data.avatar_url ? (
                <img src={data.avatar_url} alt="" className="h-28 w-28 rounded-full object-cover" />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-700 text-4xl font-bold text-white">{initialsOf(data.full_name)}</div>
              )}
              <p className="mt-3 text-xl font-bold text-slate-900">{data.full_name}</p>
              <p className="text-lg font-semibold tracking-wide text-emerald-700">{data.card_id || data.member_code}</p>
              {data.member_since && <p className="mt-1 text-sm text-slate-500">Member since {monthLabel(data.member_since)}</p>}
            </div>
            {data.active && <JoinBox token={token} organisation={data.organisation} firstName={String(data.full_name || "").split(/\s+/)[0]} />}
          </>
        )}
      </div>
    </div>
  );
}

/** Under a genuine card: friends who are members but not on the app, or who want to join. */
function JoinBox({ token, organisation, firstName }) {
  const { data } = useQuery({
    queryKey: ["join-availability"],
    queryFn: () => charityClient.membershipApplications.availability(),
    staleTime: 5 * 60 * 1000,
  });
  const ref = encodeURIComponent(token);
  return (
    <div className="w-full space-y-3 rounded-2xl bg-white p-5 shadow-sm">
      <div>
        <p className="font-bold text-slate-900">Join {organisation || "us"} on the app</p>
        <p className="text-sm text-slate-600">{firstName ? `${firstName} is a member.` : ""} You can join too.</p>
      </div>
      <Link to={`/activate?ref=${ref}`} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 hover:border-emerald-400 hover:bg-emerald-50/50">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><BadgeCheck className="h-5 w-5" /></span>
        <span className="text-left">
          <span className="block text-sm font-semibold text-slate-900">I'm already a member</span>
          <span className="block text-xs text-slate-500">Not on the app yet? Set up my login.</span>
        </span>
      </Link>
      {data?.enabled !== false && (
        <Link to={`/join?new=1&ref=${ref}`} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 hover:border-emerald-400 hover:bg-emerald-50/50">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700"><UserPlus className="h-5 w-5" /></span>
          <span className="text-left">
            <span className="block text-sm font-semibold text-slate-900">I want to become a member</span>
            <span className="block text-xs text-slate-500">Send an application. The committee approves it.</span>
          </span>
        </Link>
      )}
    </div>
  );
}
