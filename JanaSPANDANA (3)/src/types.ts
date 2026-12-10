export type UserRole = 'citizen' | 'authority' | 'admin';

export type Department =
  | 'Roads & Potholes (BBMP)'
  | 'Garbage & Solid Waste (BBMP)'
  | 'Streetlights & Electrical (BESCOM)'
  | 'Water & Drainage (BWSSB)';

export type IssueCategory =
  | 'roads_potholes'
  | 'garbage_waste'
  | 'streetlights_electrical'
  | 'water_drainage';

export type IssueSeverity = 'standard' | 'high' | 'emergency';

export type IssueCondition = 'minor' | 'worsening' | 'severe_hazard';

export type PriorityLevel = 'critical' | 'high' | 'medium' | 'normal';

export type IssueStatus =
  | 'reported'
  | 'in_progress'
  | 'pending_verification'
  | 'verified_fixed'
  | 'reopened';

export interface User {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  mobile: string; // Stored in +91XXXXXXXXXX format
  password: string;
  ward: string;
  department?: Department;
  createdAt: string;
  status: 'active' | 'suspended';
}

export interface StatusLogEntry {
  id: string;
  status: IssueStatus;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  note: string;
  timestamp: string;
  photoDataUrl?: string;
}

export interface CitizenVerification {
  id: string;
  verifierId: string;
  verifierName: string;
  outcome: 'verified_fixed' | 'reopened';
  comment: string;
  proofPhotoDataUrl?: string;
  timestamp: string;
}

export interface CivicIssue {
  id: string; // e.g., BLR-2026-0001
  title: string;
  description: string;
  category: IssueCategory;
  department: Department;
  severity: IssueSeverity;
  condition?: IssueCondition;
  ward: string;
  landmark: string;
  latitude: number;
  longitude: number;
  beforePhotoDataUrl: string;
  voiceNoteDataUrl?: string;
  voiceNoteDurationSec?: number;
  reporterId: string;
  reporterName: string;
  reporterWard: string;
  createdAt: string;
  updatedAt: string;
  status: IssueStatus;
  upvotes: string[]; // Array of user IDs
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  estimatedCompletionDate?: string;
  authorityRemarks?: string;
  afterPhotoDataUrl?: string;
  resolvedAt?: string;
  verifications: CitizenVerification[];
  timeline: StatusLogEntry[];
}

export interface AuthSession {
  userId: string;
  loggedInAt: string;
}

export interface OtpToastMessage {
  id: string;
  code: string;
  recipient: string;
  purpose: 'signup' | 'signin';
  createdAt: number;
}
