import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  LogOut,
  MapPin,
  Search,
  Volume2,
  Wrench,
  X,
} from 'lucide-react';
import { CivicIssue, IssueStatus, User } from '../types';
import {
  formatDateTime,
  STATUS_META,
} from '../constants/bengaluru';
import {
  authorityMarkInProgress,
  authoritySubmitResolution,
  compressImageToDataUrl,
} from '../utils/storage';
import { compareByCommunityPriority, evaluateIssuePriority } from '../utils/priority';
import { useLanguage } from '../i18n/LanguageContext';
import { BengaluruMap } from './BengaluruMap';
import { LanguageToggle } from './LanguageToggle';

type AuthorityTab = 'queue' | 'resolved' | 'map';

interface AuthorityDashboardProps {
  currentUser: User;
  issues: CivicIssue[];
  onLogout: () => void;
  onSelectIssue: (issue: CivicIssue) => void;
}

export function AuthorityDashboard({
  currentUser,
  issues,
  onLogout,
  onSelectIssue,
}: AuthorityDashboardProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<AuthorityTab>('queue');
  const [scope, setScope] = useState<'department' | 'all'>('department');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Action modal state
  const [actionIssue, setActionIssue] = useState<CivicIssue | null>(null);
  const [actionType, setActionType] = useState<'progress' | 'resolve'>('progress');
  const [remarks, setRemarks] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [afterPhotoDataUrl, setAfterPhotoDataUrl] = useState('');
  const [actionError, setActionError] = useState('');
  const [processingImg, setProcessingImg] = useState(false);

  const scopedIssues = useMemo(() => {
    if (scope === 'department' && currentUser.department) {
      return issues.filter((i) => i.department === currentUser.department);
    }
    return issues;
  }, [issues, scope, currentUser.department]);

  const stats = useMemo(() => {
    return {
      reported: scopedIssues.filter((i) => i.status === 'reported').length,
      inProgress: scopedIssues.filter((i) => i.status === 'in_progress').length,
      reopened: scopedIssues.filter((i) => i.status === 'reopened').length,
      pendingVerification: scopedIssues.filter((i) => i.status === 'pending_verification').length,
      verifiedFixed: scopedIssues.filter((i) => i.status === 'verified_fixed').length,
    };
  }, [scopedIssues]);

  const queueIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedIssues
      .filter((issue) => {
        if (activeTab === 'queue') {
          if (issue.status === 'verified_fixed') return false;
        } else if (activeTab === 'resolved') {
          if (issue.status !== 'verified_fixed' && issue.status !== 'pending_verification') {
            return false;
          }
        }
        if (statusFilter !== 'all' && issue.status !== statusFilter) return false;
        if (q) {
          const hay = `${issue.id} ${issue.title} ${issue.ward} ${issue.landmark}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort(compareByCommunityPriority);
  }, [scopedIssues, activeTab, statusFilter, searchQuery]);

  const openActionModal = (issue: CivicIssue, type: 'progress' | 'resolve') => {
    setActionIssue(issue);
    setActionType(type);
    setRemarks(issue.authorityRemarks || '');
    setTargetDate(issue.estimatedCompletionDate || '');
    setAfterPhotoDataUrl('');
    setActionError('');
  };

  const handleAfterPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError('');
    setProcessingImg(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 1024, 0.76);
      setAfterPhotoDataUrl(dataUrl);
    } catch {
      setActionError('Unable to read image file. Upload a standard JPG or PNG photo.');
    } finally {
      setProcessingImg(false);
    }
  };

  const handleSubmitAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionIssue) return;
    setActionError('');

    if (actionType === 'progress') {
      if (remarks.trim().length < 5) {
        setActionError('Please enter a brief official status note for citizens.');
        return;
      }
      const res = authorityMarkInProgress(actionIssue.id, currentUser, remarks, targetDate);
      if (!res.ok) {
        setActionError(res.error);
        return;
      }
      setActionIssue(null);
    } else {
      if (!afterPhotoDataUrl) {
        setActionError(
          'An after-repair proof photograph is mandatory before submitting for citizen verification.'
        );
        return;
      }
      if (remarks.trim().length < 5) {
        setActionError('Please describe the repair work completed.');
        return;
      }
      const res = authoritySubmitResolution(
        actionIssue.id,
        currentUser,
        remarks,
        afterPhotoDataUrl
      );
      if (!res.ok) {
        setActionError(res.error);
        return;
      }
      setActionIssue(null);
    }
  };

  const navItems: { id: AuthorityTab; label: string }[] = [
    { id: 'queue', label: t.authority.tabQueue },
    { id: 'resolved', label: t.authority.tabResolved },
    { id: 'map', label: t.authority.tabMap },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#1E293B] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('queue')}
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          <nav
            aria-label="Civic Authority navigation"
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
        {/* Officer Identity & Department Scope */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              {t.authority.consoleLabel} · {currentUser.department || t.authority.allBengaluru} ·{' '}
              {currentUser.ward}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
              {t.authority.officerPrefix} {currentUser.fullName}
            </h1>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setScope('department')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                scope === 'department'
                  ? 'bg-[#1E293B] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.authority.myDepartment}
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                scope === 'all'
                  ? 'bg-[#1E293B] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.authority.allBengaluru}
            </button>
          </div>
        </div>

        {/* 5-Column KPI Strip */}
        <div className="mb-8 grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          <div className="px-4 py-4">
            <p className="text-xs text-slate-500">{t.authority.newReported}</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-600">
              {stats.reported}
            </p>
          </div>
          <div className="px-4 py-4">
            <p className="text-xs text-slate-500">{t.authority.inProgress}</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">
              {stats.inProgress}
            </p>
          </div>
          <div className="px-4 py-4">
            <p className="text-xs text-slate-500">{t.authority.reopened}</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-red-600">
              {stats.reopened}
            </p>
          </div>
          <div className="px-4 py-4">
            <p className="text-xs text-slate-500">{t.authority.pendingVerification}</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-800">
              {stats.pendingVerification}
            </p>
          </div>
          <div className="px-4 py-4">
            <p className="text-xs text-slate-500">{t.authority.verifiedFixed}</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600">
              {stats.verifiedFixed}
            </p>
          </div>
        </div>

        {activeTab === 'map' ? (
          <BengaluruMap
            issues={scopedIssues}
            onSelectIssue={onSelectIssue}
            heightClass="h-[520px]"
          />
        ) : (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search issue ID, ward, landmark..."
                    aria-label="Search department queue"
                    className="w-60 rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-slate-800 focus:outline-none"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as IssueStatus | 'all')}
                  aria-label="Filter queue by status"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  <option value="all">All Statuses</option>
                  <option value="reported">Reported</option>
                  <option value="in_progress">In Progress</option>
                  <option value="reopened">Reopened</option>
                  <option value="pending_verification">Pending Verification</option>
                  <option value="verified_fixed">Verified Fixed</option>
                </select>
              </div>
              <p className="text-xs text-slate-500">
                Sorted by reopened alerts &amp; highest community upvotes
              </p>
            </div>

            {queueIssues.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <ClipboardCheck className="mx-auto h-9 w-9 text-slate-400" />
                <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {scopedIssues.length === 0
                    ? 'No civic complaints assigned yet.'
                    : 'No complaints match your selected view.'}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                  {scopedIssues.length === 0
                    ? `Citizen reports filed under ${currentUser.department || 'Bengaluru departments'} will appear here automatically with photo, voice, and GPS coordinates.`
                    : 'Switch tabs or clear your filter to inspect other tickets.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {queueIssues.map((issue) => {
                  const statusMeta = STATUS_META[issue.status];
                  const priority = evaluateIssuePriority(issue);
                  return (
                    <div
                      key={issue.id}
                      className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-start"
                    >
                      <img
                        src={issue.beforePhotoDataUrl}
                        alt={issue.title}
                        referrerPolicy="no-referrer"
                        className="h-44 w-full shrink-0 rounded-lg border border-slate-200 object-cover lg:h-36 lg:w-52"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-800">{issue.id}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold ${statusMeta.textClass}`}>
                            {t.status[issue.status]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold ${priority.textClass}`}>
                            {t.priority[priority.level]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-700">
                            {t.condition[priority.condition].shortLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-slate-800 tabular-nums">
                            {issue.upvotes.length}{' '}
                            {issue.upvotes.length === 1 ? t.issueCard.upvote : t.issueCard.upvotes}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDateTime(issue.createdAt)}</span>
                        </div>

                        <h3 className="mt-1.5 font-display text-base font-bold text-slate-900">
                          {issue.title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                          {issue.description}
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {issue.ward} — {issue.landmark}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                            {issue.latitude.toFixed(5)}, {issue.longitude.toFixed(5)}
                          </span>
                          <span>{issue.department}</span>
                        </div>

                        {issue.voiceNoteDataUrl && (
                          <div className="mt-3 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                            <Volume2 className="h-4 w-4 shrink-0 text-slate-600" />
                            <audio controls src={issue.voiceNoteDataUrl} className="h-8 w-full max-w-sm" />
                          </div>
                        )}

                        {issue.status === 'reopened' && issue.verifications[0] && (
                          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                            <span className="font-semibold">
                              Reopened by {issue.verifications[0].verifierName}:
                            </span>{' '}
                            {issue.verifications[0].comment}
                          </div>
                        )}
                      </div>

                      {/* Authority Actions */}
                      <div className="flex flex-row flex-wrap items-center gap-2 lg:w-52 lg:flex-col lg:items-stretch">
                        {(issue.status === 'reported' || issue.status === 'reopened') && (
                          <button
                            type="button"
                            onClick={() => openActionModal(issue, 'progress')}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 whitespace-nowrap"
                          >
                            <Wrench className="h-3.5 w-3.5" />
                            Mark In Progress
                          </button>
                        )}

                        {issue.status !== 'verified_fixed' && (
                          <button
                            type="button"
                            onClick={() => openActionModal(issue, 'resolve')}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Upload After-Repair Proof
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onSelectIssue(issue)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Inspect Full Audit
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Authority Action Modal */}
      {actionIssue && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="authority-action-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#1E293B] px-5 py-4 text-white">
              <div>
                <p className="font-mono text-xs text-slate-300">{actionIssue.id}</p>
                <h2 id="authority-action-title" className="font-display text-base font-bold">
                  {actionType === 'progress'
                    ? 'Acknowledge & Mark In Progress'
                    : 'Submit Resolution & Proof-of-Work Photo'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActionIssue(null)}
                aria-label="Close authority update modal"
                className="rounded-lg p-1 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitAction} className="space-y-4 p-5">
              <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">{actionIssue.title}</p>
                <p className="mt-0.5 text-slate-500">
                  {actionIssue.ward} · {actionIssue.landmark}
                </p>
              </div>

              {actionError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {actionError}
                </div>
              )}

              {actionType === 'progress' && (
                <div>
                  <label
                    htmlFor="auth-target-date"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Estimated Completion Date (Optional)
                  </label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="auth-target-date"
                      type="date"
                      value={targetDate}
                      onChange={(e) => setTargetDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-slate-800 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {actionType === 'resolve' && (
                <div>
                  <span className="block text-xs font-medium text-slate-700 mb-1.5">
                    After-Repair Street Photo (Mandatory) <span className="text-red-600">*</span>
                  </span>
                  {afterPhotoDataUrl ? (
                    <div className="space-y-2">
                      <img
                        src={afterPhotoDataUrl}
                        alt="After repair proof preview"
                        className="h-44 w-full rounded-lg border border-slate-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setAfterPhotoDataUrl('')}
                        className="text-xs font-medium text-red-600 underline"
                      >
                        Choose a different photo
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center hover:bg-slate-100/70">
                      <Camera className="h-6 w-6 text-slate-500" />
                      <span className="mt-2 text-xs font-semibold text-slate-800">
                        {processingImg ? 'Processing photo...' : 'Upload After-Repair Photo'}
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-500">
                        Citizens will compare this side-by-side with the original report
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAfterPhotoUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-remarks"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Official Work Remarks <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="auth-remarks"
                  rows={3}
                  required
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder={
                    actionType === 'progress'
                      ? 'e.g. Junior engineer inspected site; cold-mix asphalt crew scheduled.'
                      : 'e.g. Pothole filled, compacted, and street levelled. Ready for citizen inspection.'
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-800 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActionIssue(null)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors ${
                    actionType === 'progress'
                      ? 'bg-[#1E293B] hover:bg-slate-800'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {actionType === 'progress'
                    ? 'Confirm In Progress'
                    : 'Submit for Citizen Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
