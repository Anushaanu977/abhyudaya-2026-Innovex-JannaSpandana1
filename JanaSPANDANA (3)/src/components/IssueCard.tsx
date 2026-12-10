import {
  CheckCircle2,
  Eye,
  MapPin,
  ThumbsUp,
  Volume2,
} from 'lucide-react';
import { CivicIssue, User } from '../types';
import {
  CATEGORY_BY_ID,
  formatRelativeTime,
  STATUS_META,
} from '../constants/bengaluru';
import { useLanguage } from '../i18n/LanguageContext';
import { evaluateIssuePriority } from '../utils/priority';

interface IssueCardProps {
  issue: CivicIssue;
  currentUser: User | null;
  onSelect: (issue: CivicIssue) => void;
  onUpvote: (issueId: string) => void;
}

export function IssueCard({
  issue,
  currentUser,
  onSelect,
  onUpvote,
}: IssueCardProps) {
  const { t } = useLanguage();
  const statusMeta = STATUS_META[issue.status];
  const catMeta = CATEGORY_BY_ID[issue.category];
  const priority = evaluateIssuePriority(issue);
  const hasUpvoted = currentUser ? issue.upvotes.includes(currentUser.id) : false;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300">
      {/* Evidence Photo */}
      <button
        type="button"
        onClick={() => onSelect(issue)}
        className="group relative block h-48 w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
      >
        <img
          src={issue.beforePhotoDataUrl}
          alt={issue.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
        {issue.afterPhotoDataUrl && (
          <span className="absolute right-3 bottom-3 rounded-md bg-slate-900/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
            {t.issueCard.beforeAfter}
          </span>
        )}
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Clean Unboxed Metadata Line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
          <span className="font-mono font-medium text-slate-700">{issue.id}</span>
          <span aria-hidden="true">·</span>
          <span className={`font-semibold ${statusMeta.textClass}`}>
            {t.status[issue.status]}
          </span>
          <span aria-hidden="true">·</span>
          <span className={`font-semibold ${priority.textClass}`}>
            {t.priority[priority.level]}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formatRelativeTime(issue.createdAt)}</span>
        </div>

        <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-900">
          <button
            type="button"
            onClick={() => onSelect(issue)}
            className="text-left hover:text-emerald-700 transition-colors"
          >
            {issue.title}
          </button>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {issue.description}
        </p>

        {/* Ward, Condition & Department Metadata */}
        <div className="mt-3 space-y-1 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              {issue.ward} · {issue.landmark}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-slate-500">
            <span>{catMeta.department}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-700">
              {t.condition[priority.condition].shortLabel}
            </span>
            {issue.voiceNoteDataUrl && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <Volume2 className="h-3.5 w-3.5 text-slate-500" />
                  {t.issueCard.voiceAttached}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-4">
          <button
            type="button"
            onClick={() => onUpvote(issue.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              hasUpvoted
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            <span className="font-mono tabular-nums">{issue.upvotes.length}</span>
            <span>
              {issue.upvotes.length === 1 ? t.issueCard.upvote : t.issueCard.upvotes}
            </span>
          </button>

          {issue.status === 'pending_verification' && currentUser?.role === 'citizen' ? (
            <button
              type="button"
              onClick={() => onSelect(issue)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.issueCard.verifyFix}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(issue)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-emerald-700 transition-colors whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              {t.issueCard.inspectDetails}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
