import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  RotateCcw,
  ThumbsUp,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { CivicIssue, User } from '../types';
import {
  CATEGORY_BY_ID,
  formatDateTime,
  SEVERITY_META,
  STATUS_META,
} from '../constants/bengaluru';
import {
  citizenVerifyIssue,
  compressImageToDataUrl,
  toggleUpvote,
} from '../utils/storage';
import { evaluateIssuePriority } from '../utils/priority';
import { useLanguage } from '../i18n/LanguageContext';

interface IssueDetailModalProps {
  issue: CivicIssue | null;
  currentUser: User | null;
  onClose: () => void;
  onRequireAuth?: () => void;
}

export function IssueDetailModal({
  issue,
  currentUser,
  onClose,
  onRequireAuth,
}: IssueDetailModalProps) {
  const { t } = useLanguage();
  const [verifyMode, setVerifyMode] = useState<'none' | 'confirm' | 'reopen'>('none');
  const [verifyComment, setVerifyComment] = useState('');
  const [verifyPhoto, setVerifyPhoto] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!issue) return null;

  const statusMeta = STATUS_META[issue.status];
  const severityMeta = SEVERITY_META[issue.severity];
  const catMeta = CATEGORY_BY_ID[issue.category];
  const priority = evaluateIssuePriority(issue);
  const hasUpvoted = currentUser ? issue.upvotes.includes(currentUser.id) : false;

  const canCitizenVerify =
    currentUser?.role === 'citizen' && issue.status === 'pending_verification';

  const handleUpvote = () => {
    if (!currentUser) {
      onRequireAuth?.();
      return;
    }
    toggleUpvote(issue.id, currentUser.id);
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await compressImageToDataUrl(file, 960, 0.74);
      setVerifyPhoto(dataUrl);
    } catch {
      setError('Could not process that image file. Try a standard JPG or PNG photo.');
    }
  };

  const handleSubmitVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (verifyMode === 'reopen' && verifyComment.trim().length < 5) {
      setError('Please explain briefly why the issue is not resolved yet.');
      return;
    }

    setSubmitting(true);
    setError('');
    const outcome = verifyMode === 'confirm' ? 'verified_fixed' : 'reopened';
    const res = citizenVerifyIssue(
      issue.id,
      currentUser,
      outcome,
      verifyComment,
      verifyPhoto
    );
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setVerifyMode('none');
    setVerifyComment('');
    setVerifyPhoto(undefined);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-detail-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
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
              <span className={`font-medium ${severityMeta.textClass}`}>
                {t.severity[issue.severity]}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-600">
                {t.condition[priority.condition].shortLabel}
              </span>
            </div>
            <h2
              id="issue-detail-title"
              className="mt-1 font-display text-lg font-bold text-slate-900 leading-snug"
            >
              {issue.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close issue details"
            className="ml-4 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Metadata Summary */}
          <div className="grid grid-cols-1 gap-3 border-b border-slate-200 pb-5 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500">{t.issueDetail.deptCategory}</span>
              <p className="font-medium text-slate-900">
                {t.categories[catMeta.id].label} · {issue.department}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">{t.issueDetail.wardLandmark}</span>
              <p className="font-medium text-slate-900">
                {issue.ward} — {issue.landmark}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">{t.issueDetail.gpsCoords}</span>
              <p className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {issue.latitude.toFixed(6)}, {issue.longitude.toFixed(6)}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">{t.issueDetail.reportedBy}</span>
              <p className="text-slate-800">
                {issue.reporterName} · {formatDateTime(issue.createdAt)}
              </p>
            </div>
            <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className={`font-semibold ${priority.textClass}`}>
                  {t.priority[priority.level]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{t.severity[issue.severity]}</span>
                <span aria-hidden="true">·</span>
                <span>{t.condition[priority.condition].label}</span>
              </div>
              <span className="font-mono font-semibold text-slate-800 tabular-nums">
                {issue.upvotes.length} {issue.upvotes.length === 1 ? t.issueCard.upvote : t.issueCard.upvotes}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-1.5">
              {t.issueDetail.citizenDesc}
            </h3>
            <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line">
              {issue.description}
            </p>
          </div>

          {/* Voice Note Playback */}
          {issue.voiceNoteDataUrl && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                <Volume2 className="h-4 w-4 text-slate-600" />
                {t.issueDetail.voiceHeading}
                {issue.voiceNoteDurationSec ? (
                  <span className="font-mono font-normal text-slate-500 tabular-nums">
                    ({issue.voiceNoteDurationSec}s)
                  </span>
                ) : null}
              </div>
              <audio
                controls
                src={issue.voiceNoteDataUrl}
                className="w-full h-10"
              />
            </div>
          )}

          {/* Before & After Photo Evidence */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
              {issue.afterPhotoDataUrl
                ? t.issueDetail.beforeAfterHeading
                : t.issueDetail.beforeOnlyHeading}
            </h3>
            <div
              className={`grid gap-4 ${
                issue.afterPhotoDataUrl ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <div className="border-b border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
                  {t.issueDetail.beforeLabel}
                </div>
                <img
                  src={issue.beforePhotoDataUrl}
                  alt={`Reported evidence for ${issue.title}`}
                  referrerPolicy="no-referrer"
                  className="h-64 w-full object-cover"
                />
              </div>

              {issue.afterPhotoDataUrl && (
                <div className="overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/30">
                  <div className="border-b border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-emerald-800">
                    {t.issueDetail.afterLabel}
                  </div>
                  <img
                    src={issue.afterPhotoDataUrl}
                    alt={`After-repair proof for ${issue.title}`}
                    referrerPolicy="no-referrer"
                    className="h-64 w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Authority Remarks */}
          {issue.authorityRemarks && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                <span className="font-semibold text-slate-800">
                  {t.issueDetail.officialUpdate} · {issue.assignedOfficerName || issue.department}
                </span>
                {issue.estimatedCompletionDate && (
                  <span className="font-mono tabular-nums">
                    Target Date: {issue.estimatedCompletionDate}
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-700">{issue.authorityRemarks}</p>
            </div>
          )}

          {/* Citizen Proof-of-Work Verification Action Panel */}
          {canCitizenVerify && (
            <div className="rounded-xl border border-slate-300 bg-slate-50 p-5">
              <h3 className="font-display text-base font-bold text-slate-900">
                {t.issueDetail.verifyHeading}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{t.issueDetail.verifyPrompt}</p>

              {verifyMode === 'none' ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyMode('confirm');
                      setError('');
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {t.issueDetail.confirmFixedBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyMode('reopen');
                      setError('');
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {t.issueDetail.reopenBtn}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitVerification} className="mt-4 space-y-3">
                  {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                      {error}
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor="verify-comment"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      {verifyMode === 'confirm'
                        ? 'Verification Note (Optional)'
                        : 'Explain what remains unresolved (Required)'}
                    </label>
                    <textarea
                      id="verify-comment"
                      rows={2}
                      required={verifyMode === 'reopen'}
                      value={verifyComment}
                      onChange={(e) => setVerifyComment(e.target.value)}
                      placeholder={
                        verifyMode === 'confirm'
                          ? 'e.g. Inspected this morning, pothole is cleanly resurfaced.'
                          : 'e.g. Only half the stretch was patched; waterlogging remains.'
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-800 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      {verifyPhoto ? 'Change Verification Photo' : 'Attach Street Photo (Optional)'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="sr-only"
                      />
                    </label>
                    {verifyPhoto && (
                      <div className="mt-2 flex items-center gap-3">
                        <img
                          src={verifyPhoto}
                          alt="Citizen verification preview"
                          className="h-16 w-24 rounded-md border border-slate-200 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setVerifyPhoto(undefined)}
                          className="text-xs text-red-600 underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors ${
                        verifyMode === 'confirm'
                          ? 'bg-emerald-600 hover:bg-emerald-700'
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      {verifyMode === 'confirm'
                        ? 'Submit Verified Fixed'
                        : 'Submit Reopen Report'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyMode('none');
                        setError('');
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Community Upvote & Audit Timeline */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={handleUpvote}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                hasUpvoted
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <ThumbsUp className="h-4 w-4" />
              {hasUpvoted ? t.issueDetail.upvotedByYou : t.issueDetail.upvotePriority}
              <span className="font-mono tabular-nums">({issue.upvotes.length})</span>
            </button>
            <span className="text-xs text-slate-500">
              {issue.verifications.length} citizen verification{' '}
              {issue.verifications.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          {/* Accountability Timeline */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-3">
              {t.issueDetail.auditTrail}
            </h3>
            <ol className="space-y-3 border-t border-slate-200 pt-3">
              {issue.timeline.map((entry) => {
                const entryStatus = STATUS_META[entry.status];
                return (
                  <li
                    key={entry.id}
                    className="flex flex-col gap-1 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">
                        {t.status[entry.status]} · {entry.actorName}{' '}
                        <span className="font-normal text-slate-500 capitalize">
                          ({entry.actorRole})
                        </span>
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500">
                        {formatDateTime(entry.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{entry.note}</p>
                    {entry.photoDataUrl && (
                      <img
                        src={entry.photoDataUrl}
                        alt={`Timeline attachment for ${entryStatus.label}`}
                        referrerPolicy="no-referrer"
                        className="mt-1.5 h-28 w-44 rounded-lg border border-slate-200 object-cover"
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
