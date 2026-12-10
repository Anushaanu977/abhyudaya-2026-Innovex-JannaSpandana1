import { Check, Copy, MessageSquare, X } from 'lucide-react';
import { useState } from 'react';
import { OtpToastMessage } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface OtpToastBannerProps {
  toast: OtpToastMessage | null;
  onDismiss: () => void;
}

export function OtpToastBanner({ toast, onDismiss }: OtpToastBannerProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  if (!toast) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(toast.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-xl border border-slate-700 bg-[#1E293B] px-4 py-3.5 text-white shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600/20 text-emerald-400">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-300">
              {t.auth.otpToastPrefix} · {toast.recipient}
            </p>
            <p className="mt-0.5 text-sm text-white">
              {t.auth.otpToastBody}{' '}
              <span className="font-mono text-base font-bold tracking-widest text-emerald-400 tabular-nums">
                {toast.code}
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-slate-600 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                {t.auth.copied}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {t.auth.copy}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss OTP notification"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
