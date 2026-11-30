"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { REVIEW_META, STATUS_META } from "@/lib/constants";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { useAuth } from "@/context/AuthContext";
import {
  BloodRequestItem,
  DashboardStats,
  ReviewStatus,
  UserProfile,
} from "@/types";
import { Badge, BloodGroupBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, TextInput } from "@/components/ui/FormPrimitives";
import { AlertBanner } from "@/components/ui/Feedback";

export default function AdminDashboardPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<"REQUESTS" | "USERS">("REQUESTS");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [requests, setRequests] = useState<BloodRequestItem[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) {
      setInitialLoading(false);
      return;
    }
    setRefreshing(true);
    setError(null);
    try {
      const q = debouncedSearch.trim()
        ? `&searchTerm=${encodeURIComponent(debouncedSearch.trim())}`
        : "";
      const [statsRes, reqRes, usersRes] = await Promise.all([
        apiFetch<DashboardStats>("/admin/stats"),
        apiFetch<BloodRequestItem[]>(`/blood-request?limit=30${q}`),
        apiFetch<UserProfile[]>(`/user?limit=30${q}`),
      ]);
      setStats(statsRes.data);
      setRequests(reqRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load admin dashboard"
      );
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, [isAdmin, debouncedSearch]);

  useEffect(() => {
    if (!authLoading) void loadAdminData();
  }, [authLoading, loadAdminData]);

  const handleReviewRequest = async (id: string, reviewStatus: ReviewStatus) => {
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/blood-request/${id}/review`, {
        method: "PATCH",
        body: JSON.stringify({
          reviewStatus,
          flagReason: reviewStatus === "REJECTED" ? "Rejected by admin moderation" : "",
        }),
      });
      setNotice(`Request marked as ${reviewStatus}.`);
      await loadAdminData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Review update failed");
    }
  };

  const handleToggleUserActive = async (target: UserProfile) => {
    setError(null);
    setNotice(null);
    const nextStatus = target.isActive === "ACTIVE" ? "BLOCKED" : "ACTIVE";
    try {
      await apiFetch(`/user/${target._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
      });
      setNotice(`${target.name} is now ${nextStatus}.`);
      await loadAdminData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update user");
    }
  };

  if (authLoading || initialLoading) {
    return (
      <Card className="p-8 text-center text-sm text-slate-500">
        Loading admin dashboard...
      </Card>
    );
  }

  if (!user || !isAdmin) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-brand-red" />
        <h1 className="mt-3 text-xl font-extrabold text-brand-navy">
          Admin access required
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          This area is restricted to ADMIN and SUPER_ADMIN roles.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/">
            <Button variant="outline">Back home</Button>
          </Link>
          <Link href="/login">
            <Button>Sign in as Admin</Button>
          </Link>
        </div>
      </Card>
    );
  }

  const kpis = [
    { label: "Total donors", value: stats?.totalDonors ?? 0 },
    {
      label: "Available now",
      value: stats?.availableDonors ?? 0,
      hint: stats?.totalDonors
        ? `${Math.round(((stats.availableDonors || 0) / stats.totalDonors) * 100)}% of donors`
        : undefined,
    },
    { label: "Active emergency requests", value: stats?.activeRequests ?? 0 },
    { label: "Fulfilled today", value: stats?.fulfilledToday ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-deep">
            RBAC Admin Console
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-brand-navy">
            Admin dashboard
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Review flagged emergency requests and keep the donor network trustworthy.
          </p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4">
            <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
            <p className="mt-1.5 text-2xl font-extrabold text-brand-navy">
              {kpi.value}
            </p>
            {kpi.hint ? (
              <p className="mt-0.5 text-xs font-medium text-emerald-600">
                {kpi.hint}
              </p>
            ) : null}
          </Card>
        ))}
      </div>

      {stats && stats.needsReviewCount > 0 ? (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          {stats.needsReviewCount} request(s) flagged for manual safety review before donors can trust them.
        </div>
      ) : null}

      <AlertBanner tone="error" message={error} />
      <AlertBanner tone="success" message={notice} />

      {/* Controls */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab("REQUESTS")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "REQUESTS"
                ? "bg-brand-navy text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Emergency requests ({requests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("USERS")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "USERS"
                ? "bg-brand-navy text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Users & donors ({users.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <TextInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hospital, area, name..."
            className="pl-9 pr-16"
          />
          {refreshing ? (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400">
              Loading...
            </span>
          ) : null}
        </div>
      </div>

      {/* Emergency Requests Table */}
      {tab === "REQUESTS" ? (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Blood</th>
                <th className="px-4 py-3">Hospital & Area</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Review</th>
                <th className="px-4 py-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((req) => (
                <tr
                  key={req._id}
                  className={
                    req.reviewStatus === "NEEDS_REVIEW" ? "bg-amber-50/40" : ""
                  }
                >
                  <td className="px-4 py-3">
                    <BloodGroupBadge group={req.bloodGroup} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/requests/${req._id}`}
                      className="font-bold text-brand-navy hover:underline"
                    >
                      {req.hospitalName}
                    </Link>
                    <p className="text-xs text-slate-500">{req.areaName}</p>
                    {req.flagReason ? (
                      <p className="mt-1 text-xs font-medium text-amber-800">
                        {req.flagReason}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={STATUS_META[req.status].badgeClass}>
                      {STATUS_META[req.status].label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={REVIEW_META[req.reviewStatus].badgeClass}>
                      {REVIEW_META[req.reviewStatus].label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReviewRequest(req._id, "APPROVED")}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleReviewRequest(req._id, "REJECTED")}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : null}

      {/* Users & Donors Table */}
      {tab === "USERS" ? (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Blood & Area</th>
                <th className="px-4 py-3">Donor Status</th>
                <th className="px-4 py-3">Role / Account</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-brand-navy">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <BloodGroupBadge group={u.bloodGroup} size="sm" />
                      <span className="text-xs text-slate-600">
                        {u.areaName || "—"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {u.isDonor ? (
                      <Badge
                        className={
                          u.isAvailable
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }
                      >
                        {u.isAvailable ? "Available" : "Paused"}
                      </Badge>
                    ) : (
                      <span className="text-xs text-slate-400">Seeker only</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-bold text-brand-navy">
                      {u.role}
                    </span>
                    <span className="ml-2 text-xs text-slate-500">
                      ({u.isActive})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role === "USER" ? (
                      <Button
                        size="sm"
                        variant={u.isActive === "ACTIVE" ? "danger" : "outline"}
                        onClick={() => handleToggleUserActive(u)}
                      >
                        {u.isActive === "ACTIVE" ? "Block" : "Activate"}
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-400">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : null}
    </div>
  );
}
