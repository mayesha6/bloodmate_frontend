"use client";

import React, { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Popup, Circle, TileLayer, useMap } from "react-leaflet";
import { NearbyDonor } from "@/types";

interface DonorMapProps {
  center: [number, number]; // [lat, lng]
  radiusKm: number;
  donors: NearbyDonor[];
  selectedDonorId?: string | null;
  onSelectDonor: (donor: NearbyDonor) => void;
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
}

function createDonorIcon(bloodGroup: string, isSelected: boolean) {
  const bg = isSelected ? "#0F172A" : "#DC2626";
  const ring = isSelected ? "0 0 0 4px rgba(220,38,38,0.28)" : "0 2px 6px rgba(15,23,42,0.28)";
  return L.divIcon({
    className: "bloodmate-pin",
    html: `<div style="background:${bg};color:#fff;font-weight:700;font-size:11px;padding:4px 8px;border-radius:9999px;border:2px solid #fff;box-shadow:${ring};white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;">${bloodGroup}</div>`,
    iconSize: [42, 28],
    iconAnchor: [21, 14],
  });
}

const searchCenterIcon = L.divIcon({
  className: "bloodmate-search-pin",
  html: `<div style="width:16px;height:16px;border-radius:9999px;background:#0F172A;border:3px solid #fff;box-shadow:0 0 0 4px rgba(15,23,42,0.2);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function DonorMap({
  center,
  radiusKm,
  donors,
  selectedDonorId,
  onSelectDonor,
}: DonorMapProps) {
  return (
    <div className="relative h-[440px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:h-[560px]">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom
        className="h-full w-full"
      >
        <RecenterMap center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Circle
          center={center}
          radius={radiusKm * 1000}
          pathOptions={{
            color: "#DC2626",
            fillColor: "#DC2626",
            fillOpacity: 0.06,
            weight: 1.5,
            dashArray: "6 6",
          }}
        />

        <Marker position={center} icon={searchCenterIcon}>
          <Popup>
            <div className="text-xs font-semibold text-brand-navy">
              Search Center ({radiusKm} km radius)
            </div>
          </Popup>
        </Marker>

        {donors.map((donor) => {
          if (!donor.coordinates || donor.coordinates.length !== 2) return null;
          const position: [number, number] = [
            donor.coordinates[1],
            donor.coordinates[0],
          ];
          const isSelected = selectedDonorId === donor._id;

          return (
            <Marker
              key={donor._id}
              position={position}
              icon={createDonorIcon(donor.bloodGroup, isSelected)}
              eventHandlers={{
                click: () => onSelectDonor(donor),
              }}
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-brand-navy">
                    {donor.name} ({donor.bloodGroup})
                  </p>
                  <p className="text-slate-600">{donor.areaName}</p>
                  {donor.distanceKm !== null ? (
                    <p className="font-medium text-brand-deep">
                      {donor.distanceKm} km away
                    </p>
                  ) : null}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
