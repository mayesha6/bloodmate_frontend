export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "O+" | "O-" | "AB+" | "AB-";

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "USER";
export type AccountActiveStatus = "ACTIVE" | "INACTIVE" | "BLOCKED";
export type RequestUrgency = "CRITICAL" | "URGENT" | "NORMAL";
export type RequestStatus = "OPEN" | "MATCHED" | "FULFILLED" | "CANCELLED";
export type ReviewStatus = "APPROVED" | "NEEDS_REVIEW" | "REJECTED";
export type DonorResponse = "PENDING" | "ACCEPTED" | "DECLINED";

export interface GeoPoint {
  type: "Point";
  coordinates: [number, number]; // [lng, lat]
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  picture?: string;
  role: UserRole;
  isActive: AccountActiveStatus;
  isVerified: boolean;
  isDonor: boolean;
  isAvailable: boolean;
  bloodGroup?: BloodGroup;
  areaName?: string;
  location?: GeoPoint;
  preferredRadiusKm: number;
  showNeighborhoodOnly: boolean;
  emailAlertsEnabled: boolean;
  lastDonatedAt?: string | null;
  auths?: Array<{ provider: "google" | "credentials"; providerId: string }>;
  createdAt?: string;
}

export interface NearbyDonor {
  _id: string;
  name: string;
  bloodGroup: BloodGroup;
  areaName: string;
  picture?: string;
  coordinates?: [number, number];
  distanceKm: number | null;
  isEligible: boolean;
  daysSinceLastDonation: number | null;
  phoneHidden: boolean;
}

export interface AcceptedDonorInfo {
  notificationId: string;
  donorId: string;
  name: string;
  bloodGroup?: BloodGroup;
  areaName?: string;
  phone?: string;
}

export interface BloodRequestItem {
  _id: string;
  seekerId: string | { _id: string; name: string; areaName?: string; email?: string };
  bloodGroup: BloodGroup;
  bagsNeeded: number;
  urgency: RequestUrgency;
  hospitalName: string;
  areaName: string;
  location?: GeoPoint;
  contactPhone?: string;
  phoneHidden?: boolean;
  note?: string;
  attachmentUrl?: string;
  rawText?: string;
  aiAssisted: boolean;
  status: RequestStatus;
  reviewStatus: ReviewStatus;
  flagReason?: string;
  notifiedCount?: number;
  acceptedDonors?: AcceptedDonorInfo[];
  myNotification?: {
    _id: string;
    donorResponse: DonorResponse;
    phoneUnlocked: boolean;
  } | null;
  createdAt: string;
  updatedAt?: string;
}

export interface IncomingNotification {
  _id: string;
  requestId: BloodRequestItem | null;
  seekerId: { _id: string; name: string; areaName?: string } | string;
  donorId: string;
  type: "BROADCAST" | "DIRECT_CONTACT";
  channel: "EMAIL" | "PREVIEW";
  deliveryStatus: "SENT" | "FAILED" | "SKIPPED";
  donorResponse: DonorResponse;
  message?: string;
  phoneUnlocked: boolean;
  isRead: boolean;
  sentAt: string;
}

export interface AiParsedRequest {
  bloodGroup: BloodGroup | null;
  bagsNeeded: number;
  urgency: RequestUrgency;
  hospitalName: string | null;
  areaName: string | null;
  contactPhone: string | null;
  note: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalDonors: number;
  availableDonors: number;
  activeRequests: number;
  fulfilledToday: number;
  needsReviewCount: number;
}

export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
  data: T;
}
