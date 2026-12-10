import { Department, IssueCategory, IssueSeverity, IssueStatus } from '../types';

export const BENGALURU_CENTER: [number, number] = [12.9716, 77.5946];

export const BENGALURU_WARDS: { name: string; lat: number; lng: number }[] = [
  { name: 'Indiranagar (Ward 80)', lat: 12.9784, lng: 77.6408 },
  { name: 'Koramangala (Ward 151)', lat: 12.9352, lng: 77.6245 },
  { name: 'Jayanagar (Ward 153)', lat: 12.9308, lng: 77.5838 },
  { name: 'Whitefield (Ward 84)', lat: 12.9698, lng: 77.75 },
  { name: 'HSR Layout (Ward 174)', lat: 12.9121, lng: 77.6446 },
  { name: 'Malleswaram (Ward 45)', lat: 13.0068, lng: 77.5693 },
  { name: 'Rajajinagar (Ward 99)', lat: 12.9982, lng: 77.553 },
  { name: 'BTM Layout (Ward 176)', lat: 12.9166, lng: 77.6101 },
  { name: 'Hebbal (Ward 21)', lat: 13.0358, lng: 77.597 },
  { name: 'Yelahanka (Ward 4)', lat: 13.1007, lng: 77.5963 },
  { name: 'Electronic City (Ward 192)', lat: 12.8456, lng: 77.6603 },
  { name: 'Marathahalli (Ward 85)', lat: 12.9591, lng: 77.6974 },
  { name: 'Banashankari (Ward 162)', lat: 12.9255, lng: 77.5468 },
  { name: 'Basavanagudi (Ward 154)', lat: 12.9406, lng: 77.5738 },
  { name: 'JP Nagar (Ward 178)', lat: 12.9063, lng: 77.5857 },
  { name: 'Vijayanagar (Ward 123)', lat: 12.9719, lng: 77.533 },
  { name: 'RT Nagar (Ward 33)', lat: 13.0213, lng: 77.5969 },
  { name: 'Frazer Town / Pulikeshinagar (Ward 78)', lat: 12.9968, lng: 77.613 },
  { name: 'Ulsoor (Ward 90)', lat: 12.9817, lng: 77.6286 },
  { name: 'Shanthala Nagar / MG Road (Ward 111)', lat: 12.9756, lng: 77.6066 },
  { name: 'Bellandur (Ward 150)', lat: 12.926, lng: 77.6762 },
  { name: 'Sarjapur Road (Ward 149)', lat: 12.9105, lng: 77.6844 },
  { name: 'Kengeri (Ward 159)', lat: 12.9077, lng: 77.4854 },
  { name: 'Rajarajeshwari Nagar (Ward 160)', lat: 12.9279, lng: 77.5155 },
  { name: 'Shivajinagar (Ward 92)', lat: 12.9857, lng: 77.6057 },
  { name: 'Sadashivanagar (Ward 35)', lat: 13.0068, lng: 77.5813 },
  { name: 'CV Raman Nagar (Ward 57)', lat: 12.9855, lng: 77.6639 },
  { name: 'KR Puram (Ward 52)', lat: 13.017, lng: 77.7044 },
];

export const DEPARTMENTS: Department[] = [
  'Roads & Potholes (BBMP)',
  'Garbage & Solid Waste (BBMP)',
  'Streetlights & Electrical (BESCOM)',
  'Water & Drainage (BWSSB)',
];

export interface CategoryMeta {
  id: IssueCategory;
  label: string;
  shortLabel: string;
  department: Department;
  description: string;
  agencyCode: 'BBMP' | 'BESCOM' | 'BWSSB';
}

export const ISSUE_CATEGORIES: CategoryMeta[] = [
  {
    id: 'roads_potholes',
    label: 'Roads & Potholes',
    shortLabel: 'Roads & Potholes',
    department: 'Roads & Potholes (BBMP)',
    description: 'Potholes, broken footpaths, cave-ins, and damaged road surfaces',
    agencyCode: 'BBMP',
  },
  {
    id: 'garbage_waste',
    label: 'Garbage & Solid Waste',
    shortLabel: 'Garbage & Waste',
    department: 'Garbage & Solid Waste (BBMP)',
    description: 'Black spots, overflowing bins, missed collection, and debris dumping',
    agencyCode: 'BBMP',
  },
  {
    id: 'streetlights_electrical',
    label: 'Streetlights & Electrical',
    shortLabel: 'Streetlights',
    department: 'Streetlights & Electrical (BESCOM)',
    description: 'Non-working streetlights, exposed wires, leaning poles, and dark stretches',
    agencyCode: 'BESCOM',
  },
  {
    id: 'water_drainage',
    label: 'Water & Drainage',
    shortLabel: 'Water & Drainage',
    department: 'Water & Drainage (BWSSB)',
    description: 'Burst pipelines, sewage overflow, waterlogging, and blocked stormwater drains',
    agencyCode: 'BWSSB',
  },
];

export const CATEGORY_BY_ID: Record<IssueCategory, CategoryMeta> = ISSUE_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<IssueCategory, CategoryMeta>
);

export const STATUS_META: Record<
  IssueStatus,
  { label: string; textClass: string; hexColor: string; description: string }
> = {
  reported: {
    label: 'Reported',
    textClass: 'text-amber-700',
    hexColor: '#D97706',
    description: 'Logged by citizen and awaiting authority action',
  },
  in_progress: {
    label: 'In Progress',
    textClass: 'text-amber-700',
    hexColor: '#D97706',
    description: 'Acknowledged by ward officer; repair work underway',
  },
  pending_verification: {
    label: 'Pending Verification',
    textClass: 'text-slate-700',
    hexColor: '#1E293B',
    description: 'After-repair proof uploaded; awaiting citizen sign-off',
  },
  verified_fixed: {
    label: 'Verified Fixed',
    textClass: 'text-emerald-700',
    hexColor: '#059669',
    description: 'Confirmed resolved by Bengaluru citizens',
  },
  reopened: {
    label: 'Reopened',
    textClass: 'text-red-700',
    hexColor: '#DC2626',
    description: 'Fix rejected by citizen verification; returned for rework',
  },
};

export const SEVERITY_META: Record<
  IssueSeverity,
  { label: string; textClass: string }
> = {
  standard: { label: 'Standard', textClass: 'text-slate-600' },
  high: { label: 'High Priority', textClass: 'text-amber-700' },
  emergency: { label: 'Emergency', textClass: 'text-red-700' },
};

export function getWardCoordinates(wardName: string): [number, number] {
  const match = BENGALURU_WARDS.find((w) => w.name === wardName);
  if (match) return [match.lat, match.lng];
  return BENGALURU_CENTER;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffSec = Math.max(0, Math.floor(diffMs / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Haversine distance in meters between two lat/lng points */
export function distanceInMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
