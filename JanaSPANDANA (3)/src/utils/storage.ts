import {
  AuthSession,
  CitizenVerification,
  CivicIssue,
  Department,
  IssueCategory,
  IssueCondition,
  IssueSeverity,
  IssueStatus,
  User,
} from '../types';
import { CATEGORY_BY_ID } from '../constants/bengaluru';

const STORAGE_KEYS = {
  USERS: 'janaspandana_users_v1',
  SESSION: 'janaspandana_session_v1',
  ISSUES: 'janaspandana_issues_v1',
  COUNTER: 'janaspandana_issue_seq_v1',
} as const;

const SYNC_EVENT = 'janaspandana:storage-updated';

function emitSync() {
  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

export function subscribeToStorage(callback: () => void): () => void {
  const handleCustom = () => callback();
  const handleNative = (e: StorageEvent) => {
    if (
      e.key === null ||
      e.key === STORAGE_KEYS.USERS ||
      e.key === STORAGE_KEYS.SESSION ||
      e.key === STORAGE_KEYS.ISSUES
    ) {
      callback();
    }
  };
  window.addEventListener(SYNC_EVENT, handleCustom);
  window.addEventListener('storage', handleNative);
  return () => {
    window.removeEventListener(SYNC_EVENT, handleCustom);
    window.removeEventListener('storage', handleNative);
  };
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): { ok: true } | { ok: false; error: string } {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    emitSync();
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      return {
        ok: false,
        error:
          'Browser local storage is full. Try uploading a smaller photo or removing older resolved test records.',
      };
    }
    return { ok: false, error: 'Unable to save changes to browser storage.' };
  }
}

export function normalizeMobile(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return input.trim();
}

export function isValidIndianMobile(input: string): boolean {
  const normalized = normalizeMobile(input);
  return /^\+91[6-9]\d{9}$/.test(normalized);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function generateOtpCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ==========================================
// USERS & AUTHENTICATION
// ==========================================

export function getUsers(): User[] {
  return safeParse<User[]>(localStorage.getItem(STORAGE_KEYS.USERS), []);
}

export function findUserByIdentifier(identifier: string): User | undefined {
  const trimmed = identifier.trim().toLowerCase();
  const normalizedMob = normalizeMobile(identifier);
  return getUsers().find(
    (u) => u.email.toLowerCase() === trimmed || u.mobile === normalizedMob
  );
}

export function findUserById(userId: string): User | undefined {
  return getUsers().find((u) => u.id === userId);
}

export function checkDuplicateAccount(
  email: string,
  mobile: string
): string | null {
  const users = getUsers();
  const cleanEmail = email.trim().toLowerCase();
  const cleanMobile = normalizeMobile(mobile);

  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return 'An account with this email address already exists.';
  }
  if (users.some((u) => u.mobile === cleanMobile)) {
    return 'An account with this mobile number already exists.';
  }
  return null;
}

export function registerUser(
  payload: Omit<User, 'id' | 'createdAt' | 'status'>
): { ok: true; user: User } | { ok: false; error: string } {
  const dupError = checkDuplicateAccount(payload.email, payload.mobile);
  if (dupError) return { ok: false, error: dupError };

  const newUser: User = {
    ...payload,
    id: generateId('usr'),
    email: payload.email.trim().toLowerCase(),
    mobile: normalizeMobile(payload.mobile),
    fullName: payload.fullName.trim(),
    createdAt: new Date().toISOString(),
    status: 'active',
  };

  const users = [...getUsers(), newUser];
  const writeRes = safeWrite(STORAGE_KEYS.USERS, users);
  if (!writeRes.ok) return writeRes;

  setSession(newUser.id);
  return { ok: true, user: newUser };
}

export function authenticateWithPassword(
  identifier: string,
  password: string
): { ok: true; user: User } | { ok: false; error: string } {
  const user = findUserByIdentifier(identifier);
  if (!user) {
    return { ok: false, error: 'No account found with that email or mobile number.' };
  }
  if (user.status === 'suspended') {
    return { ok: false, error: 'This account has been suspended by the system administrator.' };
  }
  if (user.password !== password) {
    return { ok: false, error: 'Incorrect password. Please try again or sign in with OTP.' };
  }
  setSession(user.id);
  return { ok: true, user };
}

export function authenticateByUserId(
  userId: string
): { ok: true; user: User } | { ok: false; error: string } {
  const user = findUserById(userId);
  if (!user) {
    return { ok: false, error: 'Account not found.' };
  }
  if (user.status === 'suspended') {
    return { ok: false, error: 'This account has been suspended by the system administrator.' };
  }
  setSession(user.id);
  return { ok: true, user };
}

export function setSession(userId: string): void {
  const session: AuthSession = {
    userId,
    loggedInAt: new Date().toISOString(),
  };
  safeWrite(STORAGE_KEYS.SESSION, session);
}

export function clearSession(): void {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  emitSync();
}

