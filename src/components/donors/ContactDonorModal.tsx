"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { BloodRequestItem, NearbyDonor } from "@/types";
import { Button } from "@/components/ui/Button";
import { FormField, SelectInput, TextArea } from "@/components/ui/FormPrimitives";
import { AlertBanner, Modal } from "@/components/ui/Feedback";

interface ContactDonorModalProps {
  donor: NearbyDonor | null;
  onClose: () => void;
}

export function ContactDonorModal({ donor, onClose }: ContactDonorModalProps) {
  const { user } = useAuth();
  const [myRequests, setMyRequests] = useState<BloodRequestItem[]>([]);
  const [requestId, setRequestId] = useState("");
  const [message, setMessage] = useState("");
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!donor || !user) return;
    setError(null);
    setSuccess(null);
    setMessage(
      `Hi ${donor.name}, we urgently need ${donor.bloodGroup} blood. Could you help?`
    );

    const loadRequests = async () => {
      setLoadingRequests(true);
      try {
        const res = await apiFetch<BloodRequestItem[]>("/blood-request/my-requests");
        const openOnes = res.data.filter((r) => r.status !== "CANCELLED");
        setMyRequests(openOnes);
        if (openOnes.length > 0) setRequestId(openOnes[0]._id);
      } catch {
        setMyRequests([]);
      } finally {
        setLoadingRequests(false);
      }
    };
    void loadRequests();
  }, [donor, user]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donor || !requestId) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch("/notification", {
        method: "POST",
        body: JSON.stringify({
          requestId,
          donorId: donor._id,
          type: "DIRECT_CONTACT",
          message,
        }),
      });
      setSuccess(
        `Request sent to ${donor.name}. Your phone stays hidden until they accept.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not send notification"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(donor)}
      onClose={onClose}
      title={donor ? `Send request to ${donor.name}` : "Contact Donor"}
      subtitle={
        donor
          ? `${donor.bloodGroup} • ${donor.areaName}${
              donor.distanceKm !== null ? ` (${donor.distanceKm} km away)` : ""
            }`
          : undefined
      }
    >
      {!user ? (
        <div className="space-y-4">
          <AlertBanner
            tone="info"
            message="Please sign in first to send a direct blood donation request."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Link href="/login">
              <Button>Sign in to continue</Button>
            </Link>
          </div>
        </div>
      ) : loadingRequests ? (
        <p className="py-6 text-center text-sm text-slate-500">
          Loading your active blood requests...
        </p>
      ) : myRequests.length === 0 ? (
        <div className="space-y-4">
          <AlertBanner
            tone="warning"
            message="Create an emergency blood request first so the donor can see the hospital and units needed."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Link href="/requests/new">
              <Button>Create Blood Request</Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSend} className="space-y-4">
          <AlertBanner tone="error" message={error} />
          <AlertBanner tone="success" message={success} />

          <FormField label="Link to your blood request">
            <SelectInput
              value={requestId}
              onChange={(e) => setRequestId(e.target.value)}
              required
            >
              {myRequests.map((req) => (
                <option key={req._id} value={req._id}>
                  {req.bloodGroup} — {req.hospitalName} ({req.bagsNeeded} bag)
                </option>
              ))}
            </SelectInput>
          </FormField>

          <FormField label="Message for donor">
            <TextArea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share ward or timing details..."
            />
          </FormField>

          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            The donor gets an email and can accept or decline. Phone numbers stay
            private until accepted.
          </p>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose}>
              Back to donors
            </Button>
            <Button type="submit" loading={submitting} disabled={Boolean(success)}>
              <Mail className="h-4 w-4" />
              Send request by email
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
