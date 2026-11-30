"use client";

import React, { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin, Search } from "lucide-react";
import { AreaPreset, DHAKA_AREAS } from "@/lib/constants";
import { reverseGeocode, searchLocations } from "@/lib/geocoding";

interface LocationSearchInputProps {
  value: AreaPreset;
  onChange: (location: AreaPreset) => void;
  placeholder?: string;
  showGpsButton?: boolean;
}

export function LocationSearchInput({
  value,
  onChange,
  placeholder = "Search any area or city (e.g. Mirpur, Sylhet, Chattogram)",
  showGpsButton = true,
}: LocationSearchInputProps) {
  const [query, setQuery] = useState(value.name);
  const [results, setResults] = useState<AreaPreset[]>(DHAKA_AREAS.slice(0, 6));
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setQuery(value.name);
  }, [value.name]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      setSearching(true);
      const hits = await searchLocations(query);
      setResults(hits);
      setSearching(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [query, open]);

  const handleGps = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const resolved = await reverseGeocode(
          pos.coords.latitude,
          pos.coords.longitude
        );
        onChange(resolved);
        setQuery(resolved.name);
        setOpen(false);
        setLocating(false);
      },
      () => setLocating(false)
    );
  };

  return (
    <div ref={wrapperRef} className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder={placeholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-red-500/15"
          />
        </div>

        {showGpsButton ? (
          <button
            type="button"
            onClick={handleGps}
            disabled={locating}
            title="Use my current GPS location"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <LocateFixed className="h-3.5 w-3.5 text-brand-red" />
            {locating ? "..." : "GPS"}
          </button>
        ) : null}
      </div>

      {open ? (
        <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
          {searching ? (
            <p className="px-3 py-2 text-xs text-slate-500">
              Searching OpenStreetMap...
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-2 text-xs text-slate-500">
              No places found. Try another area or city name.
            </p>
          ) : (
            results.map((item) => (
              <button
                key={`${item.name}-${item.lat}-${item.lng}`}
                type="button"
                onClick={() => {
                  onChange(item);
                  setQuery(item.name);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition hover:bg-slate-50"
              >
                <span className="flex items-center gap-2 font-semibold text-brand-navy">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-red" />
                  {item.name}
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">
                  {item.lat.toFixed(2)}, {item.lng.toFixed(2)}
                </span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