export function getCurrentUser(): User | null {
  const session = safeParse<AuthSession | null>(
    localStorage.getItem(STORAGE_KEYS.SESSION),
    null
  );
  if (!session) return null;
  const user = findUserById(session.userId);
  if (!user || user.status === 'suspended') {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    return null;
  }
  return user;
}

export function updateUserStatus(
  userId: string,
  status: 'active' | 'suspended'
): { ok: true } | { ok: false; error: string } {
  const users = getUsers().map((u) => (u.id === userId ? { ...u, status } : u));
  return safeWrite(STORAGE_KEYS.USERS, users);
}

export function deleteUserAccount(userId: string): { ok: true } | { ok: false; error: string } {
  const users = getUsers().filter((u) => u.id !== userId);
  return safeWrite(STORAGE_KEYS.USERS, users);
}

// ==========================================
// CIVIC ISSUES & ACCOUNTABILITY RECORDS
// ==========================================

export function getIssues(): CivicIssue[] {
  return safeParse<CivicIssue[]>(localStorage.getItem(STORAGE_KEYS.ISSUES), []);
}

function getNextIssueCode(): string {
  const currentSeq = safeParse<number>(localStorage.getItem(STORAGE_KEYS.COUNTER), 0);
  const nextSeq = currentSeq + 1;
  localStorage.setItem(STORAGE_KEYS.COUNTER, JSON.stringify(nextSeq));
  const year = new Date().getFullYear();
  return `BLR-${year}-${String(nextSeq).padStart(4, '0')}`;
}

export interface CreateIssueInput {
  title: string;
  description: string;
  category: IssueCategory;
  severity: IssueSeverity;
  condition: IssueCondition;
  ward: string;
  landmark: string;
  latitude: number;
  longitude: number;
  beforePhotoDataUrl: string;
  voiceNoteDataUrl?: string;
  voiceNoteDurationSec?: number;
  reporter: User;
}

export function createIssue(
  input: CreateIssueInput
): { ok: true; issue: CivicIssue } | { ok: false; error: string } {
  const now = new Date().toISOString();
  const categoryMeta = CATEGORY_BY_ID[input.category];
  const issueId = getNextIssueCode();

  const newIssue: CivicIssue = {
    id: issueId,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    department: categoryMeta.department,
    severity: input.severity,
    condition: input.condition,
    ward: input.ward,
    landmark: input.landmark.trim(),
    latitude: Number(input.latitude.toFixed(6)),
    longitude: Number(input.longitude.toFixed(6)),
    beforePhotoDataUrl: input.beforePhotoDataUrl,
    voiceNoteDataUrl: input.voiceNoteDataUrl,
    voiceNoteDurationSec: input.voiceNoteDurationSec,
    reporterId: input.reporter.id,
    reporterName: input.reporter.fullName,
    reporterWard: input.reporter.ward,
    createdAt: now,
    updatedAt: now,
    status: 'reported',
    upvotes: [input.reporter.id],
    verifications: [],
    timeline: [
      {
        id: generateId('log'),
        status: 'reported',
        actorId: input.reporter.id,
        actorName: input.reporter.fullName,
        actorRole: input.reporter.role,
        note: `Reported under ${categoryMeta.department} in ${input.ward}.`,
        timestamp: now,
      },
    ],
  };

  const issues = [newIssue, ...getIssues()];
  const res = safeWrite(STORAGE_KEYS.ISSUES, issues);
  if (!res.ok) return res;
  return { ok: true, issue: newIssue };
}

export function toggleUpvote(
  issueId: string,
  userId: string
): { ok: true; issue?: CivicIssue } | { ok: false; error: string } {
  let updatedIssue: CivicIssue | undefined;
  const issues = getIssues().map((issue) => {
    if (issue.id !== issueId) return issue;
    const hasUpvoted = issue.upvotes.includes(userId);
    const upvotes = hasUpvoted
      ? issue.upvotes.filter((id) => id !== userId)
      : [...issue.upvotes, userId];
    updatedIssue = { ...issue, upvotes };
    return updatedIssue;
  });

  const res = safeWrite(STORAGE_KEYS.ISSUES, issues);
  if (!res.ok) return res;
  return { ok: true, issue: updatedIssue };
}

export function authorityMarkInProgress(
  issueId: string,
  officer: User,
  remarks: string,
  estimatedCompletionDate?: string
): { ok: true } | { ok: false; error: string } {
  const now = new Date().toISOString();
  const issues = getIssues().map((issue) => {
    if (issue.id !== issueId) return issue;
    return {
      ...issue,
      status: 'in_progress' as IssueStatus,
      assignedOfficerId: officer.id,
      assignedOfficerName: officer.fullName,
      authorityRemarks: remarks.trim(),
      estimatedCompletionDate: estimatedCompletionDate || issue.estimatedCompletionDate,
      updatedAt: now,
      timeline: [
        ...issue.timeline,
        {
          id: generateId('log'),
          status: 'in_progress' as IssueStatus,
          actorId: officer.id,
          actorName: officer.fullName,
          actorRole: officer.role,
          note:
            remarks.trim() ||
            `Work acknowledged and scheduled by ${officer.department || 'Civic Authority'}.`,
          timestamp: now,
        },
      ],
    };
  });
  return safeWrite(STORAGE_KEYS.ISSUES, issues);
}

