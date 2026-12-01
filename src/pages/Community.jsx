import React, { useMemo, useState } from "react";
import { useT } from "@/lib/appLanguage";
import { useQuery } from "@tanstack/react-query";
import { charityClient } from "@/api/charityClient";
import { useAuth } from "@/lib/AuthContext";
import { isStaffRole } from "@/lib/roles";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Users, Search, Wallet, Receipt, HandCoins } from "lucide-react";
import { approvedFundRecords } from "@/components/funds/FundUseList";
import FundStories from "@/components/community/FundStories";
import CategoryBars from "@/components/community/CategoryBars";
import GroupPassbook from "@/components/community/GroupPassbook";
import CampaignProgress from "@/components/community/CampaignProgress";
import PaidThisMonth from "@/components/community/PaidThisMonth";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export default function Community() {
  const { t } = useT();
  const { user } = useAuth();
  // Staff see member IDs and active/inactive; members get names only (the server sends no more).
  const isAdmin = isStaffRole(user);
  const [searchTerm, setSearchTerm] = useState("");

  const directory = useQuery({
    queryKey: ["community", "members", "directory", isAdmin],
    queryFn: () => (isAdmin
      ? charityClient.members.list({ skip: 0, limit: 300 })
      : charityClient.members.community({ limit: 300 })),
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const members = useMemo(() => (Array.isArray(directory.data) ? directory.data : []), [directory.data]);

  const { data: membersSummary = null } = useQuery({
    queryKey: ["community", "members", "summary"],
    queryFn: async () => {
      try {
        return await charityClient.members.summary();
      } catch {
        return null;
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const { data: collectionStats = null } = useQuery({
    queryKey: ["community", "collection-stats"],
    queryFn: async () => {
      try {
        return await charityClient.challans.communityStats();
      } catch {
        return null;
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const { data: fundSummary = null } = useQuery({
    queryKey: ["community", "fund-summary"],
    queryFn: async () => {
      try {
        return await charityClient.fundUtilizations.summary();
      } catch {
        return null;
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const { data: fundRecords = [] } = useQuery({
    queryKey: ["community", "fund-records"],
    queryFn: async () => {
      try {
        return await charityClient.fundUtilizations.list({ limit: 200 });
      } catch {
        return [];
      }
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const totalMembers = Number(membersSummary?.total_members || members.length || 0);
  const activeMembers = Number(
    membersSummary?.active_members || members.filter((m) => m?.status === "active").length || 0
  );
  const allTimeCollection = Number(collectionStats?.all_time || fundSummary?.total_collected || 0);
  const totalUtilized = Number(fundSummary?.total_utilized || 0);
  const availableBalance = Number(fundSummary?.available_balance || 0);

  const spendingByCategory = useMemo(() => {
    const grouped = approvedFundRecords(fundRecords).reduce((acc, record) => {
      const category = String(record?.category || "Other");
      acc[category] = (acc[category] || 0) + Number(record?.amount || 0);
      return acc;
    }, {});
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value: Number(value) }))
      .filter((e) => e.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [fundRecords]);

  const filteredMembers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => {
      return (
        String(m?.full_name || "").toLowerCase().includes(q) ||
        (isAdmin && String(m?.member_code || m?.member_id || "").toLowerCase().includes(q))
      );
    });
  }, [members, searchTerm, isAdmin]);

  const timeline = [
    { label: t("Today"), value: collectionStats?.today },
    { label: t("This Week"), value: collectionStats?.this_week },
    { label: t("This Month"), value: collectionStats?.this_month },
    { label: t("This Year"), value: collectionStats?.this_year },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("Community")}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          {totalMembers > 0
            ? t("This is a private invited-members group. {n} members, collections and fund use, all in one place.", { n: totalMembers })
            : t("This is a private invited-members group. Members, collections and fund use, all in one place.")}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          [t("Total Members"), totalMembers, "text-slate-800 dark:text-slate-100"],
          [t("Active Members"), activeMembers, "text-emerald-600"],
          [t("Total Collection"), inr(allTimeCollection), "text-blue-600"],
          [t("Available Balance"), inr(availableBalance), "text-violet-600"],
        ].map(([label, value, color]) => (
          <Card key={label} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500">{label}</p>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <PaidThisMonth />

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <HandCoins className="w-4 h-4 text-rose-500" />
            {t("Where your money went")}
          </CardTitle>
          <p className="text-sm text-slate-500">{t("Every use of the group's money, checked and approved by the committee.")}</p>
        </CardHeader>
        <CardContent>
          <FundStories records={fundRecords} />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <GroupPassbook />
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Wallet className="w-4 h-4 text-rose-500" />
              {t("Where Funds Were Spent")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryBars items={spendingByCategory} />
            <p className="mt-4 text-xs text-slate-400">
              {t("Total spent: {amount} (approved only)", { amount: inr(totalUtilized) })}
            </p>
          </CardContent>
        </Card>
      </div>

      <CampaignProgress />

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" />
              {t("Member Directory")}
              {members.length > 0 && (
                <span className="text-xs font-normal text-slate-400 ml-1">
                  {t("({n} members)", { n: members.length })}
                </span>
              )}
            </CardTitle>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isAdmin ? t("Search by name or member ID…") : t("Search by name…")}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {directory.isLoading ? (
            <div className="py-8 text-center text-slate-400 text-sm">{t("Loading member list…")}</div>
          ) : directory.isError ? (
            <div className="py-8 text-center text-sm text-slate-500">
              {t("Could not load the member list.")}{" "}
              <button type="button" onClick={() => directory.refetch()} className="font-medium text-emerald-700 underline">
                {t("Try again")}
              </button>
            </div>
          ) : members.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">{t("No members to show yet.")}</div>
          ) : filteredMembers.length === 0 ? (
            <div className="py-6 text-center text-slate-400 text-sm">
              {t("No members match “{q}”", { q: searchTerm })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[520px] overflow-y-auto pr-1">
              {filteredMembers.map((member, idx) => (
                <div
                  key={member.id || member.member_code || idx}
                  className="flex items-center justify-between rounded-lg border border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                      {member.full_name || t("Member")}
                    </p>
                    {isAdmin && (
                      <p className="text-xs text-slate-400">
                        {member.member_code || member.member_id || "—"}
                      </p>
                    )}
                  </div>
                  {isAdmin && member.status && (
                    <Badge
                      className={
                        member.status === "active"
                          ? "bg-emerald-100 text-emerald-700 border-0 shrink-0 ml-2"
                          : "bg-slate-100 text-slate-500 border-0 shrink-0 ml-2"
                      }
                    >
                      {member.status}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Receipt className="w-4 h-4 text-amber-500" />
            {t("Collection Timeline")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {timeline.map(({ label, value }) => (
              <div key={label} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-lg font-bold">{inr(value)}</p>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-1 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 p-3">
              <p className="text-xs text-slate-500">{t("All Time")}</p>
              <p className="text-lg font-bold text-emerald-600">{inr(collectionStats?.all_time)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
