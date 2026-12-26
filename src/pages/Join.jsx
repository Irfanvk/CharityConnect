import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { BadgeCheck, Camera, CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck, UserPlus, X, XCircle } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { useT } from "@/lib/appLanguage";
import { cityProblem } from "@/lib/countries";
import { resizeImage } from "@/lib/imageResize";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import PhoneInput from "@/components/ui/phone-input";
import LocationFields from "@/components/members/LocationFields";
import DobFields, { dobProblem } from "@/components/members/DobFields";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { APP_IMAGES, APP_PATHS } from "@/config/appPaths";
import { useOrgBrand } from "@/lib/branding";

/*
 * /join (public): from a member's card page (QR or shared link, ?ref=<card>) or the login page.
 * First a choice: "I'm already a member, not on the app" (-> Activate) or "I want to become a
 * member" (this form). The application goes to the admins, who approve (member record + login
 * made) or reject with a reason. ?new=1 opens the form straight away.
 */

const USERNAME_RE = /^[a-z0-9._-]{3,30}$/;

function suggestUsername(fullName) {
  const parts = String(fullName || "").trim().toLowerCase().split(/\s+/).map((p) => p.replace(/[^a-z0-9]/g, "")).filter(Boolean);
  return parts.slice(0, 2).join(".").slice(0, 30);
}

function errorMessage(err, fallback) {
  const detail = err?.data?.detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  if (typeof detail === "string") return detail;
  if (err?.status === 429) return "Too many tries. Please try again later.";
  if (err?.status >= 500) return "Server is unavailable. Please try again shortly.";
  return err?.message || fallback;
}

function Field({ label, htmlFor, hint, optional, children }) {
  const { t } = useT();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-slate-800 dark:text-slate-100">
        {t(label)}
        {optional && <span className="ml-1 font-normal text-slate-500">{t("(optional)")}</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{t(hint)}</p>}
    </div>
  );
}

