import { Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageToggleProps {
  variant?: 'dark' | 'light';
}

export function LanguageToggle({ variant = 'dark' }: LanguageToggleProps) {
  const { lang, t, toggleLang } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      aria-label={lang === 'en' ? 'Switch language to Kannada' : 'Switch language to English'}
      title={lang === 'en' ? 'ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ' : 'Switch to English'}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
        variant === 'dark'
          ? 'border-slate-600 text-slate-200 hover:bg-slate-700 hover:text-white'
          : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
      }`}
    >
      <Globe className="h-3.5 w-3.5 shrink-0" />
      <span>{t.switchLangLabel}</span>
    </button>
  );
}
