import React from "react";
import { CheckCircle2, Clock, Mail, MapPin, Shield } from "lucide-react";
import { NearbyDonor } from "@/types";
import { Badge, BloodGroupBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface DonorCardProps {
  donor: NearbyDonor;
  selected?: boolean;
  onSelect: (donor: NearbyDonor) => void;
  onContact: (donor: NearbyDonor) => void;
}

export function DonorCard({
  donor,
  selected = false,
  onSelect,
  onContact,
}: DonorCardProps) {
  return (
    <div
      onClick={() => onSelect(donor)}
      className={`cursor-pointer rounded-2xl border bg-white p-4 transition ${
        selected
          ? "border-brand-red ring-2 ring-red-500/15 shadow-sm"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <BloodGroupBadge group={donor.bloodGroup} />
          <div>
            <h3 className="text-sm font-bold text-brand-navy">{donor.name}</h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {donor.areaName}
              </span>
              {donor.distanceKm !== null ? (
                <span className="font-semibold text-brand-deep">
                  {donor.distanceKm} km away
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {donor.isEligible ? (
          <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-3 w-3" />
            Eligible
          </Badge>
        ) : (
          <Badge className="border-amber-200 bg-amber-50 text-amber-800">
            <Clock className="h-3 w-3" />
            Cooldown
          </Badge>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
          <Shield className="h-3.5 w-3.5" />
          Phone hidden until donor accepts
        </span>

        <Button
          size="sm"
          variant={selected ? "primary" : "outline"}
          onClick={(e) => {
            e.stopPropagation();
            onContact(donor);
          }}
        >
          <Mail className="h-3.5 w-3.5" />
          Request
        </Button>
      </div>
    </div>
  );
}