export default function Join() {
  const { t } = useT();
  const orgBrand = useOrgBrand();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const ref = (params.get("ref") || "").slice(0, 80) || null;
  const [step, setStep] = useState(params.get("new") === "1" ? "form" : "choose");
  const [info, setInfo] = useState(null); // { enabled, referrer_first_name }
  const [form, setForm] = useState({
    full_name: "", phone: "", whatsapp_same: true, whatsapp_phone: "", email: "",
    country: "", city: "", date_of_birth: "", note: "", username: "", password: "", confirm: "",
  });
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState("idle");
  const [showPassword, setShowPassword] = useState(false);
  const [photo, setPhoto] = useState(null); // { preview, url } | { preview, uploading }
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);
  const debounceRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    let alive = true;
    charityClient.membershipApplications.availability(ref).then((r) => alive && setInfo(r || { enabled: false }));
    return () => { alive = false; };
  }, [ref]);

  const set = (patch) => { setForm((prev) => ({ ...prev, ...patch })); setError(""); };

  useEffect(() => {
    if (usernameTouched) return;
    const s = suggestUsername(form.full_name);
    setForm((prev) => (prev.username === s ? prev : { ...prev, username: s }));
  }, [form.full_name, usernameTouched]);

  const username = form.username.trim().toLowerCase();
  const usernameFormatError = username && !USERNAME_RE.test(username) ? "3-30 characters: letters, numbers, dot, dash or underscore" : "";

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!username || usernameFormatError) { setUsernameStatus("idle"); return undefined; }
    setUsernameStatus("checking");
    debounceRef.current = setTimeout(async () => {
      try {
        const r = await charityClient.auth.checkUsername(username);
        setUsernameStatus(r?.available ? "ok" : "taken");
      } catch {
        setUsernameStatus("idle");
      }
    }, 450);
    return () => clearTimeout(debounceRef.current);
  }, [username, usernameFormatError]);

  const pickPhoto = async (file) => {
    if (!file) return;
    setError("");
    try {
      const { file: small } = await resizeImage(file, { maxWidth: 800, quality: 0.85 });
      const preview = URL.createObjectURL(small);
      setPhoto({ preview, uploading: true });
      const r = await charityClient.membershipApplications.uploadPhoto(small);
      setPhoto({ preview, url: r?.file_url });
    } catch (err) {
      setPhoto(null);
      setError(errorMessage(err, "Could not add the photo. You can send without it."));
    }
  };

  const whatsapp = form.whatsapp_same ? form.phone : form.whatsapp_phone;

  const validate = () => {
    if (form.full_name.trim().length < 2) return "Please enter your full name.";
    if (!form.phone || String(form.phone).replace(/\D/g, "").length < 7) return "Please enter your mobile number.";
    if (form.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return "Please enter a valid email address.";
    if (!form.country) return "Please choose the country you live in.";
    if (!form.city.trim()) return "Please enter your city.";
    if (cityProblem(form.city)) return cityProblem(form.city);
    if (dobProblem(form.date_of_birth)) return dobProblem(form.date_of_birth);
    if (!username || usernameFormatError) return "Please choose a username (3-30 letters or numbers).";
    if (usernameStatus === "taken") return "This username is taken. Please choose another.";
    if (form.password.length < 8) return "Password must be at least 8 characters.";
    if (form.password !== form.confirm) return "The two passwords don't match.";
    if (photo?.uploading) return "Please wait: the photo is still being added.";
    return "";
  };

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) { setError(problem); return; }
    setSubmitting(true);
    setError("");
    try {
      const r = await charityClient.membershipApplications.submit({
        full_name: form.full_name.trim(),
        phone: form.phone,
        whatsapp_phone: whatsapp || null,
        email: form.email.trim() || null,
        country: form.country,
        city: form.city.trim(),
        date_of_birth: form.date_of_birth,
        username,
        password: form.password,
        note: form.note.trim() || null,
        photo_url: photo?.url || null,
        ref,
      });
      setDone({ ...r, username });
      window.scrollTo?.(0, 0);
    } catch (err) {
      setError(errorMessage(err, "Could not send your application. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  const shell = (header, body) => (
    <div className="relative min-h-screen overflow-hidden p-4 sm:p-6">
      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 12% 18%, rgba(250, 204, 21, 0.22), transparent 34%), radial-gradient(circle at 86% 20%, rgba(45, 212, 191, 0.22), transparent 30%), linear-gradient(145deg, #f8fafc 0%, #ecfeff 40%, #f0fdf4 100%)" }} />
      <div className="relative z-10 flex min-h-svh items-start justify-center py-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] sm:items-center">
        <Card className="w-full max-w-md border-white/50 bg-white/95 text-slate-900 shadow-2xl backdrop-blur-sm dark:border-slate-500/40 dark:bg-slate-900/90 dark:text-slate-100">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-xl bg-white/80 p-2 shadow-md dark:bg-slate-800/80">
              <img src={orgBrand.logoUrl || APP_IMAGES.LOGOS.PRIMARY} alt="" className="h-full w-full object-contain" />
            </div>
            {header}
          </CardHeader>
          <CardContent className="space-y-4">{body}</CardContent>
        </Card>
      </div>
    </div>
  );

  const sharedBy = info?.referrer_first_name;

  if (done) {
    return shell(
      <>
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <CardTitle className="text-2xl font-bold">{t("Application sent")}</CardTitle>
        <CardDescription>{t("Thank you. The committee will look at your application.")}</CardDescription>
      </>,
      <>
        <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
          {[
            t("An admin checks your details."),
            <span key="2">{t("Sign in any time with")} <strong>{done.username}</strong> {t("and your password to see if it is approved.")}</span>,
            t("Once approved, you get your Member ID and can pay and share your member card."),
          ].map((text, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">{i + 1}</span>
              {text}
            </li>
          ))}
        </ol>
        <Button className="w-full bg-emerald-600 hover:bg-emerald-700"
          onClick={() => navigate(APP_PATHS.LOGIN, { replace: true, state: { activationUsername: done.username } })}>
          {t("Go to sign in")}
        </Button>
      </>,
    );
  }

  if (info && !info.enabled && step === "form") {
    return shell(
      <CardTitle className="text-2xl font-bold">{t("Apply for membership")}</CardTitle>,
      <>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t("Applying online is not available right now. Please contact the committee.")}</p>
        <Button asChild variant="outline" className="w-full"><Link to={APP_PATHS.LOGIN}>{t("Back to sign in")}</Link></Button>
      </>,
    );
  }

  if (step === "choose") {
    const activateTo = ref ? `/activate?ref=${encodeURIComponent(ref)}` : "/activate";
    return shell(
      <>
        <CardTitle className="text-2xl font-bold text-emerald-900 dark:text-emerald-200">{t("Join {name}", { name: orgBrand.name || t("us") })}</CardTitle>
        <CardDescription>
          {sharedBy ? t("{name} shared their member card with you.", { name: sharedBy }) + " " : ""}
          {t("Which one is you?")}
        </CardDescription>
      </>,
      <>
        <Link to={activateTo} className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-slate-700 dark:hover:bg-emerald-950/30">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><BadgeCheck className="h-5 w-5" /></span>
          <span>
            <span className="block font-semibold text-slate-900 dark:text-white">{t("I'm already a member")}</span>
            <span className="block text-sm text-slate-500">{t("I pay the committee, but I don't use the app yet. Set up my login.")}</span>
          </span>
        </Link>
        <button type="button" onClick={() => setStep("form")} disabled={info && !info.enabled}
          className="flex w-full items-start gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-emerald-400 hover:bg-emerald-50/50 disabled:opacity-60 dark:border-slate-700 dark:hover:bg-emerald-950/30">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700"><UserPlus className="h-5 w-5" /></span>
          <span>
            <span className="block font-semibold text-slate-900 dark:text-white">{t("I want to become a member")}</span>
            <span className="block text-sm text-slate-500">
              {info && !info.enabled ? t("Applying online is not available right now. Please contact the committee.") : t("Send an application. The committee approves it.")}
            </span>
          </span>
        </button>
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          {t("Already on the app?")} <Link to={APP_PATHS.LOGIN} className="font-medium text-emerald-700 hover:underline">{t("Sign in")}</Link>
        </p>
      </>,
    );
  }

  return shell(
    <>
      <CardTitle className="text-2xl font-bold text-emerald-900 dark:text-emerald-200">{t("Apply for membership")}</CardTitle>
      <CardDescription>
        {sharedBy ? t("{name} shared their member card with you.", { name: sharedBy }) + " " : ""}
        {t("Fill in your details. The committee will approve your membership.")}
      </CardDescription>
    </>,
    <form onSubmit={submit} className="space-y-4" noValidate>
      {error && (
        <Alert variant="destructive"><XCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>
      )}

      <div className="flex items-center gap-3">
        <button type="button" onClick={() => fileRef.current?.click()}
          className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400 hover:border-emerald-400 dark:border-slate-600 dark:bg-slate-800"
          aria-label={t("Add a photo")}>
          {photo?.preview ? <img src={photo.preview} alt="" className="h-full w-full object-cover" /> : <Camera className="h-7 w-7" />}
          {photo?.uploading && <span className="absolute inset-0 flex items-center justify-center bg-white/60"><Loader2 className="h-5 w-5 animate-spin text-emerald-700" /></span>}
        </button>
        <div className="text-sm">
          <p className="font-medium text-slate-800 dark:text-slate-100">{t("Your photo")} <span className="font-normal text-slate-500">{t("(optional)")}</span></p>
          <p className="text-xs text-slate-500">{t("Used on your member card once you are approved.")}</p>
          {photo && !photo.uploading && (
            <button type="button" onClick={() => setPhoto(null)} className="mt-1 inline-flex items-center gap-1 text-xs text-rose-600 hover:underline"><X className="h-3 w-3" />{t("Remove")}</button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png" className="hidden"
          onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ""; }} />
      </div>

      <Field label="Full name" htmlFor="full_name">
        <Input id="full_name" value={form.full_name} onChange={(e) => set({ full_name: e.target.value })} autoComplete="name" />
      </Field>

      <PhoneInput id="phone" label="Mobile number" value={form.phone} onChange={(value) => set({ phone: value })} required showExamples={false} />

      <div className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{t("WhatsApp number")}</p>
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <Checkbox checked={form.whatsapp_same} onCheckedChange={(v) => set({ whatsapp_same: v === true })} />
          {t("Same as my mobile number")}
        </label>
        {!form.whatsapp_same && (
          <PhoneInput id="whatsapp_phone" label="WhatsApp number" value={form.whatsapp_phone} onChange={(value) => set({ whatsapp_phone: value })} showExamples={false} />
        )}
      </div>

      <Field label="Email" htmlFor="email" optional hint="Helps if you forget your password.">
        <Input id="email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" placeholder="you@example.com" />
      </Field>

      <LocationFields idPrefix="join" country={form.country} city={form.city} phone={form.phone} onChange={(next) => set(next)} />

      <DobFields idPrefix="join-dob" value={form.date_of_birth} onChange={(value) => set({ date_of_birth: value })} />

      <Field label="Note to the committee" htmlFor="note" optional hint="For example how you know the member who shared the card.">
        <Textarea id="note" rows={3} maxLength={1000} value={form.note} onChange={(e) => set({ note: e.target.value })} />
      </Field>

      <div className="space-y-4 border-t pt-4">
        <Field label="Username" htmlFor="username"
          hint={usernameFormatError || (usernameStatus === "checking" && "Checking...") || (usernameStatus === "taken" && "This username is taken. Please choose another.") || (usernameStatus === "ok" && "Available") || "You'll sign in with this."}>
          <Input id="username" value={form.username} autoComplete="username" autoCapitalize="none"
            onChange={(e) => { setUsernameTouched(true); set({ username: e.target.value.toLowerCase() }); }}
            className={usernameFormatError || usernameStatus === "taken" ? "border-rose-500" : ""} />
        </Field>
        <Field label="Password" htmlFor="password" hint="At least 8 characters.">
          <div className="relative">
            <Input id="password" type={showPassword ? "text" : "password"} value={form.password} autoComplete="new-password" className="pr-10"
              onChange={(e) => set({ password: e.target.value })} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} tabIndex={-1}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>
        <Field label="Confirm password" htmlFor="confirm">
          <Input id="confirm" type={showPassword ? "text" : "password"} value={form.confirm} autoComplete="new-password" onChange={(e) => set({ confirm: e.target.value })} />
        </Field>
      </div>

      <p className="flex gap-2 text-xs text-slate-500 dark:text-slate-400">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
        {t("Your personal details are kept confidential and used only for membership records.")}
      </p>

      <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={submitting || !info}>
        {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{t("Sending...")}</> : t("Send application")}
      </Button>
      <p className="text-center text-sm text-slate-600 dark:text-slate-300">
        <button type="button" className="font-medium text-emerald-700 hover:underline" onClick={() => setStep("choose")}>{t("Already a member?")}</button>
      </p>
    </form>,
  );
}
