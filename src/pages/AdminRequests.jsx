import React, { useEffect, useRef, useState } from "react";
import { doneByText } from "@/components/common/DoneBy";
import { useSearchParams } from "react-router-dom";
import { useDeepLink } from "@/lib/useDeepLink";
import { formatMemberId, sanitizeShareUrl } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { charityClient } from "@/api/charityClient";
import { queryKeys } from "@/lib/queryKeys";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Inbox, KeyRound, MessageCircle, CheckCircle2, Receipt, UserCheck, UserPlus, Trash2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import MemberActivationsPanel, { ACTIVATIONS_QUERY_KEY } from "@/components/admin/MemberActivationsPanel";
import MembershipApplicationsPanel, { APPLICATIONS_QUERY_KEY } from "@/components/admin/MembershipApplicationsPanel";
import { format } from "@/lib/dateTime";
import { useMemo } from "react";
import { emitNotificationsChanged } from "@/lib/notificationState";
import ApprovePaymentDialog, { toApprovalPayment } from "@/components/challans/ApprovePaymentDialog";

const typeLabel = {
  monthly_amount_change: "Monthly Change",
  profile_update: "Profile Update",
  complaint: "Complaint",
  suggestion: "Suggestion",
  general: "General",
};

const getRequestLabel = (request) => {
  if (request.request_type === "profile_update") {
    try {
      const changes = typeof request.requested_changes === "string"
        ? JSON.parse(request.requested_changes)
        : request.requested_changes;
      if (changes?.username) return "Username Change";
    } catch {}
  }
  return typeLabel[request.request_type] || request.request_type;
};

const CHANGE_FIELD_LABELS = {
  full_name: "Full name",
  username: "Username",
  email: "Email",
  phone: "Phone",
  address: "Address",
  date_of_birth: "Date of birth",
  monthly_amount: "Monthly amount",
};

