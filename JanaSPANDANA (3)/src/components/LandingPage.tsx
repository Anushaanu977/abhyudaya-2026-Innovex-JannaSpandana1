import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  MapPin,
  Search,
  ThumbsUp,
} from 'lucide-react';
import { CivicIssue, IssueCategory, IssueStatus, UserRole } from '../types';
import { ISSUE_CATEGORIES } from '../constants/bengaluru';
import { useLanguage } from '../i18n/LanguageContext';
import { compareByCommunityPriority } from '../utils/priority';
import { BengaluruMap } from './BengaluruMap';
import { IssueCard } from './IssueCard';
import { LanguageToggle } from './LanguageToggle';

const HERO_IMAGE_PATH = '/src/assets/images/bengaluru_civic_avenue_1796486883915.jpg';

interface LandingPageProps {
  issues: CivicIssue[];
  onOpenAuth: (mode: 'signin' | 'signup', role?: UserRole) => void;
  onSelectIssue: (issue: CivicIssue) => void;
}

export function LandingPage({
  issues,
  onOpenAuth,
  onSelectIssue,
}: LandingPageProps) {
  const { t } = useLanguage();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const metrics = useMemo(() => {
    const total = issues.length;
    const inProgress = issues.filter(
      (i) => i.status === 'reported' || i.status === 'in_progress' || i.status === 'reopened'
    ).length;
    const pendingVerification = issues.filter(
      (i) => i.status === 'pending_verification'
    ).length;
    const verifiedFixed = issues.filter((i) => i.status === 'verified_fixed').length;
    return { total, inProgress, pendingVerification, verifiedFixed };
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues
      .filter((issue) => {
        if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false;
        if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
        if (q) {
          const hay = `${issue.id} ${issue.title} ${issue.ward} ${issue.landmark} ${issue.department}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort(compareByCommunityPriority);
  }, [issues, categoryFilter, statusFilter, searchQuery]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#1E293B] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              {t.nav.howItWorks}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('live-map')}
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              {t.nav.liveMap}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('public-feed')}
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              {t.nav.publicFeed}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'authority')}
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              {t.nav.authorityPortal}
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageToggle variant="dark" />
            <button
              type="button"
              onClick={() => onOpenAuth('signin', 'citizen')}
              className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              {t.nav.signIn}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section — Clean Title, Tagline & Single Simple Line */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <h1 className="font-display text-[clamp(2.4rem,4.2vw,3.6rem)] font-extrabold leading-[1.06] tracking-tight text-slate-900 text-balance">
                  {t.landing.heroTitle}
                </h1>
                <p className="mt-3 font-display text-lg font-semibold text-emerald-700 sm:text-xl text-balance">
                  {t.landing.heroTagline}
                </p>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600">
                  {t.landing.heroOneLiner}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup', 'citizen')}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1E293B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                  >
                    {t.landing.ctaReport}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('live-map')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                  >
                    <MapPin className="h-4 w-4 text-slate-600" />
                    {t.landing.ctaLiveMap}
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup', 'authority')}
                    className="font-semibold text-slate-700 underline underline-offset-2 hover:text-slate-900"
                  >
                    {t.landing.wardOfficerReg}
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup', 'admin')}
                    className="font-semibold text-slate-700 underline underline-offset-2 hover:text-slate-900"
                  >
                    {t.landing.adminAccess}
                  </button>
                </div>
              </div>

              {/* Hero Media Slot */}
              <div className="lg:col-span-6">
                <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 sm:h-96 lg:h-full lg:min-h-[380px]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Morning view of a sunlit rain-tree lined civic avenue in Bengaluru"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950 p-8 text-center text-white">
                      <MapPin className="h-10 w-10 text-emerald-400 mb-3" />
                      <p className="font-display text-xl font-bold">{t.brand}</p>
                      <p className="mt-1 text-sm text-slate-300">{t.landing.heroCaption}</p>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-5">
                    <p className="text-xs font-medium text-slate-200">
                      {t.landing.heroCaption}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Live Transparency Counter Strip */}
            <div className="mt-10 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-[#F8FAFC] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              <div className="px-5 py-4">
                <p className="text-xs font-medium text-slate-500">{t.landing.totalReported}</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900">
                  {metrics.total}
                </p>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs font-medium text-slate-500">{t.landing.inProgress}</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-amber-600">
                  {metrics.inProgress}
                </p>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs font-medium text-slate-500">
                  {t.landing.awaitingVerification}
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-800">
                  {metrics.pendingVerification}
                </p>
              </div>
              <div className="px-5 py-4">
                <p className="text-xs font-medium text-slate-500">{t.landing.verifiedFixed}</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-emerald-600">
                  {metrics.verifiedFixed}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How Janaspandana Works — 3-Step Accountability Process */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t.landing.howTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {t.landing.howSubtitle}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-500">01</span>
                <Camera className="h-5 w-5 text-slate-700" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                {t.landing.step1Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t.landing.step1Desc}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-500">02</span>
                <ThumbsUp className="h-5 w-5 text-amber-600" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                {t.landing.step2Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t.landing.step2Desc}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-500">03</span>
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                {t.landing.step3Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t.landing.step3Desc}
              </p>
            </div>
          </div>
        </section>

        {/* Live Bengaluru Map Preview */}
        <section id="live-map" className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {t.landing.mapTitle}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">{t.landing.mapSubtitle}</p>
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-500">
                {t.landing.showingReports(issues.length)}
              </div>
            </div>

            <BengaluruMap
              issues={issues}
              onSelectIssue={onSelectIssue}
              heightClass="h-[440px]"
            />
          </div>
        </section>

        {/* Public Transparency Feed */}
        <section id="public-feed" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {t.landing.feedTitle}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{t.landing.feedSubtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.landing.searchPlaceholder}
                  aria-label={t.landing.searchPlaceholder}
                  className="w-52 rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-slate-800 focus:outline-none"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'all')}
                aria-label={t.landing.allCategories}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-slate-800 focus:outline-none"
              >
                <option value="all">{t.landing.allCategories}</option>
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {t.categories[cat.id].shortLabel}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as IssueStatus | 'all')}
                aria-label={t.landing.allStatuses}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-slate-800 focus:outline-none"
              >
                <option value="all">{t.landing.allStatuses}</option>
                <option value="reported">{t.status.reported}</option>
                <option value="in_progress">{t.status.in_progress}</option>
                <option value="pending_verification">{t.status.pending_verification}</option>
                <option value="verified_fixed">{t.status.verified_fixed}</option>
                <option value="reopened">{t.status.reopened}</option>
              </select>
            </div>
          </div>

          {filteredIssues.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <MapPin className="mx-auto h-9 w-9 text-slate-400" />
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                {issues.length === 0 ? t.landing.emptyTitle : t.landing.emptyFilteredTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                {issues.length === 0 ? t.landing.emptyDesc : t.landing.emptyFilteredDesc}
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                {issues.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signup', 'citizen')}
                    className="rounded-lg bg-[#1E293B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    {t.landing.reportFirstBtn}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryFilter('all');
                      setStatusFilter('all');
                      setSearchQuery('');
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    {t.landing.resetFiltersBtn}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredIssues.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  currentUser={null}
                  onSelect={onSelectIssue}
                  onUpvote={() => onOpenAuth('signin', 'citizen')}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Quiet Civic Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-sm font-bold text-slate-900">{t.brand}</p>
            <p className="mt-1">{t.landing.footerTagline}</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'citizen')}
              className="font-medium text-slate-700 hover:text-slate-900"
            >
              {t.landing.citizenPortal}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'authority')}
              className="font-medium text-slate-700 hover:text-slate-900"
            >
              {t.landing.civicAuthority}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup', 'admin')}
              className="font-medium text-slate-700 hover:text-slate-900"
            >
              {t.landing.systemAdmin}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
