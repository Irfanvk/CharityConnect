import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { useT } from "@/lib/appLanguage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import DobFields, { dobProblem, formatDob } from "@/components/members/DobFields";

/** Latest date-of-birth change request of this member ("pending" | "rejected" | "approved" | null). */
export function dobRequestStatus(requests = []) {
  const dobRequests = requests
    .filter((r) => r.request_type === "profile_update")
    .filter((r) => {
      try {
        const changes = JSON.parse(r.requested_changes || "{}");
        return changes && typeof changes === "object" && "date_of_birth" in changes;
      } catch {
        return false;
      }
    })
    .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")) || b.id - a.id);
  return dobRequests[0]?.status || null;
}

/**
 * Asks the admins to change a saved date of birth. Nothing changes until an admin approves it
 * (logged with the old and new date). After a rejection the member contacts the committee instead.
 */
export default function DobChangeDialog({ open, onOpenChange, currentDob, onSent }) {
  const { t } = useT();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("Change date of birth")}</DialogTitle>
          <DialogDescription>{t("An admin will check this before it is updated in your membership record.")}</DialogDescription>
        </DialogHeader>
        {/* Made fresh each time the dialog opens, starting from the saved date. */}
        {open && <DobChangeForm currentDob={currentDob} onClose={() => onOpenChange(false)} onSent={onSent} />}
      </DialogContent>
    </Dialog>
  );
}

function DobChangeForm({ currentDob, onClose, onSent }) {
  const { t } = useT();
  const { toast } = useToast();
  const [dob, setDob] = useState(currentDob || "");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    const problem = dobProblem(dob);
    if (problem) return setError(t(problem));
    if (dob === currentDob) return setError(t("This is already your saved date of birth."));
    if (reason.trim().length < 3) return setError(t("Please write why the date needs to change."));
    setSaving(true);
    setError("");
    try {
      await charityClient.requests.create({
        request_type: "profile_update",
        subject: `Date of birth change: ${formatDob(currentDob) || "not added"} → ${formatDob(dob)}`,
        message: reason.trim(),
        requested_changes: { date_of_birth: dob },
      });
      toast({ title: t("Change sent for approval"), description: t("You'll get a notification once an admin checks it.") });
      onSent?.();
      onClose();
    } catch (err) {
      setError(err?.message || t("Please try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={send} className="space-y-4">
      <DobFields idPrefix="profile-dob" value={dob} onChange={setDob} />
      <div className="space-y-1.5">
        <Label htmlFor="profile-dob-reason">{t("Why does it need to change?")}</Label>
        <Textarea id="profile-dob-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={2} />
      </div>
      {error && <p className="text-sm text-rose-600" role="alert">{error}</p>}
      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>{t("Cancel")}</Button>
        <Button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700" disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t("Send for approval")}
        </Button>
      </div>
    </form>
  );
}
