"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { NearbyDonor } from "@/types";

interface DonorMapProps {
  center: [number, number]; // [lat, lng]
  radiusKm: number;
  donors: NearbyDonor[];
  selectedDonorId?: string | null;
  onSelectDonor: (donor: NearbyDonor) => void;
}

function createDonorIcon(bloodGroup: string, isSelected: boolean) {
  const bg = isSelected ? "#0F172A" : "#DC2626";
  const ring = isSelected
    ? "0 0 0 4px rgba(220,38,38,0.28)"
    : "0 2px 6px rgba(15,23,42,0.28)";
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function DonorMap({
  center,
  radiusKm,
  donors,
  selectedDonorId,
  onSelectDonor,
}: DonorMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelectDonor);
  onSelectRef.current = onSelectDonor;

  // Initialize Leaflet map once with StrictMode-safe cleanup
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Guard against stale Leaflet instance ID across React 18 StrictMode remounts
    if ((container as unknown as { _leaflet_id?: number })._leaflet_id) {
      (container as unknown as { _leaflet_id?: number })._leaflet_id = undefined;
    }

    const map = L.map(container, {
      center,
      zoom: 13,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    // Ensure tiles fill the entire container after layout/dynamic mount
    const rafId = requestAnimationFrame(() => map.invalidateSize());
    const resizeObserver = new ResizeObserver(() => map.invalidateSize());
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update center, radius circle, and donor markers when props change
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    map.setView(center, map.getZoom(), { animate: true });
    layerGroup.clearLayers();

    L.circle(center, {
      radius: radiusKm * 1000,
      color: "#DC2626",
      fillColor: "#DC2626",
      fillOpacity: 0.06,
      weight: 1.5,
      dashArray: "6 6",
    }).addTo(layerGroup);

    L.marker(center, { icon: searchCenterIcon })
      .bindPopup(
        `<div style="font-size:12px;font-weight:600;">Search Center (${radiusKm} km radius)</div>`
      )
      .addTo(layerGroup);

    donors.forEach((donor) => {
      if (!donor.coordinates || donor.coordinates.length !== 2) return;
      const position: [number, number] = [
        donor.coordinates[1],
        donor.coordinates[0],
      ];
      const isSelected = selectedDonorId === donor._id;

      const marker = L.marker(position, {
        icon: createDonorIcon(donor.bloodGroup, isSelected),
      });

      marker.bindPopup(
        `<div style="font-size:12px;line-height:1.4;">
          <div style="font-weight:700;color:#0F172A;">${escapeHtml(donor.name)} (${escapeHtml(donor.bloodGroup)})</div>
          <div style="color:#475569;">${escapeHtml(donor.areaName)}</div>
          ${
            donor.distanceKm !== null
              ? `<div style="font-weight:600;color:#B91C1C;">${donor.distanceKm} km away</div>`
              : ""
          }
        </div>`
      );

      marker.on("click", () => onSelectRef.current(donor));
      marker.addTo(layerGroup);
    });
  }, [center, radiusKm, donors, selectedDonorId]);

  return (
    <div className="relative h-[440px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:h-[560px]">
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
