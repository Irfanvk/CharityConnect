import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Cake, Loader2, LogOut } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { useAuth } from "@/lib/AuthContext";
import { useT } from "@/lib/appLanguage";
import { holdAutoInstall, useInstallState } from "@/lib/installPrompt";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import DobFields, { dobProblem } from "@/components/members/DobFields";
import { useLocationMissing, useMyMember } from "@/components/LocationGate";

/*
 * Every member (admins too, if they have a member record) must enter their date of birth.
 * Until they do, this dialog shows after sign-in and cannot be closed (only "Sign out").
 * It comes after the "Where do you live?" dialog. Saved once by the member; after that only
 * an admin can correct it (with a reason, logged). Only the year is shown, on the member card.
 */
const NO_GATE_PATHS = ["/login", "/register", "/activate", "/forgotpassword", "/resetpassword"];

/** True while this person still has to enter their date of birth. */
export function useDobMissing() {
  const { data: me, isSuccess } = useMyMember();
  return Boolean(isSuccess && me?.id && !me.date_of_birth);
}

export default function DobGate() {
  const { t } = useT();
  const location = useLocation();
  const queryClient = useQueryClient();
  const install = useInstallState();
  const { logout } = useAuth();
  const missing = useDobMissing();
  const locationMissing = useLocationMissing();
  const [open, setOpen] = useState(false);
  const [dob, setDob] = useState("");
  const [error, setError] = useState("");

  const onAuthPage = NO_GATE_PATHS.includes(location.pathname.toLowerCase());

  useEffect(() => {
    if (!missing) { setOpen(false); return; }
    if (open || onAuthPage || locationMissing || install.dialogOpen || install.autoHeld) return;
    setError("");
    setOpen(true);
  }, [missing, open, onAuthPage, locationMissing, install.dialogOpen, install.autoHeld]);

  useEffect(() => (open ? holdAutoInstall() : undefined), [open]);

  const save = useMutation({
    mutationFn: () => charityClient.members.setMyDob(dob),
    onSuccess: (member) => {
      queryClient.setQueryData(["members", "me"], member);
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["member-card"] });
      setOpen(false);
    },
    onError: (err) => setError(err?.message || t("Could not save. Please try again.")),
  });

  const submit = (e) => {
    e.preventDefault();
    const problem = dobProblem(dob);
    if (problem) return setError(t(problem));
    setError("");
    save.mutate();
  };

  return (
    <Dialog open={open && missing} onOpenChange={() => { /* required: closes only after saving */ }}>
      <DialogContent
        className="max-w-md [&>button.absolute]:hidden"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="items-center text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Cake className="h-6 w-6" />
          </div>
          <DialogTitle>{t("Your date of birth")}</DialogTitle>
          <DialogDescription>
            {t("We need your date of birth to complete your membership record.")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <DobFields idPrefix="gate-dob" value={dob} onChange={setDob} />
          {error && <p className="text-sm text-rose-600" role="alert">{error}</p>}
          <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={save.isPending}>
            {save.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("Save")}
          </Button>
          <button type="button" onClick={() => logout?.()} className="mx-auto flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700">
            <LogOut className="h-3.5 w-3.5" />{t("Sign out")}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
