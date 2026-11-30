"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, ShieldCheck, Sparkles, Users } from "lucide-react";
import { apiFetch, ApiError, buildFormDataWithJson } from "@/lib/api";
import { BLOOD_GROUPS, DHAKA_AREAS, RADIUS_OPTIONS } from "@/lib/constants";
import { searchLocations } from "@/lib/geocoding";
import { useAuth } from "@/context/AuthContext";
import {
  AiParsedRequest,
  BloodGroup,
  BloodRequestItem,
  NearbyDonor,
  RequestUrgency,
} from "@/types";
import { Button } from "@/components/ui/Button";
import {
  Card,
  FormField,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/ui/FormPrimitives";
import { AlertBanner } from "@/components/ui/Feedback";
import { LocationSearchInput } from "@/components/ui/LocationSearchInput";

const EXAMPLE_TEXTS = [
  "Need 2 bags of O+ urgently at Square Hospital, Panthapath today evening. Contact: 01711000114",
  "Immediate AB- blood needed for surgery at Labaid Hospital, Dhanmondi. Call 01711000116",
];

export default function NewBloodRequestPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [mode, setMode] = useState<"AI" | "MANUAL">("AI");
  const [rawText, setRawText] = useState("");
  const [aiModelUsed, setAiModelUsed] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);

  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [bagsNeeded, setBagsNeeded] = useState(1);
  const [urgency, setUrgency] = useState<RequestUrgency>("URGENT");
  const [hospitalName, setHospitalName] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(DHAKA_AREAS[0]);
  const [radiusKm, setRadiusKm] = useState(10);
  const [contactPhone, setContactPhone] = useState("");
  const [note, setNote] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const [liveMatchCount, setLiveMatchCount] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.phone && !contactPhone) {
      setContactPhone(user.phone);
    }
  }, [user, contactPhone]);

  useEffect(() => {
    const params = new URLSearchParams({
      bloodGroup,
      lat: String(selectedLocation.lat),
      lng: String(selectedLocation.lng),
      radiusKm: String(radiusKm),
      onlyEligible: "true",
    });

    apiFetch<NearbyDonor[]>(`/user/donors/nearby?${params.toString()}`)
      .then((res) => setLiveMatchCount(res.data.length))
      .catch(() => setLiveMatchCount(null));
  }, [bloodGroup, selectedLocation, radiusKm]);

  const handleExtractWithAi = async () => {
    if (rawText.trim().length < 5) {
      setError("Please describe the blood requirement first.");
      return;
    }
    setExtracting(true);
    setError(null);
    try {
      const res = await apiFetch<{
        modelName: string;
        extracted: AiParsedRequest;
      }>("/ai/parse-request", {
        method: "POST",
        body: JSON.stringify({ rawText }),
      });

      const ex = res.data.extracted;
      if (ex.bloodGroup) setBloodGroup(ex.bloodGroup);
      if (ex.bagsNeeded) setBagsNeeded(ex.bagsNeeded);
      if (ex.urgency) setUrgency(ex.urgency);
      if (ex.hospitalName) setHospitalName(ex.hospitalName);
      if (ex.areaName) {
        const matchedArea = DHAKA_AREAS.find((a) =>
          ex.areaName!.toLowerCase().includes(a.name.toLowerCase())
        );
        if (matchedArea) {
          setSelectedLocation(matchedArea);
        } else {
          const hits = await searchLocations(ex.areaName);
          if (hits.length > 0) setSelectedLocation(hits[0]);
        }
      }
      if (ex.contactPhone) setContactPhone(ex.contactPhone);
      if (ex.note) setNote(ex.note);
      setAiModelUsed(res.data.modelName);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not parse request text"
      );
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) {
      setError("Please review and confirm the details before notifying donors.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        bloodGroup,
        bagsNeeded: Number(bagsNeeded),
        urgency,
        hospitalName,
        areaName: selectedLocation.name,
        lat: selectedLocation.lat,
        lng: selectedLocation.lng,
        radiusKm: Number(radiusKm),
        contactPhone,
        note: note || undefined,
        rawText: rawText || undefined,
        aiAssisted: Boolean(aiModelUsed),
      };

      const formData = buildFormDataWithJson(payload, attachment, "attachment");
      const res = await apiFetch<{
        request: BloodRequestItem;
        matchedDonorsNotified: number;
      }>("/blood-request", {
        method: "POST",
        body: formData,
      });

      router.push(`/requests/${res.data.request._id}`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to create blood request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h1 className="text-xl font-extrabold text-brand-navy">
          Sign in to create an emergency request
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Verified accounts help keep the BloodMate donor network safe and spam-free.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/login">
            <Button>Sign in</Button>
          </Link>
          <Link href="/register">
            <Button variant="outline">Create account</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-deep">
            Emergency Request
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-brand-navy">
            Ask nearby donors for blood
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Describe the need in your own words with Gemini AI, or fill in the structured fields directly.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setMode("AI")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              mode === "AI"
                ? "bg-brand-navy text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Assist
          </button>
          <button
            type="button"
            onClick={() => setMode("MANUAL")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              mode === "MANUAL"
                ? "bg-brand-navy text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Manual Entry
          </button>
        </div>

        <AlertBanner tone="error" message={error} />

        {mode === "AI" ? (
          <Card className="space-y-4 p-5">
            <FormField
              label="Paste or type your message"
              hint="English or Bangla works"
            >
              <TextArea
                rows={3}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Need 2 bags of O+ urgently at Square Hospital today evening. Contact: 01711000114"
              />
            </FormField>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {EXAMPLE_TEXTS.map((ex, i) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setRawText(ex)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Try example {i + 1}
                  </button>
                ))}
              </div>

              <Button
                type="button"
                variant="secondary"
                loading={extracting}
                onClick={handleExtractWithAi}
              >
                <Sparkles className="h-4 w-4" />
                Extract details with AI
              </Button>
            </div>

            {aiModelUsed ? (
              <AlertBanner
                tone="success"
                message={`Extracted fields via ${aiModelUsed}. Please verify every detail below before notifying donors.`}
              />
            ) : null}
          </Card>
        ) : null}

        {/* Review & Structured Form */}
        <Card className="p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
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

              <FormField label="Bags needed">
                <TextInput
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={bagsNeeded}
                  onChange={(e) => setBagsNeeded(Number(e.target.value))}
                />
              </FormField>

              <FormField label="Urgency">
                <SelectInput
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as RequestUrgency)}
                >
                  <option value="CRITICAL">Needed within hours</option>
                  <option value="URGENT">Needed today</option>
                  <option value="NORMAL">Planned (e.g. surgery)</option>
                </SelectInput>
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Hospital or location">
                <TextInput
                  required
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  placeholder="Square Hospital"
                />
              </FormField>

              <FormField label="Area / City">
                <LocationSearchInput
                  value={selectedLocation}
                  onChange={setSelectedLocation}
                  placeholder="Search hospital area or city..."
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Search radius">
                <SelectInput
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                >
                  {RADIUS_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      Within {r} km
                    </option>
                  ))}
                </SelectInput>
              </FormField>

              <FormField label="Contact phone" hint="Shared only if donor accepts">
                <TextInput
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="01711000114"
                />
              </FormField>
            </div>

            <FormField label="Note for donors (optional)">
              <TextArea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ward or bed number, patient condition, anything donors should know"
              />
            </FormField>

            <FormField
              label="Requisition / Slip (optional)"
              hint="Uploaded to Cloudinary"
            >
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
              />
            </FormField>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-red"
              />
              <span>
                I confirm these details are correct. BloodMate will notify{" "}
                <strong>{liveMatchCount ?? "matching"}</strong> eligible{" "}
                <strong>{bloodGroup}</strong> donors within {radiusKm} km of{" "}
                {selectedLocation.name}.
              </span>
            </label>

            <Button type="submit" loading={submitting} size="lg" className="w-full">
              <Mail className="h-4 w-4" />
              Confirm & notify donors
            </Button>
          </form>
        </Card>
      </div>

      {/* Right Summary Panel */}
      <aside className="space-y-4 lg:col-span-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <Users className="h-4 w-4 text-brand-red" />
            Live Donor Match
          </div>
          <p className="mt-3 text-3xl font-extrabold text-brand-navy">
            {liveMatchCount ?? "—"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Eligible <strong>{bloodGroup}</strong> donors within{" "}
            <strong>{radiusKm} km</strong> of {selectedLocation.name}
          </p>
        </Card>

        <Card className="space-y-3 p-5">
          <h3 className="text-sm font-bold text-brand-navy">What happens next</h3>
          <ul className="space-y-2.5 text-xs text-slate-600">
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
              Matching donors nearby receive an alert email right away.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Your phone number stays hidden until a donor accepts.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              Suspicious requests are flagged for admin review to keep the network safe.
            </li>
          </ul>
        </Card>
      </aside>
    </div>
  );
}