export function authoritySubmitResolution(
  issueId: string,
  officer: User,
  remarks: string,
  afterPhotoDataUrl: string
): { ok: true } | { ok: false; error: string } {
  const now = new Date().toISOString();
  const issues = getIssues().map((issue) => {
    if (issue.id !== issueId) return issue;
    return {
      ...issue,
      status: 'pending_verification' as IssueStatus,
      assignedOfficerId: officer.id,
      assignedOfficerName: officer.fullName,
      authorityRemarks: remarks.trim(),
      afterPhotoDataUrl,
      resolvedAt: now,
      updatedAt: now,
      timeline: [
        ...issue.timeline,
        {
          id: generateId('log'),
          status: 'pending_verification' as IssueStatus,
          actorId: officer.id,
          actorName: officer.fullName,
          actorRole: officer.role,
          note: remarks.trim() || 'Repair completed and after-work proof uploaded for citizen verification.',
          timestamp: now,
          photoDataUrl: afterPhotoDataUrl,
        },
      ],
    };
  });
  return safeWrite(STORAGE_KEYS.ISSUES, issues);
}

export function citizenVerifyIssue(
  issueId: string,
  citizen: User,
  outcome: 'verified_fixed' | 'reopened',
  comment: string,
  proofPhotoDataUrl?: string
): { ok: true } | { ok: false; error: string } {
  const now = new Date().toISOString();
  const verification: CitizenVerification = {
    id: generateId('ver'),
    verifierId: citizen.id,
    verifierName: citizen.fullName,
    outcome,
    comment:
      comment.trim() ||
      (outcome === 'verified_fixed'
        ? 'Verified on ground — issue has been properly resolved.'
        : 'Issue persists on ground — reopened for further action.'),
    proofPhotoDataUrl,
    timestamp: now,
  };

  const issues = getIssues().map((issue) => {
    if (issue.id !== issueId) return issue;
    return {
      ...issue,
      status: outcome as IssueStatus,
      severity: outcome === 'reopened' && issue.severity === 'standard' ? 'high' : issue.severity,
      updatedAt: now,
      verifications: [verification, ...issue.verifications],
      timeline: [
        ...issue.timeline,
        {
          id: generateId('log'),
          status: outcome as IssueStatus,
          actorId: citizen.id,
          actorName: citizen.fullName,
          actorRole: citizen.role,
          note: verification.comment,
          timestamp: now,
          photoDataUrl: proofPhotoDataUrl,
        },
      ],
    };
  });
  return safeWrite(STORAGE_KEYS.ISSUES, issues);
}

export function adminUpdateIssue(
  issueId: string,
  admin: User,
  updates: {
    department?: Department;
    severity?: IssueSeverity;
    status?: IssueStatus;
    note?: string;
  }
): { ok: true } | { ok: false; error: string } {
  const now = new Date().toISOString();
  const issues = getIssues().map((issue) => {
    if (issue.id !== issueId) return issue;
    const nextStatus = updates.status ?? issue.status;
    const nextDepartment = updates.department ?? issue.department;
    const nextSeverity = updates.severity ?? issue.severity;
    const logNote =
      updates.note?.trim() ||
      `Admin updated ticket (${nextDepartment}, ${nextSeverity} priority, status: ${nextStatus}).`;

    return {
      ...issue,
      department: nextDepartment,
      severity: nextSeverity,
      status: nextStatus,
      updatedAt: now,
      timeline: [
        ...issue.timeline,
        {
          id: generateId('log'),
          status: nextStatus,
          actorId: admin.id,
          actorName: admin.fullName,
          actorRole: admin.role,
          note: logNote,
          timestamp: now,
        },
      ],
    };
  });
  return safeWrite(STORAGE_KEYS.ISSUES, issues);
}

export function adminDeleteIssue(issueId: string): { ok: true } | { ok: false; error: string } {
  const issues = getIssues().filter((issue) => issue.id !== issueId);
  return safeWrite(STORAGE_KEYS.ISSUES, issues);
}

export function exportPlatformBackup(): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      platform: 'Janaspandana Bengaluru',
      users: getUsers().map(({ password: _pw, ...safeUser }) => safeUser),
      issues: getIssues(),
    },
    null,
    2
  );
}

export function resetAllPlatformData(): void {
  localStorage.removeItem(STORAGE_KEYS.USERS);
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  localStorage.removeItem(STORAGE_KEYS.ISSUES);
  localStorage.removeItem(STORAGE_KEYS.COUNTER);
  emitSync();
}

// ==========================================
// MEDIA COMPRESSION HELPERS (BASE64 SAFE)
// ==========================================

/**
 * Compresses an uploaded image file on the client using canvas so base64
 * payloads stay lightweight (~60-140KB) inside browser localStorage.
 */
export function compressImageToDataUrl(
  file: File,
  maxWidth = 1024,
  quality = 0.76
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file format.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not encode audio recording.'));
    reader.onloadend = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}
