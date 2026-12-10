import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Eye,
  LogOut,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  CivicIssue,
  Department,
  IssueSeverity,
  IssueStatus,
  User,
  UserRole,
} from '../types';
import {
  DEPARTMENTS,
  formatDateTime,
  SEVERITY_META,
  STATUS_META,
} from '../constants/bengaluru';
import {
  adminDeleteIssue,
  adminUpdateIssue,
  deleteUserAccount,
  exportPlatformBackup,
  resetAllPlatformData,
  updateUserStatus,
} from '../utils/storage';
import { useLanguage } from '../i18n/LanguageContext';
import { BengaluruMap } from './BengaluruMap';
import { LanguageToggle } from './LanguageToggle';

type AdminTab = 'overview' | 'issues' | 'users' | 'map';

interface AdminDashboardProps {
  currentUser: User;
  issues: CivicIssue[];
  users: User[];
  onLogout: () => void;
  onSelectIssue: (issue: CivicIssue) => void;
  onPlatformReset: () => void;
}

export function AdminDashboard({
  currentUser,
  issues,
  users,
  onLogout,
  onSelectIssue,
  onPlatformReset,
}: AdminDashboardProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [issueSearch, setIssueSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<UserRole | 'all'>('all');

  // Confirmation modals (no window.confirm)
  const [confirmDeleteIssueId, setConfirmDeleteIssueId] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const summary = useMemo(() => {
    const totalIssues = issues.length;
    const openIssues = issues.filter(
      (i) => i.status === 'reported' || i.status === 'in_progress' || i.status === 'reopened'
    ).length;
    const pendingVerification = issues.filter(
      (i) => i.status === 'pending_verification'
    ).length;
    const verifiedFixed = issues.filter((i) => i.status === 'verified_fixed').length;
    const totalUpvotes = issues.reduce((sum, i) => sum + i.upvotes.length, 0);
    return {
      totalIssues,
      openIssues,
      pendingVerification,
      verifiedFixed,
      totalUpvotes,
      totalUsers: users.length,
      citizens: users.filter((u) => u.role === 'citizen').length,
      authorities: users.filter((u) => u.role === 'authority').length,
    };
  }, [issues, users]);

  const departmentBreakdown = useMemo(() => {
    return DEPARTMENTS.map((dept) => {
      const deptIssues = issues.filter((i) => i.department === dept);
      const total = deptIssues.length;
      const open = deptIssues.filter((i) => i.status === 'reported').length;
      const inProgress = deptIssues.filter((i) => i.status === 'in_progress').length;
      const pending = deptIssues.filter((i) => i.status === 'pending_verification').length;
      const verified = deptIssues.filter((i) => i.status === 'verified_fixed').length;
      const reopened = deptIssues.filter((i) => i.status === 'reopened').length;
      const rate = total > 0 ? Math.round((verified / total) * 100) : 0;
      return { dept, total, open, inProgress, pending, verified, reopened, rate };
    });
  }, [issues]);

  const wardBreakdown = useMemo(() => {
    const map = new Map<string, { total: number; verified: number; reopened: number }>();
    issues.forEach((issue) => {
      const current = map.get(issue.ward) || { total: 0, verified: 0, reopened: 0 };
      current.total += 1;
      if (issue.status === 'verified_fixed') current.verified += 1;
      if (issue.status === 'reopened') current.reopened += 1;
      map.set(issue.ward, current);
    });
    return Array.from(map.entries())
      .map(([ward, data]) => ({ ward, ...data }))
      .sort((a, b) => b.total - a.total);
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const q = issueSearch.trim().toLowerCase();
    if (!q) return issues;
    return issues.filter((i) =>
      `${i.id} ${i.title} ${i.ward} ${i.department} ${i.reporterName}`.toLowerCase().includes(q)
    );
  }, [issues, issueSearch]);

  const filteredUsers = useMemo(() => {
    if (userRoleFilter === 'all') return users;
    return users.filter((u) => u.role === userRoleFilter);
  }, [users, userRoleFilter]);

  const handleExportJson = () => {
    const json = exportPlatformBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `janaspandana-bengaluru-audit-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: t.admin.tabOverview },
    { id: 'issues', label: t.admin.tabIssues },
    { id: 'users', label: t.admin.tabUsers },
    { id: 'map', label: t.admin.tabMap },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#1E293B] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          <nav
            aria-label="System Admin navigation"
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
        {/* Admin Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold text-slate-500">{t.admin.consoleLabel}</p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
              {currentUser.fullName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              {t.admin.exportAudit}
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.admin.resetData}
            </button>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Platform Counters */}
            <div className="grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 lg:grid-cols-6 sm:divide-x sm:divide-y-0">
              <div className="px-4 py-4">
                <p className="text-xs text-slate-500">{t.admin.totalReports}</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                  {summary.totalIssues}
                </p>
              </div>
              <div className="px-4 py-4">
                <p className="text-xs text-slate-500">{t.admin.activeOpen}</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-600">
                  {summary.openIssues}
                </p>
              </div>
              <div className="px-4 py-4">
                <p className="text-xs text-slate-500">{t.admin.pendingVerify}</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-800">
                  {summary.pendingVerification}
                </p>
              </div>
              <div className="px-4 py-4">
                <p className="text-xs text-slate-500">{t.admin.verifiedFixed}</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600">
                  {summary.verifiedFixed}
                </p>
              </div>
              <div className="px-4 py-4">
                <p className="text-xs text-slate-500">{t.admin.registeredUsers}</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                  {summary.totalUsers}
                </p>
              </div>
              <div className="px-4 py-4">
                <p className="text-xs text-slate-500">{t.admin.totalUpvotes}</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900">
                  {summary.totalUpvotes}
                </p>
              </div>
            </div>

            {/* Department Performance Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Department Accountability Matrix
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Live metrics across BBMP, BESCOM, and BWSSB based strictly on citizen-verified
                  closures.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-5 py-3">Department</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3 text-right">Reported</th>
                      <th className="px-4 py-3 text-right">In Progress</th>
                      <th className="px-4 py-3 text-right">Pending Verify</th>
                      <th className="px-4 py-3 text-right">Reopened</th>
                      <th className="px-4 py-3 text-right">Verified Fixed</th>
                      <th className="px-5 py-3 text-right">Verified Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {departmentBreakdown.map((row) => (
                      <tr key={row.dept} className="hover:bg-slate-50/80">
                        <td className="px-5 py-3.5 font-medium text-slate-900">{row.dept}</td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-900">
                          {row.total}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-amber-700">
                          {row.open}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-amber-700">
                          {row.inProgress}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700">
                          {row.pending}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-red-700">
                          {row.reopened}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-emerald-700">
                          {row.verified}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                          {row.rate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ward Activity */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Ward-Level Issue Distribution
                </h2>
              </div>
              {wardBreakdown.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-slate-500">
                  No ward activity recorded yet. Reports will aggregate by Bengaluru ward here once
                  citizens submit issues.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="px-5 py-3">Bengaluru Ward</th>
                        <th className="px-4 py-3 text-right">Total Reports</th>
                        <th className="px-4 py-3 text-right">Verified Fixed</th>
                        <th className="px-5 py-3 text-right">Reopened</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {wardBreakdown.map((w) => (
                        <tr key={w.ward} className="hover:bg-slate-50/80">
                          <td className="px-5 py-3 font-medium text-slate-900">{w.ward}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums">{w.total}</td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-700">
                            {w.verified}
                          </td>
                          <td className="px-5 py-3 text-right font-mono tabular-nums text-red-700">
                            {w.reopened}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ALL ISSUES MODERATION TAB */}
        {activeTab === 'issues' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={issueSearch}
                  onChange={(e) => setIssueSearch(e.target.value)}
                  placeholder="Search ID, title, ward, reporter..."
                  aria-label="Search all civic issues"
                  className="w-64 rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 focus:border-slate-800 focus:outline-none"
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {filteredIssues.length} of {issues.length} records
              </span>
            </div>

            {filteredIssues.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-600">
                No civic issues recorded yet.
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Issue</th>
                        <th className="px-4 py-3">Department Routing</th>
                        <th className="px-4 py-3">Priority</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Upvotes</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredIssues.map((issue) => (
                        <tr key={issue.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5 max-w-xs">
                            <p className="font-mono text-[11px] font-semibold text-slate-500">
                              {issue.id} · {issue.ward}
                            </p>
                            <p className="mt-0.5 font-semibold text-slate-900 truncate">
                              {issue.title}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              By {issue.reporterName} · {formatDateTime(issue.createdAt)}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              aria-label={`Reassign department for ${issue.id}`}
                              value={issue.department}
                              onChange={(e) =>
                                adminUpdateIssue(issue.id, currentUser, {
                                  department: e.target.value as Department,
                                  note: `Admin reassigned department to ${e.target.value}.`,
                                })
                              }
                              className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
                            >
                              {DEPARTMENTS.map((dept) => (
                                <option key={dept} value={dept}>
                                  {dept}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              aria-label={`Change priority for ${issue.id}`}
                              value={issue.severity}
                              onChange={(e) =>
                                adminUpdateIssue(issue.id, currentUser, {
                                  severity: e.target.value as IssueSeverity,
                                  note: `Admin set priority to ${SEVERITY_META[e.target.value as IssueSeverity].label}.`,
                                })
                              }
                              className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
                            >
                              <option value="standard">Standard</option>
                              <option value="high">High Priority</option>
                              <option value="emergency">Emergency</option>
                            </select>
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              aria-label={`Override status for ${issue.id}`}
                              value={issue.status}
                              onChange={(e) =>
                                adminUpdateIssue(issue.id, currentUser, {
                                  status: e.target.value as IssueStatus,
                                  note: `Admin updated status to ${STATUS_META[e.target.value as IssueStatus].label}.`,
                                })
                              }
                              className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
                            >
                              <option value="reported">Reported</option>
                              <option value="in_progress">In Progress</option>
                              <option value="pending_verification">Pending Verification</option>
                              <option value="verified_fixed">Verified Fixed</option>
                              <option value="reopened">Reopened</option>
                            </select>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                            {issue.upvotes.length}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onSelectIssue(issue)}
                                className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                                aria-label={`Inspect ${issue.id}`}
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteIssueId(issue.id)}
                                className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                                aria-label={`Delete ${issue.id}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}

        {/* REGISTERED USERS TAB */}
        {activeTab === 'users' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                {(['all', 'citizen', 'authority', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setUserRoleFilter(r)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                      userRoleFilter === r
                        ? 'bg-[#1E293B] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {r === 'all' ? 'All Roles' : r}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {filteredUsers.length} registered{' '}
                {filteredUsers.length === 1 ? 'account' : 'accounts'}
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Role &amp; Department</th>
                      <th className="px-4 py-3">Ward</th>
                      <th className="px-4 py-3">Contact</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((u) => {
                      const isSelf = u.id === currentUser.id;
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900">
                              {u.fullName} {isSelf ? '(You)' : ''}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Joined {formatDateTime(u.createdAt)}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold capitalize text-slate-800">{u.role}</p>
                            {u.department && (
                              <p className="text-[11px] text-slate-500">{u.department}</p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-slate-700">{u.ward}</td>
                          <td className="px-4 py-3.5">
                            <p className="text-slate-800">{u.email}</p>
                            <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                              {u.mobile}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`font-semibold capitalize ${
                                u.status === 'active' ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            {!isSelf && (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateUserStatus(
                                      u.id,
                                      u.status === 'active' ? 'suspended' : 'active'
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                  {u.status === 'active' ? (
                                    <>
                                      <UserX className="h-3.5 w-3.5 text-amber-700" />
                                      Suspend
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="h-3.5 w-3.5 text-emerald-700" />
                                      Activate
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteUserAccount(u.id)}
                                  className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                                  aria-label={`Remove user ${u.fullName}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* MAP TAB */}
        {activeTab === 'map' && (
          <BengaluruMap
            issues={issues}
            onSelectIssue={onSelectIssue}
            heightClass="h-[540px]"
          />
        )}
      </main>

      {/* Delete Issue Confirmation Modal */}
      {confirmDeleteIssueId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Remove Civic Issue {confirmDeleteIssueId}?
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  This permanently deletes the complaint and its photo/voice evidence from local
                  storage.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteIssueId(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  adminDeleteIssue(confirmDeleteIssueId);
                  setConfirmDeleteIssueId(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset All Local Data Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Reset All Janaspandana Local Data?
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  This clears all registered accounts, civic complaints, photos, voice notes, and
                  verifications in this browser and returns the platform to Day 1 (0 records).
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllPlatformData();
                  setConfirmResetOpen(false);
                  onPlatformReset();
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Reset Platform to Zero
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
