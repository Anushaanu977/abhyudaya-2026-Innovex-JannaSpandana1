import { CivicIssue, IssueCondition, IssueSeverity, PriorityLevel } from '../types';

export interface PriorityAssessment {
  level: PriorityLevel;
  score: number;
  supportCount: number;
  severity: IssueSeverity;
  condition: IssueCondition;
  textClass: string;
}

const SEVERITY_WEIGHT: Record<IssueSeverity, number> = {
  standard: 15,
  high: 35,
  emergency: 55,
};

const CONDITION_WEIGHT: Record<IssueCondition, number> = {
  minor: 10,
  worsening: 25,
  severe_hazard: 40,
};

/**
 * Calculates complaint priority strictly from:
 * 1. Community / Neighbour Support (upvotes)
 * 2. Severity level (standard / high / emergency)
 * 3. On-ground Condition of the problem (minor / worsening / severe_hazard)
 * Plus escalation if a previously claimed repair was reopened by citizens.
 */
export function evaluateIssuePriority(issue: CivicIssue): PriorityAssessment {
  const condition: IssueCondition = issue.condition ?? 'worsening';
  const supportCount = issue.upvotes.length;

  const severityPoints = SEVERITY_WEIGHT[issue.severity];
  const conditionPoints = CONDITION_WEIGHT[condition];
  const supportPoints = Math.min(45, supportCount * 10);
  const reopenedBonus = issue.status === 'reopened' ? 25 : 0;

  const score = severityPoints + conditionPoints + supportPoints + reopenedBonus;

  let level: PriorityLevel = 'normal';
  let textClass = 'text-slate-600';

  if (score >= 95 || issue.severity === 'emergency' || (condition === 'severe_hazard' && supportCount >= 3)) {
    level = 'critical';
    textClass = 'text-red-700';
  } else if (score >= 65) {
    level = 'high';
    textClass = 'text-amber-700';
  } else if (score >= 40) {
    level = 'medium';
    textClass = 'text-slate-800';
  }

  return {
    level,
    score,
    supportCount,
    severity: issue.severity,
    condition,
    textClass,
  };
}

export function compareByCommunityPriority(a: CivicIssue, b: CivicIssue): number {
  const pa = evaluateIssuePriority(a);
  const pb = evaluateIssuePriority(b);
  if (pb.score !== pa.score) return pb.score - pa.score;
  if (b.upvotes.length !== a.upvotes.length) return b.upvotes.length - a.upvotes.length;
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}
