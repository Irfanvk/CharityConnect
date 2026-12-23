import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import DobFields, { dobProblem, formatDob } from "@/components/members/DobFields";

/*
 * Admins: enter a member's date of birth, or correct it (a reason is needed and the old and
 * new dates are logged). Saved on its own, separately from the rest of the form.
 */
export default function MemberDobEditor({ member }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [current, setCurrent] = useState(member?.date_of_birth || "");
  const [editing, setEditing] = useState(false);
  const [dob, setDob] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const problem = dobProblem(dob);
    if (problem) return setError(problem);
    if (current && reason.trim().length < 3) return setError("Please give a reason for changing the date of birth.");
    setError("");
    setSaving(true);
    try {
      const updated = await charityClient.members.setDob(member.id, { date_of_birth: dob, reason: reason.trim() });
      setCurrent(updated?.date_of_birth || dob);
      setEditing(false);
      setReason("");
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["member-card"] });
      toast({ title: "Date of birth saved", description: formatDob(updated?.date_of_birth || dob) });
    } catch (err) {
      setError(err?.message || "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2 rounded-md border border-slate-200 p-3 dark:border-slate-700">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Date of birth</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {current ? formatDob(current) : <span className="text-amber-700">Not entered yet. The member is asked for it when they sign in.</span>}
          </p>
        </div>
        {!editing && (
          <Button type="button" variant="outline" size="sm" onClick={() => { setEditing(true); setDob(""); setError(""); }}>
            {current ? "Correct" : "Add"}
          </Button>
        )}
      </div>
      {editing && (
        <div className="space-y-2">
          <DobFields idPrefix={`admin-dob-${member.id}`} value={dob} onChange={setDob} label="New date of birth" />
          {current && (
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for the change (kept in the log)" maxLength={300} />
          )}
          {error && <p className="text-sm text-rose-600" role="alert">{error}</p>}
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={save} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save date of birth
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}
