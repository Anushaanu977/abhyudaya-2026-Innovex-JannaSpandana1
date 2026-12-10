import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FilePlus2,
  LogOut,
  MapPin,
  Search,
} from 'lucide-react';
import { CivicIssue, IssueCategory, IssueStatus, User } from '../types';
import { ISSUE_CATEGORIES } from '../constants/bengaluru';
import { toggleUpvote } from '../utils/storage';
import { compareByCommunityPriority } from '../utils/priority';
import { useLanguage } from '../i18n/LanguageContext';
import { BengaluruMap } from './BengaluruMap';
import { IssueCard } from './IssueCard';
import { ReportIssueForm } from './ReportIssueForm';
import { LanguageToggle } from './LanguageToggle';

type CitizenTab = 'feed' | 'report' | 'my_reports' | 'map';

interface CitizenDashboardProps {
  currentUser: User;
  issues: CivicIssue[];
  onLogout: () => void;
  onSelectIssue: (issue: CivicIssue) => void;
  requestedTab?: CitizenTab | null;
  onTabRequestHandled?: () => void;
}

export function CitizenDashboard({
  currentUser,
  issues,
  onLogout,
  onSelectIssue,
  requestedTab,
  onTabRequestHandled,
}: CitizenDashboardProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<CitizenTab>('feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'upvotes' | 'newest'>('priority');
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab);
      onTabRequestHandled?.();
    }
  }, [requestedTab, onTabRequestHandled]);

  const myReports = useMemo(
    () => issues.filter((i) => i.reporterId === currentUser.id),
    [issues, currentUser.id]
  );

  const pendingVerificationIssues = useMemo(
    () => issues.filter((i) => i.status === 'pending_verification'),
    [issues]
  );

  const filteredFeed = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = issues.filter((issue) => {
      if (categoryFilter !== 'all' && issue.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
      if (q) {
        const hay = `${issue.id} ${issue.title} ${issue.ward} ${issue.landmark} ${issue.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'priority') {
        return compareByCommunityPriority(a, b);
      }
      if (sortBy === 'upvotes') {
        if (b.upvotes.length !== a.upvotes.length) {
          return b.upvotes.length - a.upvotes.length;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [issues, searchQuery, categoryFilter, statusFilter, sortBy]);

  const handleUpvote = (issueId: string) => {
    toggleUpvote(issueId, currentUser.id);
  };

  const navItems: { id: CitizenTab; label: string }[] = [
    { id: 'feed', label: t.citizen.tabFeed },
    { id: 'report', label: t.citizen.tabReport },
    { id: 'my_reports', label: t.citizen.tabMyReports },
    { id: 'map', label: t.citizen.tabMap },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#1E293B] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          <nav
            aria-label="Citizen dashboard navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'border-emerald-400 text-white font-semibold'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle variant="dark" />
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700 hover:text-white whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.nav.logout}
            </button>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="flex overflow-x-auto border-t border-slate-700/80 px-4 md:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`border-b-2 px-3 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'border-emerald-400 text-white'
                  : 'border-transparent text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Citizen Context & Summary Strip */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {t.citizen.workspaceLabel} · {currentUser.ward}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
              {t.citizen.welcome}, {currentUser.fullName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div>
              <span className="text-xs text-slate-500">{t.citizen.bengaluruReports}</span>
              <p className="font-mono text-xl font-bold tabular-nums text-slate-900">
                {issues.length}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="text-xs text-slate-500">{t.citizen.myReportsCount}</span>
              <p className="font-mono text-xl font-bold tabular-nums text-slate-900">
                {myReports.length}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="text-xs text-slate-500">{t.citizen.needsVerification}</span>
              <p className="font-mono text-xl font-bold tabular-nums text-amber-600">
                {pendingVerificationIssues.length}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
            <div>
              <span className="text-xs text-slate-500">{t.citizen.verifiedFixed}</span>
              <p className="font-mono text-xl font-bold tabular-nums text-emerald-600">
                {issues.filter((i) => i.status === 'verified_fixed').length}
              </p>
            </div>
          </div>
        </div>

        {/* Submission Success Banner */}
        {justSubmittedId && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <span>{t.citizen.submittedBanner(justSubmittedId)}</span>
            </div>
            <button
              type="button"
              onClick={() => setJustSubmittedId(null)}
              className="text-xs font-semibold text-emerald-800 underline"
            >
              {t.citizen.dismiss}
            </button>
          </div>
        )}

        {/* TAB 1: COMMUNITY FEED */}
        {activeTab === 'feed' && (
          <section className="space-y-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.landing.searchPlaceholder}
                    aria-label={t.landing.searchPlaceholder}
                    className="w-60 rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-slate-800 focus:outline-none"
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

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'upvotes' | 'newest' | 'priority')}
                  aria-label="Sort community feed"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-slate-800 focus:outline-none"
                >
                  <option value="upvotes">{t.citizen.sortUpvotes}</option>
                  <option value="newest">{t.citizen.sortNewest}</option>
                  <option value="priority">{t.citizen.sortPriority}</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('report')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                <FilePlus2 className="h-4 w-4" />
                {t.citizen.reportNewBtn}
              </button>
            </div>

            {filteredFeed.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <MapPin className="mx-auto h-9 w-9 text-slate-400" />
                <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {issues.length === 0
                    ? 'No civic issues reported in Bengaluru yet.'
                    : 'No issues match your current filters.'}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                  {issues.length === 0
                    ? 'Be the first citizen to document a street issue in your ward with photo, voice note, and GPS proof.'
                    : 'Adjust your search or category filter to view other reports.'}
                </p>
                <div className="mt-6">
                  {issues.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('report')}
                      className="rounded-lg bg-[#1E293B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                    >
                      Report First Issue
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setCategoryFilter('all');
                        setStatusFilter('all');
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredFeed.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    currentUser={currentUser}
                    onSelect={onSelectIssue}
                    onUpvote={handleUpvote}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: REPORT NEW ISSUE */}
        {activeTab === 'report' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <ReportIssueForm
              currentUser={currentUser}
              existingIssues={issues}
              onIssueCreated={(created) => {
                setJustSubmittedId(created.id);
                setActiveTab('my_reports');
              }}
              onSelectExistingIssue={onSelectIssue}
            />
          </section>
        )}

        {/* TAB 3: MY REPORTS */}
        {activeTab === 'my_reports' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  My Reported Issues ({myReports.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Track status updates, inspect authority repair photos, and verify fixes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('report')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
              >
                <FilePlus2 className="h-4 w-4" />
                Report Another Issue
              </button>
            </div>

            {myReports.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <FilePlus2 className="mx-auto h-9 w-9 text-slate-400" />
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  You have not submitted any reports yet.
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                  Spotted a pothole, garbage pile, broken streetlight, or leaking water pipe in{' '}
                  {currentUser.ward}? Log it now for transparent tracking.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('report')}
                  className="mt-6 rounded-lg bg-[#1E293B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Report New Issue
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {myReports.map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    currentUser={currentUser}
                    onSelect={onSelectIssue}
                    onUpvote={handleUpvote}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: BENGALURU ISSUE MAP */}
        {activeTab === 'map' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Bengaluru Civic Issue Map
                </h2>
                <p className="text-xs text-slate-500">
                  Click any map pin to view photo evidence, listen to voice notes, upvote, or verify
                  repairs.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'all')}
                  aria-label="Filter map by category"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="all">All Categories</option>
                  {ISSUE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.shortLabel}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as IssueStatus | 'all')}
                  aria-label="Filter map by status"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="all">All Statuses</option>
                  <option value="reported">Reported</option>
                  <option value="in_progress">In Progress</option>
                  <option value="pending_verification">Pending Verification</option>
                  <option value="verified_fixed">Verified Fixed</option>
                  <option value="reopened">Reopened</option>
                </select>
              </div>
            </div>

            <BengaluruMap
              issues={filteredFeed}
              onSelectIssue={onSelectIssue}
              heightClass="h-[540px]"
            />
          </section>
        )}
      </main>
    </div>
  );
}
