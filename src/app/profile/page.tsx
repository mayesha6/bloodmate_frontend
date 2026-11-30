"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  HeartHandshake,
  KeyRound,
  Phone,
  Save,
  Shield,
} from "lucide-react";
import { apiFetch, ApiError, buildFormDataWithJson } from "@/lib/api";
import {
  BLOOD_GROUPS,
  DHAKA_AREAS,
  RADIUS_OPTIONS,
  STATUS_META,
} from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";
import {
  BloodGroup,
  BloodRequestItem,
  DonorResponse,
  IncomingNotification,
} from "@/types";
import { Badge, BloodGroupBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  FormField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormPrimitives";
import { AlertBanner, EmptyState } from "@/components/ui/Feedback";
import { LocationSearchInput } from "@/components/ui/LocationSearchInput";

export default function ProfilePage() {
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [tab, setTab] = useState<"SETTINGS" | "INCOMING" | "MY_REQUESTS" | "SECURITY">(
    "SETTINGS"
  );

  // Donor & profile settings
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isDonor, setIsDonor] = useState(false);
  const [isAvailable, setIsAvailable] = useState(false);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [selectedLocation, setSelectedLocation] = useState(DHAKA_AREAS[0]);
  const [preferredRadiusKm, setPreferredRadiusKm] = useState(10);
  const [showNeighborhoodOnly, setShowNeighborhoodOnly] = useState(true);
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(true);
  const [lastDonatedAt, setLastDonatedAt] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);

  // Data tabs
  const [incoming, setIncoming] = useState<IncomingNotification[]>([]);
  const [myRequests, setMyRequests] = useState<BloodRequestItem[]>([]);

  // Security tab
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadTabsData = useCallback(async () => {
    if (!user) return;
    try {
      const [incomingRes, requestsRes] = await Promise.all([
        apiFetch<IncomingNotification[]>("/notification/incoming"),
        apiFetch<BloodRequestItem[]>("/blood-request/my-requests"),
      ]);
      setIncoming(incomingRes.data);
      setMyRequests(requestsRes.data);
    } catch {
      // Non-blocking for profile settings
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone || "");
    setIsDonor(user.isDonor);
    setIsAvailable(user.isAvailable);
    if (user.bloodGroup) setBloodGroup(user.bloodGroup);
    if (user.areaName || user.location?.coordinates?.length === 2) {
      const coords = user.location?.coordinates;
      setSelectedLocation({
        name: user.areaName || DHAKA_AREAS[0].name,
        lat: coords?.[1] ?? DHAKA_AREAS[0].lat,
        lng: coords?.[0] ?? DHAKA_AREAS[0].lng,
      });
    }
    setPreferredRadiusKm(user.preferredRadiusKm || 10);
    setShowNeighborhoodOnly(user.showNeighborhoodOnly ?? true);
    setEmailAlertsEnabled(user.emailAlertsEnabled ?? true);
    setLastDonatedAt(
      user.lastDonatedAt ? user.lastDonatedAt.slice(0, 10) : ""
    );
    void loadTabsData();
  }, [user, loadTabsData]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        name,
        phone: phone || undefined,
        isDonor,
        isAvailable,
        bloodGroup,
        areaName: selectedLocation.name,
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
        preferredRadiusKm: Number(preferredRadiusKm),
        showNeighborhoodOnly,
        emailAlertsEnabled,
        lastDonatedAt: lastDonatedAt
          ? new Date(lastDonatedAt).toISOString()
          : null,
      };

      const formData = buildFormDataWithJson(payload, avatar, "picture");
      await apiFetch("/user/me", {
        method: "PATCH",
        body: formData,
      });
      await refreshUser();
      setAvatar(null);
      setSuccess("Profile and donor settings updated.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleRespondNotification = async (
    id: string,
    donorResponse: Extract<DonorResponse, "ACCEPTED" | "DECLINED">
  ) => {
    setError(null);
    setSuccess(null);
    try {
      await apiFetch(`/notification/${id}/respond`, {
        method: "PATCH",
        body: JSON.stringify({ donorResponse }),
      });
      await loadTabsData();
      setSuccess(
        donorResponse === "ACCEPTED"
          ? "Thank you! Seeker contact details are now unlocked."
          : "Response recorded."
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit response");
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    const hasCredentials = user?.auths?.some((a) => a.provider === "credentials");
    try {
      if (hasCredentials) {
        await apiFetch("/auth/change-password", {
          method: "POST",
          body: JSON.stringify({ oldPassword, newPassword, confirmPassword }),
        });
      } else {
        await apiFetch("/auth/set-password", {
          method: "POST",
          body: JSON.stringify({ password: newPassword }),
        });
      }
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      await refreshUser();
      setSuccess("Password updated successfully.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Password update failed");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <Card className="mx-auto max-w-4xl p-8 text-center text-sm text-slate-500">
        Loading your profile...
      </Card>
    );
  }

  if (!user) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h2 className="text-lg font-bold text-brand-navy">Sign in required</h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to manage donor availability, incoming alerts, and your requests.
        </p>
        <Link href="/login" className="mt-4 inline-block">
          <Button>Sign in</Button>
        </Link>
      </Card>
    );
  }

  const daysSinceDonation = lastDonatedAt
    ? Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(lastDonatedAt).getTime()) / (1000 * 60 * 60 * 24)
        )
      )
    : null;
  const isEligible = daysSinceDonation === null || daysSinceDonation >= 90;
  const hasCredentials = user.auths?.some((a) => a.provider === "credentials");

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header Summary Card */}
      <Card className="flex flex-col justify-between gap-4 border-brand-navy bg-brand-navy p-6 text-white sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          {user.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.picture}
              alt={user.name}
              className="h-14 w-14 rounded-2xl border border-white/20 object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-red text-xl font-extrabold">
              {user.bloodGroup || user.name[0]}
            </div>
          )}
          <div>
            <h1 className="text-xl font-extrabold">{user.name}</h1>
            <p className="text-xs text-slate-300">
              {user.email} • {user.areaName || "Dhaka"}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold">
                {isDonor && isAvailable ? "Donor mode ON" : "Seeker mode"}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isEligible
                    ? "bg-emerald-500/20 text-emerald-200"
                    : "bg-amber-500/20 text-amber-200"
                }`}
              >
                {isEligible
                  ? daysSinceDonation !== null
                    ? `Eligible (${daysSinceDonation} days since last)`
                    : "Eligible to donate"
                  : `Cooldown (${daysSinceDonation}/90 days)`}
              </span>
            </div>
          </div>
        </div>

        <Link href="/requests/new">
          <Button variant="primary">New blood request</Button>
        </Link>
      </Card>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { key: "SETTINGS", label: "Donor Settings", icon: HeartHandshake },
          {
            key: "INCOMING",
            label: `Incoming Alerts (${incoming.length})`,
            icon: Bell,
          },
          {
            key: "MY_REQUESTS",
            label: `My Requests (${myRequests.length})`,
            icon: CheckCircle2,
          },
          { key: "SECURITY", label: "Password & Security", icon: KeyRound },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setTab(item.key as typeof tab);
                setError(null);
                setSuccess(null);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? "bg-brand-navy text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      <AlertBanner tone="error" message={error} />
      <AlertBanner tone="success" message={success} />

      {/* Tab 1: Settings */}
      {tab === "SETTINGS" ? (
        <Card className="p-6">
          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Full name">
                <TextInput
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </FormField>
              <FormField label="Phone number">
                <TextInput
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01711000103"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Blood group">
                <SelectInput
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                >
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Area / City">
                <LocationSearchInput
                  value={selectedLocation}
                  onChange={setSelectedLocation}
                  placeholder="Search your area or city..."
                />
              </FormField>
              <FormField label="Alert radius">
                <SelectInput
                  value={preferredRadiusKm}
                  onChange={(e) => setPreferredRadiusKm(Number(e.target.value))}
                >
                  {RADIUS_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      Within {r} km
                    </option>
                  ))}
                </SelectInput>
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Last donation date"
                hint="90-day whole-blood cooldown rule"
              >
                <TextInput
                  type="date"
                  value={lastDonatedAt}
                  onChange={(e) => setLastDonatedAt(e.target.value)}
                />
              </FormField>

              <FormField
                label="Update profile photo"
                hint="Stored on Cloudinary"
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setAvatar(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold file:text-slate-700"
                />
              </FormField>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <span className="block text-sm font-bold text-brand-navy">
                    List me as a blood donor
                  </span>
                  <span className="text-xs text-slate-500">
                    Enable your donor profile so seekers can match your blood group.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isDonor}
                  onChange={(e) => setIsDonor(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-red"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-slate-200 pt-3">
                <div>
                  <span className="block text-sm font-bold text-brand-navy">
                    Available to donate right now
                  </span>
                  <span className="text-xs text-slate-500">
                    Turn off anytime if you are traveling or unavailable.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-red"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-slate-200 pt-3">
                <div className="flex items-start gap-2">
                  <Shield className="mt-0.5 h-4 w-4 text-emerald-600" />
                  <div>
                    <span className="block text-sm font-bold text-brand-navy">
                      Show neighborhood only (privacy mode)
                    </span>
                    <span className="text-xs text-slate-500">
                      Hides exact GPS coordinates and keeps your phone private until you accept.
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={showNeighborhoodOnly}
                  onChange={(e) => setShowNeighborhoodOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-red"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-slate-200 pt-3">
                <div>
                  <span className="block text-sm font-bold text-brand-navy">
                    Email me about urgent matching requests
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlertsEnabled}
                  onChange={(e) => setEmailAlertsEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-red"
                />
              </label>
            </div>

            <div className="flex justify-end">
              <Button type="submit" loading={saving} size="lg">
                <Save className="h-4 w-4" />
                Save changes
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {/* Tab 2: Incoming Donor Requests */}
      {tab === "INCOMING" ? (
        incoming.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-8 w-8" />}
            title="No incoming donation alerts yet"
            description="When a nearby seeker requests your blood group, it will appear here."
          />
        ) : (
          <div className="space-y-3">
            {incoming.map((item) => {
              const req = item.requestId;
              return (
                <Card key={item._id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <BloodGroupBadge group={req?.bloodGroup} />
                      <div>
                        <p className="text-sm font-bold text-brand-navy">
                          {req?.hospitalName || "Blood Request"} ({req?.bagsNeeded || 1} bag)
                        </p>
                        <p className="text-xs text-slate-500">
                          {req?.areaName} • {item.type === "DIRECT_CONTACT" ? "Direct request" : "Nearby match"}
                        </p>
                        {item.message ? (
                          <p className="mt-1.5 text-xs text-slate-700">
                            &ldquo;{item.message}&rdquo;
                          </p>
                        ) : null}
                        {item.phoneUnlocked && req?.contactPhone ? (
                          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            <Phone className="h-3.5 w-3.5" />
                            Seeker phone: {req.contactPhone}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {item.donorResponse === "PENDING" ? (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleRespondNotification(item._id, "DECLINED")
                          }
                        >
                          Not this time
                        </Button>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() =>
                            handleRespondNotification(item._id, "ACCEPTED")
                          }
                        >
                          I can donate
                        </Button>
                      </div>
                    ) : (
                      <Badge
                        className={
                          item.donorResponse === "ACCEPTED"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }
                      >
                        {item.donorResponse}
                      </Badge>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : null}

      {/* Tab 3: My Blood Requests */}
      {tab === "MY_REQUESTS" ? (
        myRequests.length === 0 ? (
          <EmptyState
            title="You haven't created any requests yet"
            description="Create an emergency blood request to find matching donors nearby."
            action={
              <Link href="/requests/new">
                <Button>Create Emergency Request</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {myRequests.map((req) => (
              <Link key={req._id} href={`/requests/${req._id}`}>
                <Card className="flex items-center justify-between p-4 transition hover:border-slate-300">
                  <div className="flex items-center gap-3">
                    <BloodGroupBadge group={req.bloodGroup} size="sm" />
                    <div>
                      <p className="text-sm font-bold text-brand-navy">
                        {req.hospitalName} ({req.bagsNeeded} bag)
                      </p>
                      <p className="text-xs text-slate-500">
                        {req.areaName} • {req.notifiedCount ?? 0} notified •{" "}
                        {req.acceptedDonors?.length ?? 0} accepted
                      </p>
                    </div>
                  </div>
                  <Badge className={STATUS_META[req.status].badgeClass}>
                    {STATUS_META[req.status].label}
                  </Badge>
                </Card>
              </Link>
            ))}
          </div>
        )
      ) : null}

      {/* Tab 4: Security (Change / Set Password) */}
      {tab === "SECURITY" ? (
        <Card className="max-w-lg p-6">
          <h2 className="text-base font-bold text-brand-navy">
            {hasCredentials ? "Change password" : "Set a password for email login"}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Must be 8+ characters with uppercase, lowercase, number, and symbol.
          </p>

          <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-4">
            {hasCredentials ? (
              <FormField label="Current password">
                <TextInput
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
              </FormField>
            ) : null}

            <FormField label="New password">
              <TextInput
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </FormField>

            {hasCredentials ? (
              <FormField label="Confirm new password">
                <TextInput
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </FormField>
            ) : null}

            <Button type="submit" loading={saving}>
              <KeyRound className="h-4 w-4" />
              {hasCredentials ? "Update password" : "Set password"}
            </Button>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
