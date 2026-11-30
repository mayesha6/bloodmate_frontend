"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  AlertCircle,
  LocateFixed,
  MapPin,
  PlusCircle,
  Search,
  Users,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import {
  BLOOD_GROUPS,
  DHAKA_AREAS,
  RADIUS_OPTIONS,
  URGENCY_META,
} from "@/lib/constants";
import { BloodGroup, BloodRequestItem, NearbyDonor } from "@/types";
import { Badge, BloodGroupBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, SelectInput, TextInput } from "@/components/ui/FormPrimitives";
import { AlertBanner, EmptyState } from "@/components/ui/Feedback";
import { DonorCard } from "@/components/donors/DonorCard";
import { ContactDonorModal } from "@/components/donors/ContactDonorModal";

const DonorMap = dynamic(() => import("@/components/donors/DonorMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[440px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-sm text-slate-500 lg:h-[560px]">
      Loading OpenStreetMap...
    </div>
  ),
});

export default function HomePage() {
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | "ALL">("ALL");
  const [selectedArea, setSelectedArea] = useState(DHAKA_AREAS[0]);
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [onlyEligible, setOnlyEligible] = useState<boolean>(true);
  const [areaQuery, setAreaQuery] = useState("");

  const [donors, setDonors] = useState<NearbyDonor[]>([]);
  const [openRequests, setOpenRequests] = useState<BloodRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDonorId, setSelectedDonorId] = useState<string | null>(null);
  const [contactTarget, setContactTarget] = useState<NearbyDonor | null>(null);

  const fetchDiscoveryData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        lat: String(selectedArea.lat),
        lng: String(selectedArea.lng),
        radiusKm: String(radiusKm),
        onlyEligible: String(onlyEligible),
      });
      if (selectedGroup !== "ALL") params.set("bloodGroup", selectedGroup);
      if (areaQuery.trim()) params.set("areaName", areaQuery.trim());

      const [donorsRes, requestsRes] = await Promise.all([
        apiFetch<NearbyDonor[]>(`/user/donors/nearby?${params.toString()}`),
        apiFetch<BloodRequestItem[]>("/blood-request?status=OPEN&limit=4"),
      ]);

      setDonors(donorsRes.data);
      setOpenRequests(requestsRes.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to connect to BloodMate API. Check that the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedArea, radiusKm, onlyEligible, selectedGroup, areaQuery]);

  useEffect(() => {
    void fetchDiscoveryData();
  }, [fetchDiscoveryData]);

  const handleUseBrowserLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setSelectedArea({
        name: "Your Current Location",
        lat: Number(pos.coords.latitude.toFixed(4)),
        lng: Number(pos.coords.longitude.toFixed(4)),
      });
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Hero Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand-deep">
            <Users className="h-3.5 w-3.5" />
            {donors.length} donors matched within {radiusKm} km
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-navy">
            Find blood donors near you
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Matched by blood group, eligibility cooldown, and distance. Phone numbers stay private until a donor accepts.
          </p>
        </div>

        <Link href="/requests/new" className="shrink-0">
          <Button size="lg" variant="primary" className="w-full sm:w-auto">
            <PlusCircle className="h-4 w-4" />
            Create Emergency Request
          </Button>
        </Link>
      </div>

      {/* Filter Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedGroup("ALL")}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                selectedGroup === "ALL"
                  ? "bg-brand-navy text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              All groups
            </button>
            {BLOOD_GROUPS.map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  selectedGroup === group
                    ? "bg-brand-red text-white shadow-sm"
                    : "bg-brand-tint text-brand-deep hover:bg-red-100"
                }`}
              >
                {group}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <TextInput
                value={areaQuery}
                onChange={(e) => setAreaQuery(e.target.value)}
                placeholder="Filter by neighborhood (e.g. Dhanmondi)"
                className="pl-9"
              />
            </div>

            <SelectInput
              value={selectedArea.name}
              onChange={(e) => {
                const found = DHAKA_AREAS.find((a) => a.name === e.target.value);
                if (found) setSelectedArea(found);
              }}
            >
              {DHAKA_AREAS.map((area) => (
                <option key={area.name} value={area.name}>
                  Center: {area.name}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
            >
              {RADIUS_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  Within {r} km radius
                </option>
              ))}
            </SelectInput>

            <div className="flex items-center justify-between gap-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={onlyEligible}
                  onChange={(e) => setOnlyEligible(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-red focus:ring-brand-red"
                />
                Eligible only
              </label>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleUseBrowserLocation}
                title="Use my GPS coordinates"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                GPS
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <AlertBanner tone="error" message={error} />

      {/* Split Layout: Donor Cards + OpenStreetMap Leaflet */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {loading ? (
            <Card className="p-8 text-center text-sm text-slate-500">
              Searching nearby donors...
            </Card>
          ) : donors.length === 0 ? (
            <EmptyState
              icon={<MapPin className="h-8 w-8" />}
              title="No matching donors in this radius"
              description="Try expanding the radius or switching blood group filters."
              action={
                <Button variant="outline" onClick={() => setRadiusKm(50)}>
                  Expand to 50 km
                </Button>
              }
            />
          ) : (
            <div className="max-h-[560px] space-y-3 overflow-y-auto pr-1">
              {donors.map((donor) => (
                <DonorCard
                  key={donor._id}
                  donor={donor}
                  selected={selectedDonorId === donor._id}
                  onSelect={(d) => setSelectedDonorId(d._id)}
                  onContact={(d) => setContactTarget(d)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <DonorMap
            center={[selectedArea.lat, selectedArea.lng]}
            radiusKm={radiusKm}
            donors={donors}
            selectedDonorId={selectedDonorId}
            onSelectDonor={(d) => setSelectedDonorId(d._id)}
          />
        </div>
      </div>

      {/* Active Emergency Requests Strip */}
      {openRequests.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-brand-navy">
              <AlertCircle className="h-4 w-4 text-brand-red" />
              Active Emergency Requests
            </h2>
            <Link
              href="/requests/new"
              className="text-xs font-semibold text-brand-deep hover:underline"
            >
              Post a request →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {openRequests.map((req) => (
              <Link key={req._id} href={`/requests/${req._id}`}>
                <Card className="h-full p-4 transition hover:border-slate-300 hover:shadow">
                  <div className="flex items-center justify-between">
                    <BloodGroupBadge group={req.bloodGroup} size="sm" />
                    <Badge className={URGENCY_META[req.urgency].badgeClass}>
                      {URGENCY_META[req.urgency].label}
                    </Badge>
                  </div>
                  <p className="mt-2.5 text-sm font-bold text-brand-navy">
                    {req.hospitalName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {req.areaName} • {req.bagsNeeded} bag(s)
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <ContactDonorModal
        donor={contactTarget}
        onClose={() => setContactTarget(null)}
      />
    </div>
  );
}
