import React, { useEffect, useRef, useState } from "react";
import { AppLanguageSwitch, useT } from "@/lib/appLanguage";
import { cityProblem } from "@/lib/countries";
import { charityClient } from "@/api/charityClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PhoneInput from "@/components/ui/phone-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { APP_BRAND, APP_IMAGES, APP_PATHS } from "@/config/appPaths";
import LocationFields from "@/components/members/LocationFields";
import DobFields, { dobProblem } from "@/components/members/DobFields";

// Seconds the success screen is shown before going to the login page.
const REDIRECT_SECONDS = 3;

export default function Register() {
  const { t } = useT();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1); // 1: enter code, 2: registration form + backend validation
  const [inviteCode, setInviteCode] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    date_of_birth: '',
    monthly_amount: '',  // a new member types it (no pre-filled amount); an admin confirms it
    verify: '',  // existing member: their full mobile, matching the one on record (or the email on record)
  });
  // From the invite check: new member -> the invite's email/mobile (filled in, locked);
  // existing member -> name, member ID, hidden contacts, which check, whether location is missing.
  const [preview, setPreview] = useState(null);
  const existing = preview?.registration_mode === 'existing_member' ? preview.member : null;
  // An existing member confirms with their full mobile ('phone_last4' from an older server is asked the same way).
  const checkPhone = Boolean(existing) && existing.check !== 'email';
  const endsWith = (String(existing?.phone_hint || '').match(/(\d{4})\s*$/) || [])[1] || '';
  const lockedEmail = preview?.registration_mode === 'new_member' ? (preview.invite_email || '') : '';
  const lockedPhone = preview?.registration_mode === 'new_member' ? (preview.invite_phone || '') : '';
  const askLocation = !existing || existing.needs_location;
  // The lowest fee comes with the invite check (this page is not signed in); 100 until then.
  const [minFee, setMinFee] = useState(100);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  // New members can log in only after an admin approves them.
  const [waitingApproval, setWaitingApproval] = useState(false);
  const [redirectIn, setRedirectIn] = useState(REDIRECT_SECONDS);
  const [usernameError, setUsernameError] = useState('');
  const [inviteValidationMeta, setInviteValidationMeta] = useState({
    allowMonthlyAmount: true,
    registrationMode: 'new_member',
  });
  // 'idle' | 'checking' | 'available' | 'taken'
  const [usernameCheckStatus, setUsernameCheckStatus] = useState('idle');
  const usernameDebounceRef = useRef(null);
  // What the server says about the invite in the link: null (not checked) | 'checking' |
  // 'valid' | 'used' | 'expired' | 'not_found'. A used link shows "log in" instead of the form.
  const [linkStatus, setLinkStatus] = useState(null);

  const checkInviteStatus = async (code) => {
    setLinkStatus('checking');
    try {
      const result = await charityClient.invites.status(code);
      // An existing member who already has a login is sent to Login instead of the form.
      setLinkStatus(result?.status === 'valid' && result?.has_account ? 'has_account' : (result?.status || 'valid'));
      if (result?.min_monthly_fee != null) setMinFee(Number(result.min_monthly_fee));
      if (result?.status === 'valid' && result?.registration_mode) {
        setPreview(result);
        setFormData((prev) => ({
          ...prev,
          // Nothing to re-type: the invite's contacts, or the name the committee has.
          email: result.invite_email || prev.email,
          phone: result.invite_phone || prev.phone,
          full_name: prev.full_name || result.member?.full_name || '',
        }));
      }
      if (result?.registration_mode) {
        // Known before they type anything: existing members never see the fee box.
        setInviteValidationMeta({
          allowMonthlyAmount: result.registration_mode !== 'existing_member',
          registrationMode: result.registration_mode,
        });
      }
    } catch {
      setLinkStatus('valid'); // could not check (e.g. offline): show the form; signing up checks again
    }
  };

  useEffect(() => {
    const linkedInviteCode = searchParams.get('invite_code') || searchParams.get('inviteCode');
    if (!linkedInviteCode) {
      return;
    }

    const normalizedCode = linkedInviteCode.trim().toUpperCase();
    const inviteCodePattern = /^INV-[A-Z0-9]{6}$/;
    if (!inviteCodePattern.test(normalizedCode)) {
      return;
    }

    setInviteCode(normalizedCode);
    setStep(2);
    setError('');
    checkInviteStatus(normalizedCode);
  }, [searchParams]);

  // Validate username format and length
  const validateUsername = (username) => {
    if (!username) return '';

    if (username.length < 3) {
      return 'Username must be at least 3 characters long';
    }

    if (username.length > 30) {
      return 'Username must not exceed 30 characters';
    }

    // Allow alphanumeric, underscores, and hyphens
    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      return 'Username can only contain letters, numbers, underscores, and hyphens';
    }

    return '';
  };

  const checkUsernameAvailability = async (username) => {
    setUsernameCheckStatus('checking');
    try {
      const result = await charityClient.auth.checkUsername(username);
      setUsernameCheckStatus(result?.available ? 'available' : 'taken');
    } catch {
      // On network error, don't block the user — just reset
      setUsernameCheckStatus('idle');
    }
  };

  const verifyInviteCode = () => {
    const normalizedCode = inviteCode.trim().toUpperCase();
    const inviteCodePattern = /^INV-[A-Z0-9]{6}$/;

    if (!inviteCodePattern.test(normalizedCode)) {
      setError(t("Invalid invite code format. Expected format: INV-XXXXXX"));
      return;
    }

    setInviteCode(normalizedCode);
    setStep(2);
    setError('');
    checkInviteStatus(normalizedCode);
  };

  const getReadableError = (err) => {
    const detail = err?.data?.detail;
    // The browser's own words when the server can't be reached ("Load failed" on iPhone).
    if (!err?.data && /load failed|failed to fetch|networkerror|network request failed/i.test(String(err?.message || ''))) {
      return "We couldn't reach the server. Check your internet and try again. Already registered? Go to Login.";
    }

    if (Array.isArray(detail) && detail.length > 0) {
      return detail
        .map((item) => item?.msg || item?.message)
        .filter(Boolean)
        .join(', ');
    }

    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }

    if (typeof err?.data?.message === 'string' && err.data.message.trim()) {
      return err.data.message;
    }

    if (typeof err?.message === 'string' && err.message.trim()) {
      return err.message;
    }

    return 'Invalid invite or registration failed. Please try again or contact support.';
  };

  const validateInviteAndDetectMode = async ({ silent = false } = {}) => {
    const normalizedCode = inviteCode.trim().toUpperCase();
    const candidateInputs = [formData.email, formData.phone]
      .map((value) => String(value || '').trim())
      .filter(Boolean);

    if (!normalizedCode || candidateInputs.length === 0) {
      return null;
    }

    let lastMessage = 'Invalid invite details. Please check your email/phone and invite code.';

    for (const value of candidateInputs) {
      try {
        const result = await charityClient.invites.validate(value, normalizedCode);
        if (result?.valid) {
          const allowMonthlyAmount = result?.allow_monthly_amount !== false;
          setInviteValidationMeta({
            allowMonthlyAmount,
            registrationMode: result?.registration_mode || (allowMonthlyAmount ? 'new_member' : 'existing_member'),
          });
          if (!silent) {
            setError('');
          }
          return result;
        }

        if (result?.message) {
          lastMessage = result.message;
        }
      } catch (err) {
        lastMessage = getReadableError(err);
      }
    }

    if (!silent) {
      throw new Error(lastMessage);
    }

    return null;
  };

  useEffect(() => {
    if (step !== 2) {
      return;
    }

    const hasContactInput = String(formData.email || '').trim() || String(formData.phone || '').trim();
    if (!inviteCode || !hasContactInput || preview) {
      return; // keep what the link told us (new or existing member)
    }

    const timeout = setTimeout(() => {
      validateInviteAndDetectMode({ silent: true }).catch(() => {
        // Silent mode is best-effort for UX; submit path does strict validation.
      });
    }, 350);

    return () => clearTimeout(timeout);
  }, [step, inviteCode, formData.email, formData.phone]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate username format
    const usernameErr = validateUsername(formData.username);
    if (usernameErr) {
      setError(usernameErr);
      setLoading(false);
      return;
    }

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError(t("Passwords do not match. Please try again."));
      setLoading(false);
      return;
    }

    // Validate password strength
    if (formData.password.length < 8) {
      setError(t("Password must be at least 8 characters long."));
      setLoading(false);
      return;
    }

    if (existing && !String(formData.verify || '').trim()) {
      setError(checkPhone
        ? t('Please enter your full mobile number.')
        : t('Please enter the email the committee has for you.'));
      setLoading(false);
      return;
    }
    // The whole number, not only its end: at least 8 digits, ending like the number on record.
    if (existing && checkPhone) {
      const typed = String(formData.verify).replace(/\D/g, '');
      if (typed.length < 8 || (endsWith && !typed.endsWith(endsWith))) {
        setError(t('That is not the mobile number the committee has for you (it ends in {last4}). Type the whole number with the country code.', { last4: endsWith || '…' }));
        setLoading(false);
        return;
      }
    }
    if (askLocation && (!formData.country || !formData.city.trim())) {
      setError(t("Please choose the country you live in and enter your city."));
      setLoading(false);
      return;
    }
    if (askLocation && cityProblem(formData.city)) {
      setError(cityProblem(formData.city));
      setLoading(false);
      return;
    }
    if (dobProblem(formData.date_of_birth)) {
      setError(t(dobProblem(formData.date_of_birth)));
      setLoading(false);
      return;
    }
    if (inviteValidationMeta.allowMonthlyAmount && !(Number(formData.monthly_amount) >= Math.max(minFee, 1))) {
      setError(`Please enter your monthly payment: at least ₹${Math.max(minFee, 1).toLocaleString('en-IN')}.`);
      setLoading(false);
      return;
    }

    try {
      // The invite check already told us new or existing member; older links fall back to
      // matching the typed email/mobile. The server checks everything again.
      let allowMonthlyAmount = !existing;
      if (!preview) {
        const inviteValidationResult = await validateInviteAndDetectMode();
        if (!inviteValidationResult?.valid) {
          throw new Error('Invite validation failed');
        }
        allowMonthlyAmount = inviteValidationResult?.allow_monthly_amount !== false;
      }

      // Register with backend - creates both User and Member
      const response = await charityClient.auth.register({
        invite_code: inviteCode.trim().toUpperCase(),
        username: formData.username,
        password: formData.password,
        // Existing members send no contacts (the committee's stay); new members' come from the invite.
        email: existing ? undefined : (formData.email || undefined),
        full_name: formData.full_name,
        phone: existing ? undefined : (formData.phone || undefined),
        address: formData.address || '',
        country: askLocation ? formData.country : undefined,
        city: askLocation ? formData.city.trim() : undefined,
        monthly_amount: allowMonthlyAmount ? Number(formData.monthly_amount) || 0 : 0,
        date_of_birth: formData.date_of_birth,
        verify: existing ? String(formData.verify).trim() : undefined,
      });

      // Backend creates the User and Member profile and marks the invite used.
      // The user is NOT signed in here: they are sent to the login page.
      setFormData((prev) => ({ ...prev, username: response?.user?.username || prev.username }));
      setWaitingApproval(allowMonthlyAmount);  // a new member (an existing member can log in now)
      setSuccess(true);
    } catch (err) {
      console.error('Registration error:', err);
      setError(getReadableError(err));
    } finally {
      setLoading(false);
    }
  };

  const goToLogin = () => navigate(APP_PATHS.LOGIN, {
    replace: true,
    state: { registeredUsername: formData.username },
  });

  useEffect(() => {
    if (!success || waitingApproval) return undefined;
    if (redirectIn <= 0) {
      goToLogin();
      return undefined;
    }
    const timer = setTimeout(() => setRedirectIn((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [success, redirectIn, waitingApproval]);

  if (success) {
    return (
      <div className="relative min-h-screen overflow-hidden p-4 sm:p-6">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: [
              'radial-gradient(circle at 16% 20%, rgba(125, 211, 252, 0.26), transparent 34%)',
              'radial-gradient(circle at 82% 18%, rgba(192, 132, 252, 0.18), transparent 30%)',
              'radial-gradient(circle at 84% 82%, rgba(16, 185, 129, 0.18), transparent 36%)',
              'linear-gradient(150deg, #f8fafc 0%, #eff6ff 34%, #f0fdfa 68%, #fefce8 100%)',
            ].join(','),
          }}
        />
        <div className="relative z-10 flex min-h-svh items-center justify-center pb-[env(safe-area-inset-bottom)]">
          <Card className="max-w-md w-full border-white/50 bg-white/95 text-slate-900 shadow-2xl backdrop-blur-sm dark:border-slate-500/40 dark:bg-slate-900/90 dark:text-slate-100">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">{t("Registration Successful!")}</h2>
              {waitingApproval ? (
                <p className="text-slate-600 dark:text-slate-300 mb-6">
                  Thank you for joining. The committee will check your details and approve your account;
                  then you can log in with the username <b>{formData.username}</b> and the password you chose.
                </p>
              ) : (
                <p className="text-slate-600 dark:text-slate-300 mb-6">
                  Your account has been created. Taking you to the login page in {redirectIn} second{redirectIn === 1 ? '' : 's'}…
                </p>
              )}
              <div className="flex flex-col gap-3">
                <Button
                  onClick={goToLogin}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {waitingApproval ? 'Go to Login' : 'Go to Login now'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden p-4 sm:p-6">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(circle at 16% 20%, rgba(125, 211, 252, 0.26), transparent 34%)',
            'radial-gradient(circle at 82% 18%, rgba(192, 132, 252, 0.18), transparent 30%)',
            'radial-gradient(circle at 84% 82%, rgba(16, 185, 129, 0.18), transparent 36%)',
            'linear-gradient(150deg, #f8fafc 0%, #eff6ff 34%, #f0fdfa 68%, #fefce8 100%)',
          ].join(','),
        }}
      />

      <div
        className="absolute inset-0 opacity-30 dark:opacity-20"
        style={{
          backgroundImage: [
            'repeating-linear-gradient(60deg, rgba(14, 116, 144, 0.08) 0 2px, transparent 2px 24px)',
            'repeating-linear-gradient(-60deg, rgba(5, 150, 105, 0.08) 0 2px, transparent 2px 24px)',
          ].join(','),
        }}
      />

      <div className="pointer-events-none absolute left-6 top-10 h-24 w-24 rounded-full border border-sky-300/70 bg-sky-100/40 dark:border-sky-200/50 dark:bg-sky-200/10" />
      <div className="pointer-events-none absolute right-6 top-12 h-20 w-20 rounded-full border border-violet-300/70 bg-violet-100/40 dark:border-violet-200/50 dark:bg-violet-200/10" />
      <div className="pointer-events-none absolute bottom-14 right-10 h-32 w-32 rounded-full border border-emerald-300/60 bg-white/50 dark:border-emerald-200/40 dark:bg-white/10" />

      <div className="relative z-10 flex min-h-svh items-center justify-center pb-[env(safe-area-inset-bottom)]">
        <Card className="max-w-md w-full border-white/50 bg-white/95 text-slate-900 shadow-2xl backdrop-blur-sm dark:border-slate-500/40 dark:bg-slate-900/90 dark:text-slate-100">
          <CardHeader className="text-center pb-6">
            {/* Language first: English / മലയാളം / ಕನ್ನಡ, before signing in */}
            <div className="flex justify-center pb-1"><AppLanguageSwitch /></div>
            <div className="w-14 h-14 rounded-xl bg-white/80 dark:bg-slate-800/80 p-2 mx-auto mb-3 shadow-md">
              <img
                src={APP_IMAGES.LOGOS.PRIMARY}
                alt={`${APP_BRAND.NAME} logo`}
                className="h-full w-full object-contain"
              />
            </div>
            {/* <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-sky-500 to-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-sky-500/25">
            {step === 1 ? <MoonStar className="w-8 h-8 text-white" /> : <Heart className="w-8 h-8 text-white" />}
          </div> */}
            {!(step === 2 && ['used', 'expired', 'not_found', 'has_account'].includes(linkStatus)) && (<>
            <CardTitle className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {step === 1 ? `Join ${APP_BRAND.NAME}` : 'Complete Registration'}
            </CardTitle>
            <p className="text-slate-600 dark:text-slate-300 text-sm mt-2">
              {step === 1 ? 'Enter your invite code to begin' : existing ? 'Choose your login to finish joining' : 'Fill in your details to create your account'}
            </p>
            </>)}
          </CardHeader>

          <CardContent className="space-y-6">
            {step === 2 && linkStatus === 'checking' && (
              <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
            )}
            {step === 2 && ['used', 'expired', 'not_found', 'has_account'].includes(linkStatus) && (
              <InviteLinkNotice status={linkStatus} onLogin={() => navigate(APP_PATHS.LOGIN, { replace: true })} />
            )}
            {!(step === 2 && linkStatus && linkStatus !== 'valid') && (<>
            {error && (
              <Alert className="bg-rose-50 border-rose-200">
                <XCircle className="w-4 h-4 text-rose-600" />
                <AlertDescription className="text-rose-700">{error}</AlertDescription>
              </Alert>
            )}

            {step === 1 ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="inviteCode" className="text-slate-800 dark:text-slate-100">{t("Invite Code")}</Label>
                  <Input
                    id="inviteCode"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    placeholder={t("INV-XXXXXX")}
                    className="text-center text-lg tracking-wider font-mono"
                  />
                </div>
                <Button
                  onClick={verifyInviteCode}
                  disabled={!inviteCode}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  {t("Verify Code")}
                </Button>
                <p className="text-xs text-center text-slate-600 dark:text-slate-300">
                  {t("Don't have an invite code? Contact an administrator.")}
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                {existing && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-700/50 dark:bg-emerald-900/20 dark:text-emerald-100">
                    <p className="font-semibold">Welcome, {existing.full_name}</p>
                    <p>{t("Your member ID is")} <b>{existing.member_code}</b>{t(". Your details are already with the committee.")}</p>
                    {(existing.phone_hint || existing.email_hint) && (
                      <p className="mt-1 text-xs opacity-80">
                        On record: {[existing.phone_hint, existing.email_hint].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-slate-800 dark:text-slate-100">
                    {t("Username *")}
                    {usernameError && (
                      <span className="text-rose-600 dark:text-rose-400 text-xs ml-1">({usernameError})</span>
                    )}
                  </Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => {
                      const username = e.target.value;
                      setFormData({ ...formData, username });
                      const formatErr = validateUsername(username);
                      setUsernameError(formatErr);
                      setUsernameCheckStatus('idle');
                      if (usernameDebounceRef.current) clearTimeout(usernameDebounceRef.current);
                      if (!formatErr && username.length >= 3) {
                        usernameDebounceRef.current = setTimeout(() => {
                          checkUsernameAvailability(username);
                        }, 450);
                      }
                    }}
                    placeholder={t("Choose a username (3-30 characters)")}
                    autoComplete="username"
                    required
                    className={
                      usernameError || usernameCheckStatus === 'taken'
                        ? 'border-rose-500'
                        : usernameCheckStatus === 'available'
                          ? 'border-emerald-500'
                          : ''
                    }
                  />
                  {usernameCheckStatus === 'checking' && (
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> Checking availability...
                    </p>
                  )}
                  {usernameCheckStatus === 'available' && !usernameError && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Username is available
                    </p>
                  )}
                  {usernameCheckStatus === 'taken' && (
                    <p className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1">
                      <XCircle className="w-3 h-3" /> Username already taken — try a different one
                    </p>
                  )}
                  {usernameCheckStatus === 'idle' && !usernameError && formData.username && (
                    <p className="text-xs text-slate-400">{t("Checking as you type...")}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-slate-800 dark:text-slate-100">{t("Password *")}</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={t("At least 8 characters")}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-slate-800 dark:text-slate-100">{t("Confirm Password *")}</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder={t("Re-enter your password")}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="full_name" className="text-slate-800 dark:text-slate-100">{t("Full Name *")}</Label>
                  {existing && <p className="text-xs text-slate-500 dark:text-slate-400">{t("As the committee has it. Correct it only if it is spelled wrongly.")}</p>}
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    autoComplete="name"
                    required
                  />
                </div>

                {existing ? (
                  <div className="space-y-2">
                    <Label htmlFor="verify" className="text-slate-800 dark:text-slate-100">
                      {checkPhone ? t('Your full mobile number *') : t('Your email *')}
                    </Label>
                    <Input
                      id="verify"
                      value={formData.verify}
                      onChange={(e) => setFormData({
                        ...formData,
                        verify: checkPhone ? e.target.value.replace(/[^\d+\s-]/g, '').slice(0, 22) : e.target.value,
                      })}
                      inputMode={checkPhone ? 'tel' : 'email'}
                      type={checkPhone ? 'tel' : 'email'}
                      placeholder={checkPhone ? '+971 50 123 4567' : 'name@example.com'}
                      autoComplete="off"
                      required
                    />
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {checkPhone
                        ? t("To confirm it's you, type your whole mobile number with the country code. The committee has the number {hint}.", { hint: existing.phone_hint })
                        : t("To confirm it's you: type the email the committee has ({hint}).", { hint: existing.email_hint })}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-slate-800 dark:text-slate-100">
                        {lockedEmail ? 'Email *' : 'Email (optional)'}
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        autoComplete="email"
                        readOnly={Boolean(lockedEmail)}
                        className={lockedEmail ? 'bg-slate-100 dark:bg-slate-800' : ''}
                        required={Boolean(lockedEmail) || (!preview && !formData.phone)}
                      />
                      {lockedEmail && <p className="text-xs text-slate-500 dark:text-slate-400">{t("From your invite.")}</p>}
                    </div>

                    <div className="space-y-2">
                      {lockedPhone ? (
                        <>
                          <Label htmlFor="phone" className="text-slate-800 dark:text-slate-100">{t("Phone Number *")}</Label>
                          <Input id="phone" value={formData.phone} readOnly className="bg-slate-100 dark:bg-slate-800" />
                          <p className="text-xs text-slate-500 dark:text-slate-400">{t("From your invite.")}</p>
                        </>
                      ) : (
                        <PhoneInput
                          id="phone"
                          label="Phone Number"
                          value={formData.phone}
                          onChange={(value) => setFormData({ ...formData, phone: value })}
                          required
                        />
                      )}
                    </div>
                  </>
                )}

                {askLocation && <LocationFields
                  idPrefix="register"
                  country={formData.country}
                  city={formData.city}
                  phone={formData.phone}
                  onChange={(next) => setFormData((prev) => ({ ...prev, ...next }))}
                />}

                <DobFields
                  idPrefix="register-dob"
                  value={formData.date_of_birth}
                  onChange={(value) => setFormData((prev) => (prev.date_of_birth === value ? prev : { ...prev, date_of_birth: value }))}
                />

                <div className="space-y-2">
                  {(preview ? !existing : inviteValidationMeta.allowMonthlyAmount) ? (
                    <>
                      <Label htmlFor="monthly_amount" className="text-slate-800 dark:text-slate-100">
                        {t("Monthly Fixed Payment (₹) *")}
                      </Label>
                      <Input
                        id="monthly_amount"
                        type="number"
                        value={formData.monthly_amount}
                        onChange={(e) => setFormData({ ...formData, monthly_amount: e.target.value })}
                        placeholder={`How much each month? (at least ₹${Math.max(minFee, 1).toLocaleString('en-IN')})`}
                        min={Math.max(minFee, 1)}
                        max="1000000"
                        required
                      />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t("The committee will confirm this amount after you join. You can ask to change it later from your Profile.")}
                      </p>
                    </>
                  ) : (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-600/40 dark:bg-amber-900/20 dark:text-amber-200">
                      You are joining as an existing member, so your monthly fee stays as it is on our records.
                      You will see it after you log in; if it is not right, send a request from your Profile.
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {t("You can add your full address later from your profile.")}
                </p>

                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    {t("Back")}
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading || usernameCheckStatus === 'taken' || usernameCheckStatus === 'checking'}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  >
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Register
                  </Button>
                </div>
              </form>
            )}

            <div className="pt-2 text-center">
              <Link to={APP_PATHS.LOGIN} className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-300">
                {t("Back to Login")}
              </Link>
            </div>
          </>)}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/** Shown instead of the form when the invite link can't be used any more. */
function InviteLinkNotice({ status, onLogin }) {
  const { t } = useT();
  const text = {
    used: {
      title: "You're already registered",
      body: "This invite link was already used to create your account. Log in with the username and password you chose.",
    },
    expired: {
      title: "This invite link has expired",
      body: "Please ask the committee for a new invite. If you already registered, just log in.",
    },
    has_account: {
      title: "You already have an account",
      body: "The committee has you as a member with a login already. Log in with your username and password, or use Forgot password.",
    },
    not_found: {
      title: "This invite link isn't valid",
      body: "Please check the link or ask the committee for a new invite. If you already registered, just log in.",
    },
  }[status];
  return (
    <div className="space-y-4 text-center">
      <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${['used', 'has_account'].includes(status) ? 'bg-emerald-100' : 'bg-amber-100'}`}>
        {['used', 'has_account'].includes(status) ? <CheckCircle className="h-7 w-7 text-emerald-600" /> : <XCircle className="h-7 w-7 text-amber-600" />}
      </div>
      <div>
        <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{text.title}</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{text.body}</p>
      </div>
      <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={onLogin}>{t("Go to Login")}</Button>
      <Link to="/forgotpassword" className="block text-sm font-medium text-slate-500 hover:underline dark:text-slate-400">
        Forgot password?
      </Link>
    </div>
  );
}