const parseChanges = (raw) => {
  try {
    const value = typeof raw === "string" ? JSON.parse(raw || "{}") : raw;
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
};

const fieldLabel = (key) =>
  CHANGE_FIELD_LABELS[key] || key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

function RequestedChanges({ raw }) {
  const changes = parseChanges(raw);
  const hasAvatar = Object.prototype.hasOwnProperty.call(changes, "avatar_url");
  const otherEntries = Object.entries(changes).filter(([key]) => key !== "avatar_url");

  if (!hasAvatar && otherEntries.length === 0) {
    return <p className="text-sm text-slate-500">No changes listed.</p>;
  }

  return (
    <div className="space-y-3">
      {hasAvatar && (
        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">New profile photo</p>
          {changes.avatar_url ? (
            <a href={changes.avatar_url} target="_blank" rel="noopener noreferrer" className="block w-fit mx-auto sm:mx-0">
              <img
                src={changes.avatar_url}
                alt="Requested profile photo"
                className="w-32 h-32 sm:w-28 sm:h-28 rounded-full object-cover border border-slate-200"
              />
              <span className="mt-1 block text-center text-xs text-emerald-700">Tap to view full size</span>
            </a>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-300">Remove the current profile photo.</p>
          )}
        </div>
      )}
      {otherEntries.length > 0 && (
        <dl className="divide-y rounded-lg border">
          {otherEntries.map(([key, value]) => (
            <div key={key} className="px-3 py-2">
              <dt className="text-xs text-slate-500">{fieldLabel(key)}</dt>
              <dd className="text-sm font-medium text-slate-800 dark:text-slate-100 break-words">
                {value === null || value === "" ? <span className="italic text-slate-500">(remove)</span> : String(value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

const REQUEST_DEEP_LINK_PARAMS = ["request"];

export default function AdminRequests() {
  const [linkParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => {
    const tab = linkParams.get("tab");
    return ["password", "challans", "activations", "applications"].includes(tab) ? tab : "member";
  }); // "member" | "password" | "challans" | "activations" | "applications"
  const [status, setStatus] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [requestType, setRequestType] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const pageSize = 20;

  // Bulk selection state (Member Requests tab)
  const [selectedRequestIds, setSelectedRequestIds] = useState([]);
  const [bulkRejectOpen, setBulkRejectOpen] = useState(false);
  const [bulkRejectReason, setBulkRejectReason] = useState("");

  // Password reset state
  const [prStatus, setPrStatus] = useState("pending");
  const [prReviewOpen, setPrReviewOpen] = useState(false);
  const [selectedPrRequest, setSelectedPrRequest] = useState(null);
  const [prAdminNotes, setPrAdminNotes] = useState("");
  const [prRejectionReason, setPrRejectionReason] = useState("");
  const [prApprovedResult, setPrApprovedResult] = useState(null); // holds approval response for WhatsApp share

  // Pending challans (individual + bulk) state
  const [challanReviewOpen, setChallanReviewOpen] = useState(false);
  const [selectedChallanItem, setSelectedChallanItem] = useState(null);
  const [challanRejectReason, setChallanRejectReason] = useState("");

  // Sanitise any backend-generated URL that may contain a localhost origin
  const fixWhatsAppUrl = sanitizeShareUrl;

  const queryClient = useQueryClient();
  const { toast } = useToast();


  const { data: user } = useQuery({
    queryKey: ["auth", "me", "admin-requests"],
    queryFn: () => charityClient.auth.me(),
  });

  const isAdmin = user?.role === "admin" || user?.role === "superadmin";

  // On phones the tab bar scrolls sideways; keep the selected tab in view.
  const tabBarRef = useRef(null);
  useEffect(() => {
    const el = tabBarRef.current?.querySelector(`[data-tab="${activeTab}"]`);
    el?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [activeTab, isAdmin]);
  const OWN_REQUEST_LABEL = "Your request — another admin will review";
  const OWN_PAYMENT_LABEL = "Your payment — another admin will review";
  const MIN_REASON_LENGTH = 10;
  const isOwnUser = (id) => id != null && user?.id != null && Number(id) === Number(user.id);
  const { data: requestPage = { items: [], total: 0, skip: 0, limit: pageSize }, isLoading } = useQuery({
    queryKey: queryKeys.requests.all({ status, requestType, search, currentPage, pageSize }),
    queryFn: () =>
      charityClient.requests.adminList({
        ...(status !== "all" ? { status } : {}),
        ...(requestType !== "all" ? { request_type: requestType } : {}),
        skip: (currentPage - 1) * pageSize,
        limit: pageSize,
      }),
    enabled: isAdmin && activeTab === "member",
  });

  // Password reset requests query
  const { data: prRequests = [], isLoading: prLoading } = useQuery({
    queryKey: ["admin", "password-reset-requests", prStatus],
    queryFn: () => charityClient.admin.listPasswordResetRequests(
      prStatus !== "all" ? { status: prStatus } : {}
    ),
    enabled: isAdmin && activeTab === "password",
  });

  // Pending member activations, for the tab badge (the panel loads its own list).
  const { data: activationCounts } = useQuery({
    queryKey: [...ACTIVATIONS_QUERY_KEY, "pending-count"],
    queryFn: () => charityClient.memberActivations.list({ status: "pending", limit: 1 }),
    enabled: isAdmin,
  });
  const pendingActivationCount = Number(activationCounts?.pending_total || 0);
  const { data: applicationCounts } = useQuery({
    queryKey: [...APPLICATIONS_QUERY_KEY, "pending-count"],
    queryFn: () => charityClient.membershipApplications.list({ status: "pending", limit: 1 }),
    enabled: isAdmin,
  });
  const pendingApplicationCount = Number(applicationCounts?.pending_total || 0);

  // Pending challans queries (individual + bulk groups awaiting review)
  const { data: pendingChallanPage = { items: [], total: 0 }, isLoading: pendingChallansLoading } = useQuery({
    queryKey: ["admin", "pending-challans"],
    queryFn: () => charityClient.challans.listPaginated({ status: "pending", submitted: true, skip: 0, limit: 100 }),
    enabled: isAdmin && activeTab === "challans",
  });

  const { data: pendingBulkPage = { pending: 0, bulk_operations: [] }, isLoading: pendingBulkLoading } = useQuery({
    queryKey: ["admin", "pending-bulk"],
    queryFn: () => charityClient.bulkOperations.listPending(),
    enabled: isAdmin && activeTab === "challans",
  });

  const pendingChallanItems = useMemo(() => {
    // Months of a bulk payment (several months, one proof) are reviewed together as the bulk
    // item below, never one by one: approving one month alone left the bulk payment waiting.
    const individual = (pendingChallanPage.items || [])
      .filter((c) => !c.bulk_group_id)
      .map((c) => ({ ...c, is_bulk_group: false, key: `c-${c.id}` }));
    const bulk = (pendingBulkPage.bulk_operations || [])
      .filter((b) => ["pending", "pending_approval"].includes(String(b.status || "").toLowerCase()))
      .map((b) => ({ ...b, is_bulk_group: true, key: `b-${b.bulk_group_id}` }));
    return [...bulk, ...individual].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
  }, [pendingChallanPage.items, pendingBulkPage.bulk_operations]);

  // Bulk months are counted once, as their bulk payment.
  const bulkMonthsOnPage = (pendingChallanPage.items || []).filter((c) => c.bulk_group_id).length;
  const pendingChallanCount = Math.max(0, Number(pendingChallanPage.total || 0) - bulkMonthsOnPage)
    + Number(pendingBulkPage.pending || 0);

  const invalidatePendingChallans = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "pending-challans"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "pending-bulk"] });
  };

  // Approving opens the bank check screen (date, reference, amount received).
  const [approvalPayment, setApprovalPayment] = useState(null);

  const rejectChallanMutation = useMutation({
    mutationFn: ({ item, reason }) =>
      item.is_bulk_group
        ? charityClient.bulkOperations.reject(item.bulk_group_id, { reason, action: "reject" })
        : charityClient.challans.reject(item.id, { rejection_reason: reason }),
    onSuccess: () => {
      invalidatePendingChallans();
      emitNotificationsChanged('updated');
      toast({ title: "Challan rejected." });
      setChallanReviewOpen(false);
      setSelectedChallanItem(null);
      setChallanRejectReason("");
    },
    onError: (error) => {
      toast({ title: "Rejection failed", description: error?.message || "Please try again.", variant: "destructive" });
    },
  });

  const handleApproveChallanItem = (item) => setApprovalPayment(toApprovalPayment(item));

  const approveMutation = useMutation({
    mutationFn: ({ requestId, notes }) => charityClient.requests.approve(requestId, notes),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
      emitNotificationsChanged('updated');
      toast({ title: "Request approved", description: "Member has been notified." });
      setReviewOpen(false);
      setSelectedRequest(null);
      setAdminNotes("");
      setRejectionReason("");
    },
    onError: (error) => {
      toast({
        title: "Approval failed",
        description: error?.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ requestId, reason, notes }) => charityClient.requests.reject(requestId, reason, notes),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
      emitNotificationsChanged('updated');
      toast({ title: "Request rejected", description: "Member has been notified." });
      setReviewOpen(false);
      setSelectedRequest(null);
      setAdminNotes("");
      setRejectionReason("");
    },
    onError: (error) => {
      toast({
        title: "Rejection failed",
        description: error?.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const prApproveMutation = useMutation({
    mutationFn: ({ id, notes }) => charityClient.admin.approvePasswordReset(id, notes),
    onSuccess: (data) => {
      // Show WhatsApp share dialog FIRST, then refresh list in background
      setPrApprovedResult(data);
      queryClient.invalidateQueries({ queryKey: ["admin", "password-reset-requests"] });
      emitNotificationsChanged('updated');
    },
    onError: (error) => {
      toast({ title: "Approval failed", description: error?.message || "Please try again.", variant: "destructive" });
    },
  });

  const prRejectMutation = useMutation({
    mutationFn: ({ id, reason, notes }) => charityClient.admin.rejectPasswordReset(id, reason, notes),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "password-reset-requests"] });
      emitNotificationsChanged('updated');
      toast({ title: "Reset request rejected." });
      setPrReviewOpen(false);
      setSelectedPrRequest(null);
      setPrRejectionReason("");
      setPrAdminNotes("");
    },
    onError: (error) => {
      toast({ title: "Rejection failed", description: error?.message || "Please try again.", variant: "destructive" });
    },
  });

  const filteredItems = useMemo(() => {
    if (!search.trim()) return requestPage.items;
    const term = search.trim().toLowerCase();
    return requestPage.items.filter((request) => {
      return (
        String(request?.member_name || "").toLowerCase().includes(term) ||
        String(request?.member_code || "").toLowerCase().includes(term) ||
        String(request?.subject || "").toLowerCase().includes(term) ||
        String(request?.message || "").toLowerCase().includes(term)
      );
    });
  }, [requestPage.items, search]);

  const selectablePendingIds = useMemo(
    () => filteredItems.filter((request) => request.status === "pending" && !isOwnUser(request.user_id)).map((request) => request.id),
    [filteredItems, user?.id]
  );
  const allPendingSelected = selectablePendingIds.length > 0 && selectedRequestIds.length === selectablePendingIds.length;

  const toggleRequestSelected = (requestId) => {
    setSelectedRequestIds((prev) =>
      prev.includes(requestId) ? prev.filter((id) => id !== requestId) : [...prev, requestId]
    );
  };

  const toggleSelectAllPending = () => {
    setSelectedRequestIds(allPendingSelected ? [] : selectablePendingIds);
  };

  const clearSelection = () => setSelectedRequestIds([]);

  const bulkApproveMutation = useMutation({
    mutationFn: (ids) => Promise.all(ids.map((id) => charityClient.requests.approve(id, ""))),
    onSuccess: async (_data, ids) => {
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
      emitNotificationsChanged('updated');
      toast({ title: `${ids.length} request(s) approved`, description: "Members have been notified." });
      clearSelection();
    },
    onError: (error) => {
      toast({ title: "Bulk approval failed", description: error?.message || "Please try again.", variant: "destructive" });
    },
  });

  const bulkRejectMutation = useMutation({
    mutationFn: ({ ids, reason }) => Promise.all(ids.map((id) => charityClient.requests.reject(id, reason, ""))),
    onSuccess: async (_data, { ids }) => {
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
      emitNotificationsChanged('updated');
      toast({ title: `${ids.length} request(s) rejected`, description: "Members have been notified." });
      clearSelection();
      setBulkRejectOpen(false);
      setBulkRejectReason("");
    },
    onError: (error) => {
      toast({ title: "Bulk rejection failed", description: error?.message || "Please try again.", variant: "destructive" });
    },
  });

  // Password reset requests: pending or rejected ones can be deleted 7 days after they were sent.
  const [prDeleteTarget, setPrDeleteTarget] = useState(null);
  const prDeleteMutation = useMutation({
    mutationFn: (req) => charityClient.admin.deletePasswordReset(req.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "password-reset-requests"] });
      setPrDeleteTarget(null);
      toast({ title: "Password reset request deleted" });
    },
    onError: (error) => toast({ title: "Could not delete", description: error?.message || "Please try again.", variant: "destructive" }),
  });

  // Pending or rejected requests (not amount changes or account closures) after 7 days.
  const deleteMutation = useMutation({
    mutationFn: (request) => charityClient.requests.cancel(request.id),
    onSuccess: async (_data, request) => {
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
      emitNotificationsChanged('updated');
      setSelectedRequestIds((prev) => prev.filter((id) => id !== request.id));
      setDeleteTarget(null);
      toast({
        title: "Request deleted",
        description: request.status === "pending" ? "The member was told it was closed." : undefined,
      });
    },
    onError: (error) => {
      toast({ title: "Could not delete", description: error?.message || "Please try again.", variant: "destructive" });
    },
  });

  // The activations tab handles its own ?request= deep links.
  useDeepLink({ params: REQUEST_DEEP_LINK_PARAMS, ready: activeTab !== "activations" && activeTab !== "applications" && !isLoading && !prLoading });

  if (!isAdmin) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="py-12 text-center text-slate-500">Admin access required.</CardContent>
      </Card>
    );
  }

  const totalPages = Math.max(1, Math.ceil(Number(requestPage.total || 0) / pageSize));
  const pendingCount = requestPage.items.filter((request) => request.status === "pending").length;
  const approvedCount = requestPage.items.filter((request) => request.status === "approved").length;
  const rejectedCount = requestPage.items.filter((request) => request.status === "rejected").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Requests</h1>
        <p className="text-slate-500">Review member requests, password resets, payments and account activations.</p>
      </div>

      {/* Tab switcher */}
      <div
        ref={tabBarRef}
        className="-mx-4 flex gap-1 overflow-x-auto border-b border-slate-200 px-4 sm:mx-0 sm:gap-2 sm:px-0 [&>button]:shrink-0 [&>button]:whitespace-nowrap [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: "none" }}
      >
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "member" ? "border-emerald-600 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          data-tab="member"
          onClick={() => setActiveTab("member")}
        >
          Member Requests
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === "password" ? "border-emerald-600 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          data-tab="password"
          onClick={() => setActiveTab("password")}
        >
          <KeyRound className="w-3.5 h-3.5" />
          Password Resets
          {prRequests.filter(r => r.status === "pending").length > 0 && (
            <span className="ml-1 inline-flex items-center justify-center rounded-full bg-amber-500 text-white text-xs w-5 h-5">
              {prRequests.filter(r => r.status === "pending").length}
            </span>
          )}
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === "challans" ? "border-emerald-600 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          data-tab="challans"
          onClick={() => setActiveTab("challans")}
        >
          <Receipt className="w-3.5 h-3.5" />
          Pending Challans
          {pendingChallanCount > 0 && (
            <span className="ml-1 inline-flex items-center justify-center rounded-full bg-amber-500 text-white text-xs w-5 h-5">
              {pendingChallanCount}
            </span>
          )}
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === "activations" ? "border-emerald-600 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          data-tab="activations"
          onClick={() => setActiveTab("activations")}
        >
          <UserCheck className="w-3.5 h-3.5" />
          Member Activations
          {pendingActivationCount > 0 && (
            <span className="ml-1 inline-flex items-center justify-center rounded-full bg-amber-500 text-white text-xs min-w-5 h-5 px-1">
              {pendingActivationCount}
            </span>
          )}
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === "applications" ? "border-emerald-600 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          data-tab="applications"
          onClick={() => setActiveTab("applications")}
        >
          <UserPlus className="w-3.5 h-3.5" />
          Membership Applications
          {pendingApplicationCount > 0 && (
            <span className="ml-1 inline-flex items-center justify-center rounded-full bg-amber-500 text-white text-xs min-w-5 h-5 px-1">
              {pendingApplicationCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === "activations" && <MemberActivationsPanel enabled={isAdmin} />}
      {activeTab === "applications" && <MembershipApplicationsPanel enabled={isAdmin} />}

      {/* ── Member Requests tab ── */}
      {activeTab === "member" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-0 shadow-sm"><CardContent className="p-4"><p className="text-xs text-slate-500">Pending</p><p className="text-2xl font-bold text-amber-700">{pendingCount}</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="p-4"><p className="text-xs text-slate-500">Approved</p><p className="text-2xl font-bold text-emerald-700">{approvedCount}</p></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="p-4"><p className="text-xs text-slate-500">Rejected</p><p className="text-2xl font-bold text-rose-700">{rejectedCount}</p></CardContent></Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Input placeholder="Search member/subject..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <Select value={requestType} onValueChange={setRequestType}>
              <SelectTrigger><SelectValue placeholder="All types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="monthly_amount_change">Monthly Change</SelectItem>
                <SelectItem value="profile_update">Profile Update</SelectItem>
                <SelectItem value="complaint">Complaint</SelectItem>
                <SelectItem value="suggestion">Suggestion</SelectItem>
                <SelectItem value="general">General</SelectItem>
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue placeholder="All status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <Card className="border-0 shadow-sm"><CardContent className="py-12 text-center text-slate-500">Loading requests...</CardContent></Card>
          ) : filteredItems.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center text-slate-500">
                <Inbox className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                No requests found.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {selectablePendingIds.length > 0 && (
                <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={allPendingSelected} onChange={toggleSelectAllPending} />
                    Select all pending ({selectablePendingIds.length})
                  </label>
                  {selectedRequestIds.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-500">{selectedRequestIds.length} selected</span>
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700"
                        disabled={bulkApproveMutation.isPending}
                        onClick={() => bulkApproveMutation.mutate(selectedRequestIds)}
                      >
                        {bulkApproveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Approve Selected"}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setBulkRejectOpen(true)}
                      >
                        Reject Selected
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {filteredItems.map((request) => (
                <Card key={request.id} data-deeplink={`request-${request.id}`} className="border-0 shadow-sm transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        {request.status === "pending" && !isOwnUser(request.user_id) && (
                          <input
                            type="checkbox"
                            className="mt-1.5 shrink-0"
                            checked={selectedRequestIds.includes(request.id)}
                            onChange={() => toggleRequestSelected(request.id)}
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-slate-900">{request.member_name || "Member"}</p>
                            {request.member_code && <Badge variant="outline">{formatMemberId(request.member_code)}</Badge>}
                            <Badge variant="outline">{getRequestLabel(request)}</Badge>
                            <Badge className={request.status === "pending" ? "bg-amber-100 text-amber-700" : request.status === "approved" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}>{request.status}</Badge>
                          </div>
                          <p className="mt-1 text-sm font-medium text-slate-800">{request.subject || "Request"}</p>
                          <p className="text-sm text-slate-600 line-clamp-2">{request.message}</p>
                          <p className="mt-1 text-xs text-slate-500">{format(new Date(request.created_at), "MMM d, yyyy 'at' h:mm a")}</p>
                          {request.status === "pending" && isOwnUser(request.user_id) && (
                            <p className="mt-1 text-xs text-slate-500 italic">{OWN_REQUEST_LABEL}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {request.admin_can_delete && !isOwnUser(request.user_id) && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-400 hover:text-rose-600"
                            title="Delete request"
                            aria-label="Delete request"
                            onClick={() => setDeleteTarget(request)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => { setSelectedRequest(request); setReviewOpen(true); }}
                        >
                          {request.status === "pending" && !isOwnUser(request.user_id) ? "Review" : "View"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="flex items-center justify-between pt-2">
                <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage <= 1}>Previous</Button>
                <span className="text-xs text-slate-500">Page {currentPage} of {totalPages}</span>
                <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !deleteMutation.isPending) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this request?</AlertDialogTitle>
            <AlertDialogDescription>
              "{deleteTarget?.subject || "Request"}" from {deleteTarget?.member_name || "the member"} will be removed for good.
              {deleteTarget?.status === "pending" && " The member gets a notification that it was closed without a change."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Keep</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700"
              disabled={deleteMutation.isPending}
              onClick={(e) => { e.preventDefault(); deleteMutation.mutate(deleteTarget); }}
            >
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(prDeleteTarget)} onOpenChange={(open) => { if (!open && !prDeleteMutation.isPending) setPrDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this password reset request?</AlertDialogTitle>
            <AlertDialogDescription>
              The {prDeleteTarget?.status} request from {prDeleteTarget?.user_full_name || prDeleteTarget?.user_username || prDeleteTarget?.identifier} will be removed for good.
              It is noted in the Audit Log. If they still need help, they can ask again from Forgot password.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={prDeleteMutation.isPending}>Keep</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700"
              disabled={prDeleteMutation.isPending}
              onClick={(e) => { e.preventDefault(); prDeleteMutation.mutate(prDeleteTarget); }}
            >
              {prDeleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Password Reset Requests tab ── */}
      {activeTab === "password" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Select value={prStatus} onValueChange={setPrStatus}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Filter status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="used">Used</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {prLoading ? (
            <Card className="border-0 shadow-sm"><CardContent className="py-12 text-center text-slate-500">Loading...</CardContent></Card>
          ) : prRequests.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center text-slate-500">
                <KeyRound className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                No password reset requests.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {prRequests.map((req) => (
                <Card key={req.id} data-deeplink={`request-${req.id}`} className="border-0 shadow-sm transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-slate-900">
                            {req.user_full_name || req.user_username || req.identifier}
                          </p>
                          {req.user_username && <Badge variant="outline">@{req.user_username}</Badge>}
                          <Badge className={req.status === "pending" ? "bg-amber-100 text-amber-700" : req.status === "approved" ? "bg-emerald-100 text-emerald-700" : req.status === "used" ? "bg-blue-100 text-blue-700" : "bg-rose-100 text-rose-700"}>
                            {req.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-500">Identifier: {req.identifier}</p>
                        {req.user_phone && <p className="text-sm text-slate-500">Phone: {req.user_phone}</p>}
                        {req.user_email && <p className="text-sm text-slate-500">Email: {req.user_email}</p>}
                        <p className="text-xs text-slate-400">{format(new Date(req.created_at), "MMM d, yyyy 'at' h:mm a")}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        {req.status === "pending" && isOwnUser(req.user_id) && (
                          <p className="text-xs text-slate-500 italic">{OWN_REQUEST_LABEL}</p>
                        )}
                        {req.status === "pending" && !isOwnUser(req.user_id) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => { setSelectedPrRequest(req); setPrReviewOpen(true); }}
                          >
                            Review
                          </Button>
                        )}
                        {req.can_delete && !isOwnUser(req.user_id) && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-400 hover:text-rose-600"
                            title="Delete request"
                            aria-label="Delete request"
                            onClick={() => setPrDeleteTarget(req)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                        {req.status === "approved" && req.whatsapp_chat_url && (
                          <a
                            href={fixWhatsAppUrl(req.whatsapp_chat_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-md bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Open Chat
                          </a>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Pending Challans tab (individual + bulk groups) ── */}
      {activeTab === "challans" && (
        <div className="space-y-6">
          {(pendingChallansLoading || pendingBulkLoading) ? (
            <Card className="border-0 shadow-sm"><CardContent className="py-12 text-center text-slate-500">Loading pending challans...</CardContent></Card>
          ) : pendingChallanItems.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center text-slate-500">
                <Receipt className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                No challans awaiting review.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingChallanItems.map((item) => {
                const ownItem = isOwnUser(item.member_user_id);
                return (
                <Card key={item.key} className="border-0 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-slate-900">{item.member_name || "Member"}</p>
                          {item.member_code && <Badge variant="outline">{formatMemberId(item.member_code)}</Badge>}
                          {item.is_bulk_group ? (
                            <Badge className="bg-sky-100 text-sky-700">Bulk · {item.months_count} months</Badge>
                          ) : (
                            <Badge variant="outline">{item.month || item.type}</Badge>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-slate-800">
                          Rs {Number(item.total_amount ?? item.amount ?? 0).toLocaleString()}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">{format(new Date(item.created_at), "MMM d, yyyy 'at' h:mm a")}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        {ownItem ? (
                          <p className="text-xs text-slate-500 italic">{OWN_PAYMENT_LABEL}</p>
                        ) : (
                          <>
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => handleApproveChallanItem(item)}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => { setSelectedChallanItem(item); setChallanReviewOpen(true); }}
                        >
                          Reject
                        </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Member request review dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Request Review</DialogTitle>
          </DialogHeader>

          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="min-w-0"><p className="text-slate-500">Member</p><p className="font-medium break-words">{selectedRequest.member_name} ({formatMemberId(selectedRequest.member_code)})</p></div>
                <div className="min-w-0"><p className="text-slate-500">Type</p><p className="font-medium">{getRequestLabel(selectedRequest)}</p></div>
              </div>

              {selectedRequest.request_type === "monthly_amount_change" && (
                <div className="rounded-md border p-3 text-sm space-y-1">
                  <p>Current monthly amount: Rs {Number(selectedRequest.current_amount || 0).toLocaleString()}</p>
                  <p>Requested amount: Rs {Number(selectedRequest.requested_amount || 0).toLocaleString()}</p>
                </div>
              )}

              {selectedRequest.request_type === "profile_update" && (
                <div className="rounded-md border p-3 text-sm">
                  <p className="font-medium text-slate-800 mb-2">Requested changes</p>
                  <RequestedChanges raw={selectedRequest.requested_changes} />
                </div>
              )}

              <div className="rounded-md border p-3 text-sm">
                <p className="font-medium text-slate-800 mb-1">Member message</p>
                <p className="text-slate-700 whitespace-pre-wrap break-words">{selectedRequest.message}</p>
              </div>

              {selectedRequest.status === "pending" && !isOwnUser(selectedRequest.user_id) ? (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Admin notes (optional)</label>
                    <Textarea value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} rows={3} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Rejection reason (required for reject)</label>
                    <Textarea value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} rows={3} />
                  </div>
                  <div className="flex gap-3 sticky bottom-0 -mx-6 -mb-6 px-6 py-3 bg-background border-t">
                    <Button
                      variant="destructive"
                      className="flex-1"
                      disabled={rejectMutation.isPending || !rejectionReason.trim()}
                      onClick={() => rejectMutation.mutate({ requestId: selectedRequest.id, reason: rejectionReason, notes: adminNotes })}
                    >
                      {rejectMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject"}
                    </Button>
                    <Button
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      disabled={approveMutation.isPending}
                      onClick={() => approveMutation.mutate({ requestId: selectedRequest.id, notes: adminNotes })}
                    >
                      {approveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Approve"}
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-sm text-slate-600 rounded-md border p-3">
                  Status: <strong>{selectedRequest.status}</strong>
                  {selectedRequest.resolved_by && (
                    <span className="block text-xs text-slate-500">
                      {doneByText(selectedRequest.status === "rejected" ? "Rejected" : "Approved", selectedRequest.resolved_by, selectedRequest.resolved_at)}
                    </span>
                  )}
                  {selectedRequest.status === "pending" && <p className="mt-2 italic">{OWN_REQUEST_LABEL}</p>}
                  {selectedRequest.admin_notes && <p className="mt-2">Admin notes: {selectedRequest.admin_notes}</p>}
                  {selectedRequest.rejection_reason && <p className="mt-2">Reason: {selectedRequest.rejection_reason}</p>}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Password reset review dialog */}
      <Dialog
        open={prReviewOpen}
        onOpenChange={(open) => {
          if (!open) {
            setPrReviewOpen(false);
            setSelectedPrRequest(null);
            setPrAdminNotes("");
            setPrRejectionReason("");
            setPrApprovedResult(null);
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Password Reset Request</DialogTitle>
          </DialogHeader>

          {/* ── Post-approval: WhatsApp share state ── */}
          {prApprovedResult ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 rounded-md bg-emerald-50 border border-emerald-200 p-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-emerald-800">Request approved!</p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Send the reset link to{" "}
                    <strong>{prApprovedResult.user_full_name || prApprovedResult.user_username || prApprovedResult.identifier}</strong>{" "}
                    via WhatsApp.
                  </p>
                </div>
              </div>

              {prApprovedResult.whatsapp_chat_url ? (
                <a
                  href={fixWhatsAppUrl(prApprovedResult.whatsapp_chat_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Reset Link via WhatsApp
                </a>
              ) : (
                <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
                  No phone number on file — copy the reset link manually from admin logs.
                </div>
              )}

              <p className="text-xs text-slate-400 text-center">
                Clicking the button opens WhatsApp with a pre-filled message containing the reset link.
              </p>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setPrReviewOpen(false);
                  setSelectedPrRequest(null);
                  setPrAdminNotes("");
                  setPrRejectionReason("");
                  setPrApprovedResult(null);
                }}
              >
                Done
              </Button>
            </div>
          ) : (
            /* ── Normal review state ── */
            selectedPrRequest && (
              <div className="space-y-4">
                <div className="rounded-md border p-3 text-sm space-y-1">
                  <p><span className="text-slate-500">Name:</span> {selectedPrRequest.user_full_name || "—"}</p>
                  <p><span className="text-slate-500">Username:</span> {selectedPrRequest.user_username ? `@${selectedPrRequest.user_username}` : "—"}</p>
                  <p><span className="text-slate-500">Phone:</span> {selectedPrRequest.user_phone || "—"}</p>
                  <p><span className="text-slate-500">Email:</span> {selectedPrRequest.user_email || "—"}</p>
                  <p><span className="text-slate-500">Identifier submitted:</span> {selectedPrRequest.identifier}</p>
                </div>

                {!selectedPrRequest.user_id && (
                  <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
                    Warning: No matching account found for this identifier. Approval is not possible.
                  </div>
                )}

                {selectedPrRequest.user_id && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Admin notes (optional)</label>
                      <Textarea value={prAdminNotes} onChange={(e) => setPrAdminNotes(e.target.value)} rows={2} placeholder="Internal notes..." />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Rejection reason (required to reject)</label>
                      <Textarea value={prRejectionReason} onChange={(e) => setPrRejectionReason(e.target.value)} rows={2} placeholder="Reason for rejection..." />
                    </div>
                    <div className="flex gap-3">
                      <Button
                        variant="destructive"
                        className="flex-1"
                        disabled={prRejectMutation.isPending || !prRejectionReason.trim()}
                        onClick={() => prRejectMutation.mutate({ id: selectedPrRequest.id, reason: prRejectionReason, notes: prAdminNotes })}
                      >
                        {prRejectMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject"}
                      </Button>
                      <Button
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                        disabled={prApproveMutation.isPending}
                        onClick={() => prApproveMutation.mutate({ id: selectedPrRequest.id, notes: prAdminNotes })}
                      >
                        {prApproveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Approve & Get Link"}
                      </Button>
                    </div>
                    <p className="text-xs text-slate-400 text-center">
                      Approving will generate a reset link. You can then send it to the member via WhatsApp.
                    </p>
                  </>
                )}
              </div>
            )
          )}
        </DialogContent>
      </Dialog>

      {/* Pending challan reject dialog */}
      <Dialog
        open={challanReviewOpen}
        onOpenChange={(open) => {
          if (!open) {
            setChallanReviewOpen(false);
            setSelectedChallanItem(null);
            setChallanRejectReason("");
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Reject Challan</DialogTitle>
          </DialogHeader>

          {selectedChallanItem && (
            <div className="space-y-4">
              <div className="rounded-md border p-3 text-sm space-y-1">
                <p><span className="text-slate-500">Member:</span> {selectedChallanItem.member_name || "—"}</p>
                <p><span className="text-slate-500">Amount:</span> Rs {Number(selectedChallanItem.total_amount ?? selectedChallanItem.amount ?? 0).toLocaleString()}</p>
                {selectedChallanItem.is_bulk_group && (
                  <p><span className="text-slate-500">Months:</span> {(selectedChallanItem.months || []).join(", ")}</p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Rejection reason (required)</label>
                <Textarea value={challanRejectReason} onChange={(e) => setChallanRejectReason(e.target.value)} rows={3} />
                <p className={`text-xs ${challanRejectReason.trim().length < MIN_REASON_LENGTH ? "text-rose-600" : "text-slate-500"}`}>{challanRejectReason.trim().length}/{MIN_REASON_LENGTH} characters minimum</p>
              </div>
              <Button
                variant="destructive"
                className="w-full"
                disabled={rejectChallanMutation.isPending || challanRejectReason.trim().length < MIN_REASON_LENGTH}
                onClick={() => rejectChallanMutation.mutate({ item: selectedChallanItem, reason: challanRejectReason })}
              >
                {rejectChallanMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject Challan"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Bulk reject dialog (Member Requests tab) */}
      <Dialog
        open={bulkRejectOpen}
        onOpenChange={(open) => {
          if (!open) {
            setBulkRejectOpen(false);
            setBulkRejectReason("");
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Reject {selectedRequestIds.length} Request(s)</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-sm text-slate-600">This reason will be sent to all selected members.</p>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Rejection reason (required)</label>
              <Textarea value={bulkRejectReason} onChange={(e) => setBulkRejectReason(e.target.value)} rows={3} />
            </div>
            <Button
              variant="destructive"
              className="w-full"
              disabled={bulkRejectMutation.isPending || !bulkRejectReason.trim()}
              onClick={() => bulkRejectMutation.mutate({ ids: selectedRequestIds, reason: bulkRejectReason })}
            >
              {bulkRejectMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Reject Selected"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <ApprovePaymentDialog
        payment={approvalPayment}
        onOpenChange={(open) => { if (!open) setApprovalPayment(null); }}
        onApproved={() => { invalidatePendingChallans(); emitNotificationsChanged("updated"); }}
      />
    </div>
  );
}
