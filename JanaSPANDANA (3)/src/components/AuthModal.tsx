import React, { useEffect, useState } from 'react';
import emailjs from '@emailjs/browser';
import {
  ArrowLeft,
  Building2,
  KeyRound,
  Loader2,
  MailCheck,
  ShieldCheck,
  Smartphone,
  UserCheck,
  X,
} from 'lucide-react';
import { Department, OtpToastMessage, User, UserRole } from '../types';
import { BENGALURU_WARDS, DEPARTMENTS } from '../constants/bengaluru';
import {
  authenticateByUserId,
  authenticateWithPassword,
  checkDuplicateAccount,
  findUserByIdentifier,
  generateOtpCode,
  isValidEmail,
  isValidIndianMobile,
  normalizeMobile,
  registerUser,
} from '../utils/storage';
import { useLanguage } from '../i18n/LanguageContext';
import {
  EMAILJS_PUBLIC_KEY,
  EMAILJS_SERVICE_ID,
  EMAILJS_TEMPLATE_ID,
} from '../emailConfig';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  initialRole?: UserRole;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
  onShowOtpToast: (toast: OtpToastMessage) => void;
}

const ROLE_ICONS: Record<UserRole, typeof UserCheck> = {
  citizen: UserCheck,
  authority: Building2,
  admin: ShieldCheck,
};

