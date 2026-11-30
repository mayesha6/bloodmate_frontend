import { BloodGroup, RequestStatus, RequestUrgency, ReviewStatus } from "@/types";

export const BLOOD_GROUPS: BloodGroup[] = [
  "A+",
  "A-",
  "B+",
  "B-",
  "O+",
  "O-",
  "AB+",
  "AB-",
];

export const RADIUS_OPTIONS = [2, 5, 10, 20, 50] as const;

export interface AreaPreset {
  name: string;
  lat: number;
  lng: number;
}

export const DHAKA_AREAS: AreaPreset[] = [
  { name: "Panthapath", lat: 23.7525, lng: 90.3845 },
  { name: "Dhanmondi", lat: 23.7461, lng: 90.3742 },
  { name: "Shahbagh", lat: 23.7389, lng: 90.3956 },
  { name: "Green Road", lat: 23.7475, lng: 90.3868 },
  { name: "Kalabagan", lat: 23.7498, lng: 90.3812 },
  { name: "Farmgate", lat: 23.7561, lng: 90.3872 },
  { name: "Mohammadpur", lat: 23.7654, lng: 90.3587 },
  { name: "Mirpur 10", lat: 23.8069, lng: 90.3686 },
  { name: "Banani", lat: 23.7937, lng: 90.4043 },
  { name: "Gulshan 1", lat: 23.7805, lng: 90.4172 },
  { name: "Uttara Sector 7", lat: 23.8685, lng: 90.3984 },
  { name: "Bashundhara R/A", lat: 23.8191, lng: 90.4316 },
];

export const URGENCY_META: Record<
  RequestUrgency,
  { label: string; badgeClass: string }
> = {
  CRITICAL: {
    label: "Critical (Hours)",
    badgeClass: "bg-red-100 text-red-700 border-red-200",
  },
  URGENT: {
    label: "Urgent (Today)",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  NORMAL: {
    label: "Planned",
    badgeClass: "bg-sky-100 text-sky-700 border-sky-200",
  },
};

export const STATUS_META: Record<
  RequestStatus,
  { label: string; badgeClass: string }
> = {
  OPEN: {
    label: "Waiting for donors",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  MATCHED: {
    label: "Donor accepted",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  FULFILLED: {
    label: "Blood received",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export const REVIEW_META: Record<
  ReviewStatus,
  { label: string; badgeClass: string }
> = {
  APPROVED: {
    label: "Approved",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  NEEDS_REVIEW: {
    label: "Needs review",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-rose-100 text-rose-700 border-rose-200",
  },
};
