"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { REVIEW_META, STATUS_META, URGENCY_META } from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";
import { BloodRequestItem, DonorResponse } from "@/types";
import { Badge, BloodGroupBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/FormPrimitives";
import { AlertBanner } from "@/components/ui/Feedback";
import { RequestStatusStepper } from "@/components/requests/RequestStatusStepper";

export default function RequestDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const [reqData, setReqData] = useState<BloodRequestItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!params.id || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<BloodRequestItem>(`/blood-request/${params.id}`);
      setReqData(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not load blood request"
      );
    } finally {
      setLoading(false);
    }
  }, [params.id, user]);

  useEffect(() => {
    if (!authLoading) void loadDetail();
  }, [authLoading, loadDetail]);

  const handleStatusUpdate = async (status: "FULFILLED" | "CANCELLED") => {
    if (!reqData) return;
    setUpdating(true);
    setError(null);
    try {
      await apiFetch(`/blood-request/${reqData._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadDetail();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not update status"
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleDonorRespond = async (
    donorResponse: Extract<DonorResponse, "ACCEPTED" | "DECLINED">
  ) => {
    if (!reqData?.myNotification?._id) return;
    setUpdating(true);
    setError(null);
    setSuccess(null);
    try {
      await apiFetch(`/notification/${reqData.myNotification._id}/respond`, {
        method: "PATCH",
        body: JSON.stringify({ donorResponse }),
      });
      setSuccess(
        donorResponse === "ACCEPTED"
          ? "Thank you! Seeker contact phone is now unlocked below."
          : "Your response has been recorded."
      );
      await loadDetail();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not submit your response"
      );
    } finally {
      setUpdating(false);
    }
  };

  if (authLoading || loading) {
    return (
      <Card className="mx-auto max-w-3xl p-8 text-center text-sm text-slate-500">
        Loading blood request details...
      </Card>
    );
  }

  if (!user) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h2 className="text-lg font-bold text-brand-navy">Sign in required</h2>
        <p className="mt-1 text-sm text-slate-500">
          Please sign in to view live request tracking and respond as a donor.
        </p>
        <Link href="/login" className="mt-4 inline-block">
          <Button>Sign in</Button>
        </Link>
      </Card>
    );
  }

  if (!reqData) {
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <AlertBanner tone="error" message={error || "Blood request not found."} />
        <Link href="/">
          <Button variant="outline">Back to donors</Button>
        </Link>
      </div>
    );
  }

  const seekerObj =
    typeof reqData.seekerId === "object" ? reqData.seekerId : null;
  const isOwner =
    seekerObj?._id === user._id || reqData.seekerId === user._id;
  const myNotif = reqData.myNotification;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <AlertBanner tone="error" message={error} />
      <AlertBanner tone="success" message={success} />

      {reqData.reviewStatus === "NEEDS_REVIEW" ? (
        <AlertBanner
          tone="warning"
          message={`Pending admin safety review${
            reqData.flagReason ? `: ${reqData.flagReason}` : "."
          }`}
        />
      ) : null}

      <Card className="space-y-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <BloodGroupBadge group={reqData.bloodGroup} />
            <div>
              <h1 className="text-xl font-extrabold text-brand-navy">
                {reqData.bloodGroup} Blood Needed ({reqData.bagsNeeded} bag
                {reqData.bagsNeeded > 1 ? "s" : ""})
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-slate-400" />
                {reqData.hospitalName}, {reqData.areaName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge className={URGENCY_META[reqData.urgency].badgeClass}>
              {URGENCY_META[reqData.urgency].label}
            </Badge>
            <Badge className={STATUS_META[reqData.status].badgeClass}>
              {STATUS_META[reqData.status].label}
            </Badge>
            <Badge className={REVIEW_META[reqData.reviewStatus].badgeClass}>
              {REVIEW_META[reqData.reviewStatus].label}
            </Badge>
          </div>
        </div>

        <RequestStatusStepper status={reqData.status} />

        {/* Direct Donor Response Banner when arriving from email or alert */}
        {!isOwner && myNotif ? (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-red-200 bg-brand-tint p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" />
              <div>
                <p className="text-sm font-bold text-brand-navy">
                  {myNotif.donorResponse === "PENDING"
                    ? "Can you help with this blood request?"
                    : `Your response: ${myNotif.donorResponse}`}
                </p>
                <p className="text-xs text-slate-600">
                  {myNotif.donorResponse === "PENDING"
                    ? "Accepting reveals the seeker's phone number and notifies them immediately."
                    : myNotif.donorResponse === "ACCEPTED"
                    ? "Thank you! You can call the seeker using the number below."
                    : "You declined this request."}
                </p>
              </div>
            </div>

            {myNotif.donorResponse === "PENDING" ? (
              <div className="flex shrink-0 gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  loading={updating}
                  onClick={() => handleDonorRespond("DECLINED")}
                >
                  Not this time
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  loading={updating}
                  onClick={() => handleDonorRespond("ACCEPTED")}
                >
                  I can donate
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs font-semibold uppercase text-slate-400">
              Donors notified
            </span>
            <p className="mt-1 flex items-center gap-1.5 font-bold text-brand-navy">
              <Mail className="h-4 w-4 text-brand-red" />
              {reqData.notifiedCount ?? 0} nearby donor(s)
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase text-slate-400">
              Seeker Contact
            </span>
            <p className="mt-1 flex items-center gap-1.5 font-bold text-brand-navy">
              <Phone className="h-4 w-4 text-emerald-600" />
              {reqData.contactPhone || "Hidden until you accept"}
            </p>
          </div>
        </div>

        {reqData.note ? (
          <div className="rounded-xl border border-slate-200 p-3.5 text-sm text-slate-700">
            <span className="block text-xs font-bold uppercase text-slate-400">
              Note
            </span>
            <p className="mt-1">{reqData.note}</p>
          </div>
        ) : null}

        {/* Accepted Donors */}
        <div className="space-y-2.5">
          <h2 className="text-sm font-bold text-brand-navy">
            Accepted Donors ({reqData.acceptedDonors?.length || 0})
          </h2>
          {reqData.acceptedDonors && reqData.acceptedDonors.length > 0 ? (
            <div className="space-y-2">
              {reqData.acceptedDonors.map((d) => (
                <div
                  key={d.notificationId}
                  className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3.5"
                >
                  <div>
                    <p className="text-sm font-bold text-brand-navy">{d.name}</p>
                    <p className="text-xs text-slate-600">{d.areaName}</p>
                  </div>
                  {d.phone ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-sm">
                      <Phone className="h-3.5 w-3.5" />
                      {d.phone}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
              <ShieldAlert className="h-4 w-4 text-slate-400" />
              Waiting for a nearby donor to accept. You will receive an email the moment someone does.
            </p>
          )}
        </div>

        {isOwner &&
        (reqData.status === "OPEN" || reqData.status === "MATCHED") ? (
          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              variant="danger"
              loading={updating}
              onClick={() => handleStatusUpdate("CANCELLED")}
            >
              Cancel request
            </Button>
            <Button
              variant="primary"
              loading={updating}
              onClick={() => handleStatusUpdate("FULFILLED")}
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark as fulfilled
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