export function AuthModal({
  isOpen,
  initialMode = 'signin',
  initialRole = 'citizen',
  onClose,
  onAuthSuccess,
  onShowOtpToast,
}: AuthModalProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [signInMethod, setSignInMethod] = useState<'password' | 'otp'>('password');

  // Sign Up fields
  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [ward, setWard] = useState(BENGALURU_WARDS[0].name);
  const [department, setDepartment] = useState<Department>(DEPARTMENTS[0]);

  // Sign In fields
  const [identifier, setIdentifier] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // OTP state
  const [otpStep, setOtpStep] = useState<'form' | 'verify'>('form');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [pendingSignInUserId, setPendingSignInUserId] = useState<string | null>(null);
  const [otpRecipientDisplay, setOtpRecipientDisplay] = useState('');
  const [targetEmail, setTargetEmail] = useState('');
  const [targetName, setTargetName] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [emailSentReal, setEmailSentReal] = useState(false);

  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setRole(initialRole);
      setOtpStep('form');
      setEnteredOtp('');
      setError('');
      setIsSendingOtp(false);
      setEmailSentReal(false);
    }
  }, [isOpen, initialMode, initialRole]);

  useEffect(() => {
    if (otpCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpCountdown]);

  if (!isOpen) return null;

  const dispatchOtp = async (
    recipientEmail: string,
    recipientName: string,
    recipientLabel: string,
    purpose: 'signup' | 'signin'
  ) => {
    const code = generateOtpCode();
    setGeneratedOtp(code);
    setEnteredOtp('');
    setOtpCountdown(60);
    setOtpRecipientDisplay(recipientLabel);
    setTargetEmail(recipientEmail);
    setTargetName(recipientName);
    setIsSendingOtp(true);
    setEmailSentReal(false);

    const hasValidKeys =
      EMAILJS_SERVICE_ID !== 'service_xxxxxxx' &&
      EMAILJS_TEMPLATE_ID !== 'template_xxxxxxx' &&
      EMAILJS_PUBLIC_KEY !== 'xxxxxxxxxxxxxxxxx';

    if (hasValidKeys) {
      try {
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            to_email: recipientEmail,
            to_name: recipientName || 'Citizen',
            otp_code: code,
          },
          EMAILJS_PUBLIC_KEY
        );
        setEmailSentReal(true);
        setIsSendingOtp(false);
        return true;
     } catch (err: any) {
  const reason = err?.text || err?.message || 'Unknown error';
  console.error('EmailJS delivery failed:', err);
  setError(`EmailJS Error: ${reason}`);
}
    }

    // Fallback toast if keys are not pasted yet or network fails
    onShowOtpToast({
      id: `otp_${Date.now()}`,
      code,
      recipient: recipientLabel,
      purpose,
      createdAt: Date.now(),
    });
    setIsSendingOtp(false);
    return true;
  };

  const handleSendSignUpOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isValidIndianMobile(mobile)) {
      setError('Enter a valid 10-digit Indian mobile number (e.g., +91 9876543210).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (!ward) {
      setError('Please select your Bengaluru ward or locality.');
      return;
    }
    if (role === 'authority' && !department) {
      setError('Please select your civic department.');
      return;
    }

    const dupErr = checkDuplicateAccount(email, mobile);
    if (dupErr) {
      setError(dupErr);
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const formattedMobile = normalizeMobile(mobile);
    await dispatchOtp(
      cleanEmail,
      fullName.trim(),
      `${cleanEmail} (${formattedMobile})`,
      'signup'
    );
    setOtpStep('verify');
  };

  const handlePasswordSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError('Enter your registered email address or mobile number.');
      return;
    }
    if (!signInPassword) {
      setError('Enter your password.');
      return;
    }

    const res = authenticateWithPassword(identifier, signInPassword);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onAuthSuccess(res.user);
  };

  const handleSendSignInOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError('Enter your registered email address or mobile number.');
      return;
    }

    const existing = findUserByIdentifier(identifier);
    if (!existing) {
      setError('No account found with that email or mobile number. Please sign up first.');
      return;
    }
    if (existing.status === 'suspended') {
      setError('This account has been suspended by the system administrator.');
      return;
    }

    setPendingSignInUserId(existing.id);
    await dispatchOtp(
      existing.email,
      existing.fullName,
      `${existing.email} (${existing.mobile})`,
      'signin'
    );
    setOtpStep('verify');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (enteredOtp.trim().length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    if (enteredOtp.trim() !== generatedOtp) {
      setError(
        emailSentReal
          ? 'Invalid OTP code. Please check the email sent to your inbox.'
          : 'Invalid OTP code. Check the notification banner at the top of the screen.'
      );
      return;
    }

    if (mode === 'signup') {
      const regRes = registerUser({
        role,
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile: normalizeMobile(mobile),
        password,
        ward,
        department: role === 'authority' ? department : undefined,
      });

      if (!regRes.ok) {
        setError(regRes.error);
        return;
      }
      onAuthSuccess(regRes.user);
    } else if (pendingSignInUserId) {
      const authRes = authenticateByUserId(pendingSignInUserId);
      if (!authRes.ok) {
        setError(authRes.error);
        return;
      }
      onAuthSuccess(authRes.user);
    }
  };

  const handleResendOtp = async () => {
    if (otpCountdown > 0 || isSendingOtp) return;
    setError('');
    await dispatchOtp(targetEmail, targetName, otpRecipientDisplay, mode);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#1E293B] px-6 py-4 text-white">
          <div>
            <h2 id="auth-modal-title" className="font-display text-lg font-bold tracking-tight">
              {otpStep === 'verify'
                ? t.auth.verifyTitle
                : mode === 'signup'
                  ? t.auth.signupTitle
                  : t.auth.signinTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">{t.auth.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Mode Switcher */}
          {otpStep === 'form' && (
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`rounded-md py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'signin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.auth.signInTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`rounded-md py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.auth.signUpTab}
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* OTP VERIFICATION SCREEN */}
          {otpStep === 'verify' ? (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <button
                type="button"
                onClick={() => {
                  setOtpStep('form');
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.auth.backToDetails}
              </button>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-start gap-2.5">
                  <MailCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-slate-800">
                      {t.auth.otpSentDesc}{' '}
                      <span className="font-semibold text-slate-900">{otpRecipientDisplay}</span>.
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {emailSentReal
                        ? 'Check your email inbox (or spam folder) on your phone/computer for the 6-digit code.'
                        : t.auth.otpCheckBanner}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="otp-input"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {t.auth.enterOtpLabel}
                </label>
                <input
                  id="otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoFocus
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.4em] text-slate-900 tabular-nums focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>
                  {otpCountdown > 0 ? (
                    <>
                      {t.auth.resendAvailableIn}{' '}
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {otpCountdown}s
                      </span>
                    </>
                  ) : (
                    t.auth.didNotReceive
                  )}
                </span>
                <button
                  type="button"
                  disabled={otpCountdown > 0 || isSendingOtp}
                  onClick={handleResendOtp}
                  className={`font-semibold transition-colors ${
                    otpCountdown > 0 || isSendingOtp
                      ? 'cursor-not-allowed text-slate-400'
                      : 'text-slate-900 underline underline-offset-2 hover:text-emerald-700'
                  }`}
                >
                  {isSendingOtp ? 'Sending...' : t.auth.resendOtp}
                </button>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-[#1E293B] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                {mode === 'signup' ? t.auth.verifyAndRegister : t.auth.verifyAndSignIn}
              </button>
            </form>
          ) : mode === 'signup' ? (
            /* SIGN UP FORM */
            <form onSubmit={handleSendSignUpOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  {t.auth.selectRole}
                </label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(['citizen', 'authority', 'admin'] as UserRole[]).map((roleId) => {
                    const Icon = ROLE_ICONS[roleId];
                    const active = role === roleId;
                    return (
                      <button
                        key={roleId}
                        type="button"
                        onClick={() => setRole(roleId)}
                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 mb-2 ${active ? 'text-emerald-400' : 'text-slate-600'}`}
                        />
                        <span className="text-sm font-semibold leading-tight">
                          {t.roles[roleId].label}
                        </span>
                        <span
                          className={`mt-0.5 text-[11px] leading-snug ${
                            active ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {t.roles[roleId].subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="signup-name" className="block text-xs font-medium text-slate-700 mb-1">
                    {t.auth.fullName}
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Rao"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                  />
                </div>
                <div>
                  <label htmlFor="signup-mobile" className="block text-xs font-medium text-slate-700 mb-1">
                    {t.auth.mobileNumber}
                  </label>
                  <div className="flex items-center rounded-lg border border-slate-300 focus-within:border-slate-800 focus-within:ring-2 focus-within:ring-slate-800/15">
                    <span className="border-r border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs font-medium text-slate-600 rounded-l-lg">
                      +91
                    </span>
                    <input
                      id="signup-mobile"
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="9876543210"
                      className="w-full rounded-r-lg px-3 py-2 font-mono text-sm text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="signup-email" className="block text-xs font-medium text-slate-700 mb-1">
                    {t.auth.emailAddress}
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                  />
                </div>
                <div>
                  <label htmlFor="signup-password" className="block text-xs font-medium text-slate-700 mb-1">
                    {t.auth.password}
                  </label>
                  <input
                    id="signup-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signup-ward" className="block text-xs font-medium text-slate-700 mb-1">
                  {t.auth.wardLocality}
                </label>
                <select
                  id="signup-ward"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                >
                  {BENGALURU_WARDS.map((w) => (
                    <option key={w.name} value={w.name}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>

              {role === 'authority' && (
                <div>
                  <label
                    htmlFor="signup-department"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    {t.auth.assignedDept}
                  </label>
                  <select
                    id="signup-department"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as Department)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isSendingOtp}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E293B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
              >
                {isSendingOtp && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSendingOtp ? 'Sending OTP to Email...' : t.auth.sendVerificationOtp}
              </button>
            </form>
          ) : (
            /* SIGN IN FORM */
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <button
                  type="button"
                  onClick={() => {
                    setSignInMethod('password');
                    setError('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    signInMethod === 'password'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  {t.auth.passwordLogin}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSignInMethod('otp');
                    setError('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    signInMethod === 'otp'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  {t.auth.signInWithOtp}
                </button>
              </div>

              {signInMethod === 'password' ? (
                <form onSubmit={handlePasswordSignIn} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signin-identifier"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      {t.auth.emailOrMobile}
                    </label>
                    <input
                      id="signin-identifier"
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="name@example.com or 9876543210"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signin-password"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      {t.auth.password}
                    </label>
                    <input
                      id="signin-password"
                      type="password"
                      required
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#1E293B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    {t.auth.signInTab}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSendSignInOtp} className="space-y-4">
                  <div>
                    <label
                      htmlFor="signin-otp-identifier"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      {t.auth.emailOrMobile}
                    </label>
                    <input
                      id="signin-otp-identifier"
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="name@example.com or 9876543210"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-800/15"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSendingOtp}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E293B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60"
                  >
                    {isSendingOtp && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isSendingOtp ? 'Sending OTP to Email...' : t.auth.sendLoginOtp}
                  </button>
                </form>
              )}

              <p className="pt-2 text-center text-xs text-slate-500">
                {t.auth.newToPlatform}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className="font-semibold text-slate-900 underline underline-offset-2 hover:text-emerald-700"
                >
                  {t.auth.createAccount}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}