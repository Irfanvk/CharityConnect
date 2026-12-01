import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Receipt, Search, UserRound } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatMonth } from "@/lib/challanStatus";
import MemberQuickCard from "@/components/members/MemberQuickCard";

/* One search box for staff: name, member ID, phone, payment number, bank reference (UTR). */

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const STATUS = { approved: "Approved", pending: "Waiting", generated: "Not paid yet", rejected: "Rejected" };

export default function GlobalSearch({ open, onOpenChange }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [cardFor, setCardFor] = useState(null);
  useEffect(() => { const t = setTimeout(() => setTerm(q.trim()), 300); return () => clearTimeout(t); }, [q]);
  useEffect(() => { if (!open) { setQ(""); setTerm(""); } }, [open]);

  const { data, isFetching } = useQuery({
    queryKey: ["admin", "search", term],
    enabled: open && term.length >= 2,
    queryFn: () => charityClient.admin.search(term),
    staleTime: 15 * 1000,
  });
  const members = data?.members || [];
  const payments = data?.payments || [];

  const openPayment = (p) => {
    onOpenChange(false);
    navigate(p.bulk_group_id ? `/Challans?bulk=${encodeURIComponent(p.bulk_group_id)}` : `/Challans?challan=${p.id}`);
  };

  return (
    <>
      <Dialog open={open && !cardFor} onOpenChange={onOpenChange}>
        <DialogContent className="top-[10%] max-w-lg translate-y-0">
          <DialogHeader>
            <DialogTitle className="sr-only">Search</DialogTitle>
            <DialogDescription className="sr-only">Find a member or a payment</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} className="h-12 pl-10 text-base"
              placeholder="Name, MEM-0012, phone, PG-2026-0042 or UTR" />
          </div>
          {term.length < 2 ? (
            <p className="text-sm text-slate-500">Type at least 2 letters or numbers.</p>
          ) : isFetching && !data ? (
            <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Searching…</p>
          ) : members.length + payments.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing found.</p>
          ) : (
            <div className="max-h-[60vh] space-y-3 overflow-y-auto">
              {members.length > 0 && (
                <section>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Members</p>
                  {members.map((m) => (
                    <button key={m.id} type="button" onClick={() => setCardFor(m.id)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800">
                      <UserRound className="h-5 w-5 shrink-0 text-sky-600" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{m.name}</span>
                        <span className="block text-xs text-slate-500">{[m.member_code, m.phone, m.status !== "active" ? m.status : null].filter(Boolean).join(" · ")}</span>
                      </span>
                    </button>
                  ))}
                </section>
              )}
              {payments.length > 0 && (
                <section>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Payments</p>
                  {payments.map((p) => (
                    <button key={`${p.bulk_group_id || p.id}`} type="button" onClick={() => openPayment(p)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800">
                      <Receipt className="h-5 w-5 shrink-0 text-purple-600" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{p.number} · {p.member_name || p.member_code}</span>
                        <span className="block text-xs text-slate-500">
                          {[p.month ? formatMonth(p.month) : null, inr(p.amount), STATUS[p.status] || p.status, p.transaction_ref ? `UTR ${p.transaction_ref}` : null].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    </button>
                  ))}
                </section>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      <MemberQuickCard memberId={cardFor} onOpenChange={(v) => { if (!v) { setCardFor(null); onOpenChange(false); } }} />
    </>
  );
}
