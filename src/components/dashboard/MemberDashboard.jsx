import { isNotPaidYet } from "@/lib/challanStatus";
import { useT } from "@/lib/appLanguage";
import React from "react";
import { formatMemberId } from "@/lib/utils";
import { Link, useNavigate } from "react-router-dom";
import { format, formatDistanceToNow } from "@/lib/dateTime";
import { addBusinessMonths, currentBusinessMonth, formatBusinessDate, parseBackendDate } from "@/lib/businessTime";
import {
  TrendingUp,
  Clock,
  Receipt,
  Heart,
  Users,
  Wallet,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  ChevronRight,
  BadgeCheck,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import StatsCard from "./StatsCard";
import CollectionStats from "@/components/dashboard/CollectionStats";
import MemberHomeCard from "@/components/dashboard/MemberHomeCard";
import FundUseList, { approvedFundRecords } from "@/components/funds/FundUseList";
import { PAGE_PATHS } from "@/config/appPaths";
import { getMemberSetup } from "@/lib/memberSetup";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const PIE_COLORS = ["#10b981", "#0ea5e9", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6"];

// ✅ No changes needed in this file — it is a pure display component.
// It receives all data as props and makes zero API calls itself.
// The infinite loop was NOT caused by this component.

const statusConfig = {
  // Plain words for members: Not paid yet / Being checked / Paid / Not accepted.
  generated: { label: "Not paid yet", color: "bg-slate-100 text-slate-700", icon: Receipt },
  not_paid: { label: "Not paid yet", color: "bg-slate-100 text-slate-700", icon: Receipt },
  proof_uploaded: { label: "Being checked", color: "bg-amber-100 text-amber-700", icon: Clock },
  pending: { label: "Being checked", color: "bg-amber-100 text-amber-700", icon: Clock },
  approved: { label: "Paid", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle2 },
  rejected: { label: "Not accepted", color: "bg-rose-100 text-rose-700", icon: XCircle },
};

const getStatusForCard = (challan) => {
  if (isNotPaidYet(challan)) {
    return statusConfig.not_paid;
  }
  if (challan.status === "pending" && challan.proof_uploaded_at) {
    return statusConfig.proof_uploaded;
  }
  return statusConfig[challan.status] || statusConfig.generated;
};

export default function MemberDashboard({
  user,
  memberProfile,
  challans,
  campaigns,
  memberSetupData,
  onOpenSetup,
  showCollectionStats = false,
  collectionStats,
  communityMembers = [],
  communitySummary = null,
  communityFundSummary = null,
  communityFundRecords = [],
  payableMonths = null,
}) {
  const { t } = useT();
  const navigate = useNavigate();
  const memberIdentifiers = new Set(
    [memberProfile?.id, memberProfile?.member_id].filter(Boolean)
  );

  const myChallans = challans.filter((challan) =>
    memberProfile
      ? memberIdentifiers.has(challan.member_id)
      : challan.created_by === user?.email
  );

  const approved = myChallans.filter((challan) => challan.status === "approved");
  const pending = myChallans.filter(
    (challan) =>
      challan.status === "generated" ||
      challan.status === "pending" ||
      challan.status === "proof_uploaded"
  );
  const rejected = myChallans.filter((challan) => challan.status === "rejected");

  const totalContributed = approved.reduce(
    (sum, challan) => sum + (challan.amount || 0),
    0
  );
  const monthlyAmount = memberProfile?.monthly_amount || 0;

  const pendingMonthlyChallans = myChallans
    // Include both "generated" (awaiting payment/proof) and "pending" (proof
    // submitted, awaiting admin review) — both are still outstanding dues.
    // Previously only "pending" was checked, so a month with a freshly
    // created but unpaid challan incorrectly showed as "all up to date".
    .filter((c) => c.type === 'monthly' && (c.status === 'generated' || c.status === 'pending'))
    .sort((a, b) => (a.month || '').localeCompare(b.month || ''));

  // Months with no challan record at all yet (member never even started a
  // payment for that month) — these are real dues too but were previously
  // invisible here since there's no challan row to filter on.
  const monthsWithChallan = new Set(pendingMonthlyChallans.map((c) => c.month).filter(Boolean));
  const missingMonths = [
    ...(payableMonths?.pending_months || []),
    ...(payableMonths?.current_month_payable ? [payableMonths.current_month] : []),
  ].filter((month) => month && !monthsWithChallan.has(month));

  const syntheticDueEntries = missingMonths.map((month) => ({
    id: `missing-${month}`,
    month,
    amount: monthlyAmount,
    isMissing: true,
  }));

  const allDueEntries = [...pendingMonthlyChallans, ...syntheticDueEntries].sort(
    (a, b) => (a.month || '').localeCompare(b.month || '')
  );

  const totalOutstanding = allDueEntries.reduce((sum, c) => sum + (c.amount || 0), 0);
  const dueThroughMonth = allDueEntries.length > 0 ? allDueEntries[allDueEntries.length - 1].month : null;

  const upcomingMonths = [];
  const paidMonths = new Set(
    myChallans
      .filter((challan) => challan.status === "approved" && challan.type === "monthly")
      .flatMap((challan) =>
        challan.months_covered?.length ? challan.months_covered : [challan.month]
      )
      .filter(Boolean)
  );

  for (let i = 0; i < 3; i += 1) {
    const month = addBusinessMonths(payableMonths?.current_month || currentBusinessMonth(), i);
    if (!paidMonths.has(month)) upcomingMonths.push(month);
  }

  const donatedCampaignIds = new Set(
    myChallans
      .filter((challan) => challan.type === "donation" && challan.status === "approved" && challan.campaign_id)
      .map((challan) => challan.campaign_id)
  );

  const myCampaigns = campaigns.filter(
    (campaign) => donatedCampaignIds.has(campaign.id) || campaign.status === "active"
  );

  const recentChallans = [...myChallans]
    .sort((a, b) => parseBackendDate(b.created_date) - parseBackendDate(a.created_date))
    .slice(0, 5);

  const displayPhone = memberProfile?.phone || user?.phone || memberSetupData?.phone;
  const displayEmail = memberProfile?.email || user?.email || memberSetupData?.email;
  const displayCity = memberProfile?.city || memberSetupData?.city;
  const displayAddress = memberProfile?.address || memberSetupData?.address;

  const setupData = getMemberSetup(user?.id);
  const setupCompletedAt = setupData?.completedAt;

  const communityTotalMembers = Number(communitySummary?.total_members || communityMembers.length || 0);
  const communityActiveMembers = Number(
    communitySummary?.active_members || communityMembers.filter((member) => member?.status === "active").length || 0
  );
  const totalCollectionAllTime = Number(collectionStats?.all_time || communityFundSummary?.total_collected || 0);
  const totalUtilized = Number(communityFundSummary?.total_utilized || 0);
  const availableBalance = Number(communityFundSummary?.available_balance || 0);

  const utilizationByCategory = Object.entries(
    approvedFundRecords(communityFundRecords).reduce((acc, record) => {
      const category = String(record?.category || "Other");
      const amount = Number(record?.amount || 0);
      acc[category] = (acc[category] || 0) + amount;
      return acc;
    }, {})
  )
    .map(([category, amount]) => ({ category, amount: Number(amount || 0) }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* The answer first: what to pay now, with one button */}
      <MemberHomeCard challans={myChallans} payable={payableMonths} monthlyAmount={monthlyAmount} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">{t("Recent payments")}</CardTitle>
              <Link to={PAGE_PATHS.CHALLANS}>
                <Button variant="ghost" size="sm" className="text-emerald-600 text-xs">
                  {t("View All")}
                  <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentChallans.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">{t("No payments yet")}</p>
            ) : (
              recentChallans.map((challan) => {
                const status = getStatusForCard(challan);
                const Icon = status.icon;
                return (
                  <div
                    key={challan.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-slate-500" />
                      <div>
                        <p className="text-sm font-medium text-slate-800 dark:text-white">
                          {challan.type === "monthly"
                            ? `Monthly - ${challan.month || "-"}`
                            : `Donation - ${challan.campaign_name || "Campaign"}`}
                        </p>
                        <p className="text-xs text-slate-500">{challan.challan_number}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        ₹{challan.amount?.toLocaleString()}
                      </p>
                      <Badge className={`text-xs ${status.color} border-0`}>
                        {status.label}
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {monthlyAmount > 0 && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{t("Upcoming Months")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {upcomingMonths.length === 0 ? (
                  <div className="flex items-center gap-2 text-emerald-600 text-sm py-2">
                    <BadgeCheck className="w-4 h-4" /> All upcoming months are paid!
                  </div>
                ) : (
                  upcomingMonths.map((month) => (
                    <div
                      key={month}
                      className="flex items-center justify-between p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800"
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {format(new Date(`${month}-01`), "MMMM yyyy")}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-amber-700">₹{monthlyAmount}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{t("Active Campaigns")}</CardTitle>
                <Link to={PAGE_PATHS.CAMPAIGNS}>
                  <Button variant="ghost" size="sm" className="text-emerald-600 text-xs">
                    {t("View All")}
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {myCampaigns.filter((c) => c.status === "active").slice(0, 3).length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-2">{t("No active campaigns")}</p>
              ) : (
                myCampaigns
                  .filter((c) => c.status === "active")
                  .slice(0, 3)
                  .map((campaign) => {
                    const targetAmount = Number(campaign.target_amount) || 0;
                    const collectedAmount = Number(campaign.collected_amount) || 0;
                    const progress = targetAmount > 0 ? Math.min(100, (collectedAmount / targetAmount) * 100) : 0;
                    const participated = donatedCampaignIds.has(campaign.id);
                    return (
                      <div key={campaign.id} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Heart className="w-3.5 h-3.5 text-rose-400" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[160px]">
                              {campaign.title}
                            </span>
                            {participated && (
                              <Badge className="text-xs bg-emerald-100 text-emerald-700 border-0">
                                {t("Donated")}
                              </Badge>
                            )}
                          </div>
                          <span className="text-xs text-slate-500">{Math.round(progress)}%</span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                        <p className="text-xs text-slate-500">
                          ₹{collectedAmount.toLocaleString()} / ₹{targetAmount.toLocaleString()}
                        </p>
                      </div>
                    );
                  })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      {/* Everything else, one tap away: profile, totals, the committee, dues, setup */}
      <details className="group rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
          {t("More: my profile, totals and the committee")}
          <span className="text-slate-400 transition group-open:rotate-180">▾</span>
        </summary>
        <div className="space-y-6 p-4 pt-0">
      <div className="flex justify-between items-center">
        {setupCompletedAt && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>
              Setup completed {formatDistanceToNow(parseBackendDate(setupCompletedAt), { addSuffix: true })}
            </span>
          </div>
        )}
        <Button variant="outline" size="sm" onClick={onOpenSetup} className="ml-auto">
          {t("Open Setup Wizard")}
        </Button>
      </div>

      {memberProfile && (
        <Card className="border-0 shadow-sm bg-white dark:bg-slate-900">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                {memberProfile.full_name?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                    {memberProfile.full_name}
                  </h2>
                  <Badge
                    className={`text-xs ${
                      memberProfile.status === "active"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {memberProfile.status === "active" ? "Active member" : memberProfile.status === "inactive" ? "Not active" : memberProfile.status}
                  </Badge>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">
                  {formatMemberId(memberProfile.member_id)}
                </p>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-400">
                  {displayPhone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" />
                      {displayPhone}
                    </div>
                  )}
                  {displayEmail && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5" />
                      {displayEmail}
                    </div>
                  )}
                  {displayCity && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" />
                      {displayCity}
                    </div>
                  )}
                  {memberProfile.join_date && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5" />
                      Joined {formatBusinessDate(memberProfile.join_date, { month: "short", year: "numeric", day: undefined })}
                    </div>
                  )}
                  {displayAddress && (
                    <div className="sm:col-span-2 text-xs text-slate-500">
                      Address: {displayAddress}
                    </div>
                  )}
                </div>
              </div>
              {monthlyAmount > 0 && (
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-slate-500">{t("Monthly Due")}</p>
                  <p className="text-lg font-bold text-emerald-600">₹{monthlyAmount}</p>
                  {memberProfile?.fee_confirmed === false && (
                    <p className="text-xs font-medium text-sky-700">{t("Waiting for the committee to confirm")}</p>
                  )}
                  {dueThroughMonth ? (
                    <p className="text-xs font-medium text-amber-600 mt-1">
                      Due through {format(new Date(`${dueThroughMonth}-01`), "MMM yyyy")}
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-emerald-600 mt-1">{t("Up to date")}</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Contributed"
          value={`₹${totalContributed.toLocaleString()}`}
          subtitle="Approved payments"
          icon={TrendingUp}
          color="emerald"
        />
        <StatsCard
          title="Approved"
          value={approved.length}
          subtitle="Payments approved"
          icon={CheckCircle2}
          color="blue"
        />
        <StatsCard
          title="Pending"
          value={pending.length}
          subtitle="Awaiting approval"
          icon={Clock}
          color="amber"
        />
        <StatsCard
          title="Rejected"
          value={rejected.length}
          subtitle="Need attention"
          icon={XCircle}
          color="rose"
        />
      </div>

      {showCollectionStats && (
        <CollectionStats collectionStats={collectionStats} compact />
      )}

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" />
              {t("Community & Transparency")}
            </CardTitle>
            <Badge className="bg-indigo-100 text-indigo-700 border-0 text-xs">{t("Public Member View")}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-xs text-slate-500">{t("Total Members")}</p>
              <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{communityTotalMembers}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-xs text-slate-500">{t("Active Members")}</p>
              <p className="text-xl font-bold text-emerald-600">{communityActiveMembers}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-xs text-slate-500">{t("Total Collection")}</p>
              <p className="text-xl font-bold text-blue-600">₹{totalCollectionAllTime.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <p className="text-xs text-slate-500">{t("Available Balance")}</p>
              <p className="text-xl font-bold text-violet-600">₹{availableBalance.toLocaleString()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
                <Wallet className="w-4 h-4 text-rose-500" />
                {t("Where Funds Are Spent")}
              </h4>
              {utilizationByCategory.length === 0 ? (
                <p className="text-sm text-slate-500">{t("Spending categories are not available yet.")}</p>
              ) : (
                <div className="space-y-3">
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={utilizationByCategory}
                          dataKey="amount"
                          nameKey="category"
                          cx="50%"
                          cy="47%"
                          outerRadius={78}
                          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                        >
                          {utilizationByCategory.map((item, index) => (
                            <Cell key={`community-spend-${item.category}-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `₹${Number(value || 0).toLocaleString()}`} />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {utilizationByCategory.map((item) => {
                    const percent = totalUtilized > 0 ? Math.round((item.amount / totalUtilized) * 100) : 0;
                    return (
                      <div key={`${item.category}-summary`} className="flex items-center justify-between text-sm">
                        <span className="text-slate-700 dark:text-slate-200">{item.category}</span>
                        <span className="font-medium text-slate-800 dark:text-slate-100">₹{item.amount.toLocaleString()} ({percent}%)</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-amber-500" />
                {t("Recent Utilization Records")}
              </h4>
              <FundUseList records={communityFundRecords} limit={5} />
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{t("Fellow Members")}</h4>
              <Link to={PAGE_PATHS.COMMUNITY}>
                <Button variant="ghost" size="sm" className="text-emerald-600 text-xs h-7 px-2">
                  {t("See all members")}
                  <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {communityMembers.slice(0, 10).map((member) => (
                <div
                  key={member.id || member.member_id || member.email}
                  className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
                >
                  {member.full_name || member.member_code || `Member #${member.id}`}
                </div>
              ))}
              {communityMembers.length === 0 && (
                <Link to={PAGE_PATHS.COMMUNITY} className="text-sm text-emerald-600 hover:underline">
                  {t("View the full member directory →")}
                </Link>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Receipt className="w-4 h-4 text-amber-500" />
              {t("Upcoming Dues")}
            </CardTitle>
            {allDueEntries.length > 0 && (
              <Badge className="bg-amber-100 text-amber-700 border-0">
                Outstanding: ₹{totalOutstanding.toLocaleString()} across {allDueEntries.length} month{allDueEntries.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </div>
          {dueThroughMonth && (
            <p className="text-xs text-slate-500 mt-1">
              Dues pending through {format(new Date(`${dueThroughMonth}-01`), 'MMMM yyyy')}
            </p>
          )}
        </CardHeader>
        <CardContent>
          {allDueEntries.length === 0 ? (
            <div className="flex items-center gap-2 text-emerald-600 text-sm py-3">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium">{t("All payments up to date")}</span>
            </div>
          ) : (
            <div className="space-y-2">
              {allDueEntries.map((challan) => (
                <div
                  key={challan.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {challan.month ? format(new Date(`${challan.month}-01`), 'MMMM yyyy') : '—'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {challan.isMissing ? 'Not yet created' : (challan.challan_number || `#${challan.id}`)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-amber-700">₹{(challan.amount || 0).toLocaleString()}</span>
                    <Badge className="text-xs bg-amber-100 text-amber-700 border-0">
                      {challan.isMissing ? 'Due' : 'Pending'}
                    </Badge>
                    <button
                      onClick={() =>
                        navigate(
                          challan.isMissing
                            ? `${PAGE_PATHS.CHALLANS}?month=${challan.month}`
                            : `${PAGE_PATHS.CHALLANS}?challan=${challan.id}`
                        )
                      }
                      className="text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      {t("Pay Now")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

        </div>
      </details>
    </div>
  );
}