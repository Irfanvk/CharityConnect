import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Camera, Download, IdCard, Loader2, Share2 } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { PAGE_PATHS } from "@/config/appPaths";
import { useT } from "@/lib/appLanguage";
import { downloadFile } from "@/lib/receiptShare";
import { makeCardFile } from "@/components/members/memberCardImage";
import DobFields, { dobProblem } from "@/components/members/DobFields";

/*
 * Member ID card: a picture made on the phone (landscape card, or square for Instagram and
 * Facebook posts) to share through the phone's share sheet or save. Only active members can
 * make one. The QR code opens the public check page (/c/<token>).
 * own: the member's own card (shows "Add your photo" when there is none).
 */
export default function MemberCardDialog({ memberId, open, onOpenChange, own = false, onAddPhoto }) {
  const { t } = useT();
  const { toast } = useToast();
  const [shape, setShape] = useState("card");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [making, setMaking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dob, setDob] = useState("");
  const [dobError, setDobError] = useState("");
  const queryClient = useQueryClient();

  const { data: card, isLoading, error } = useQuery({
    queryKey: ["member-card", memberId],
    queryFn: () => charityClient.members.card(memberId),
    enabled: open && Boolean(memberId),
    retry: false,
    staleTime: 0, // a new photo or status shows the next time it is opened
  });

  useEffect(() => {
    if (!open || !card?.active || card.missing?.length) return undefined;
    let cancelled = false;
    let url = null;
    setMaking(true);
    setFailed(false);
    setFile(null);
    makeCardFile(card, shape)
      .then((f) => {
        if (cancelled) return;
        url = URL.createObjectURL(f);
        setFile(f);
        setPreview(url);
      })
      .catch(() => { if (!cancelled) setFailed(true); })
      .finally(() => { if (!cancelled) setMaking(false); });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [open, card, shape]);

  const share = async () => {
    if (!file) return;
    const text = `${card.full_name} · ${card.card_id || card.member_code} · ${card.organisation}\n${t("Check this card")}: ${card.check_url}`;
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: file.name, text });
        return;
      }
    } catch (e) {
      if (e?.name === "AbortError") return;
    }
    downloadFile(file);
    toast({ title: t("Picture saved"), description: t("This device cannot share pictures directly. Attach the saved picture in WhatsApp, Facebook or Instagram.") });
  };

  const saveDob = useMutation({
    mutationFn: () => charityClient.members.setMyDob(dob),
    onSuccess: (member) => {
      queryClient.setQueryData(["members", "me"], member);
      queryClient.invalidateQueries({ queryKey: ["member-card"] });
    },
    onError: (err) => setDobError(err?.message || t("Could not save. Please try again.")),
  });

  const submitDob = () => {
    const problem = dobProblem(dob);
    if (problem) return setDobError(t(problem));
    setDobError("");
    saveDob.mutate();
  };

  const save = () => {
    if (!file) return;
    downloadFile(file);
    toast({ title: t("Picture saved"), description: file.name });
  };

  const shapeButton = (value, label) => (
    <button
      type="button"
      onClick={() => setShape(value)}
      aria-pressed={shape === value}
      className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${shape === value ? "bg-white text-emerald-800 shadow-sm dark:bg-slate-700 dark:text-emerald-200" : "text-slate-600 dark:text-slate-300"}`}
    >
      {label}
    </button>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><IdCard className="h-5 w-5 text-emerald-700" />{own ? t("My member card") : t("Member card")}</DialogTitle>
          <DialogDescription>{t("Share it on WhatsApp, Facebook or Instagram, or save it as a picture. Anyone can scan the QR code to check it is real.")}</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <p className="flex items-center gap-2 py-8 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />{t("Loading…")}</p>
        ) : error || !card ? (
          <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error?.message || t("The card could not be loaded. Please try again.")}</p>
        ) : !card.active ? (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{t("The member card is only for active members. Please contact the committee.")}</p>
        ) : card.missing?.length ? (
          <div className="space-y-3">
            {card.missing.includes("date_of_birth") && (own ? (
              <div className="space-y-3 rounded-lg bg-emerald-50 p-3 dark:bg-emerald-950/40">
                <p className="text-sm text-emerald-900 dark:text-emerald-100">{t("Your card number has your birth year in it. Please enter your date of birth to make your card.")}</p>
                <DobFields idPrefix="card-dob" value={dob} onChange={setDob} />
                {dobError && <p className="text-sm text-rose-600" role="alert">{dobError}</p>}
                <Button type="button" onClick={submitDob} disabled={saveDob.isPending} className="w-full bg-emerald-600 hover:bg-emerald-700">
                  {saveDob.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{t("Save and make my card")}
                </Button>
              </div>
            ) : (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{t("This member has not added their date of birth yet. An admin can add it in Edit member.")}</p>
            ))}
            {card.missing.includes("country") && (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                {own ? t("Please add the country you live in on your Profile first.") : t("This member has not added the country they live in yet.")}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {shapeButton("card", t("ID card"))}
              {shapeButton("square", t("Square post"))}
            </div>

            <div className="flex min-h-[180px] items-center justify-center rounded-xl bg-slate-50 p-2 dark:bg-slate-900">
              {making || (!preview && !failed) ? (
                <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />{t("Making your card…")}</p>
              ) : failed ? (
                <p className="text-sm text-rose-700">{t("The card picture could not be made. Please try again.")}</p>
              ) : (
                <img src={preview} alt={t("Member card")} className="max-h-[50vh] w-auto rounded-lg shadow-md" />
              )}
            </div>

            {!card.avatar_url && (
              <div className="flex items-center gap-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
                <Camera className="h-5 w-5 shrink-0" />
                <span className="flex-1">{own ? t("Add your photo to put it on your card.") : t("This member has no photo yet, so the card shows their initials.")}</span>
                {own && (onAddPhoto ? (
                  <Button type="button" size="sm" variant="outline" onClick={onAddPhoto}>{t("Add photo")}</Button>
                ) : (
                  <Button asChild size="sm" variant="outline"><Link to={`${PAGE_PATHS.PROFILE}?photo=1`}>{t("Add photo")}</Link></Button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button type="button" onClick={share} disabled={!file} className="bg-emerald-600 hover:bg-emerald-700">
                <Share2 className="mr-2 h-4 w-4" />{t("Share")}
              </Button>
              <Button type="button" variant="outline" onClick={save} disabled={!file}>
                <Download className="mr-2 h-4 w-4" />{t("Download")}
              </Button>
            </div>
            <p className="text-xs text-slate-500">{own ? t("Your phone number, address and payments are never shown on the card.") : t("Phone numbers, addresses and payments are never shown on the card.")}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** "My member card" button for the welcome banner. Without memberId it finds the signed-in
 *  person's member record (admins may have none: then nothing is shown). */
export function MemberCardButton({ memberId, className = "" }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const { data: me } = useQuery({
    queryKey: ["member-card", "me"],
    queryFn: async () => {
      try {
        return await charityClient.members.me();
      } catch (e) {
        if ((e?.status ?? e?.response?.status) === 404) return null;
        throw e;
      }
    },
    enabled: !memberId,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const id = memberId || me?.id;
  if (!id) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur transition hover:bg-white/30 ${className}`}
      >
        <IdCard className="h-4 w-4" />{t("My member card")}
      </button>
      <MemberCardDialog memberId={id} open={open} onOpenChange={setOpen} own />
    </>
  );
}
