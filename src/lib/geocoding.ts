import { AreaPreset, DHAKA_AREAS } from "@/lib/constants";

interface NominatimItem {
  display_name: string;
  lat: string;
  lon: string;
}

function formatLocationName(displayName: string): string {
  const parts = displayName
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return displayName;
  if (parts.length === 1) return parts[0];
  return `${parts[0]}, ${parts[1]}`;
}

export async function searchLocations(query: string): Promise<AreaPreset[]> {
  const trimmed = query.trim();
  if (!trimmed) return DHAKA_AREAS.slice(0, 6);

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=bd&limit=6&q=${encodeURIComponent(
      trimmed
    )}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error("Geocoding failed");

    const data = (await res.json()) as NominatimItem[];
    if (data.length > 0) {
      return data.map((item) => ({
        name: formatLocationName(item.display_name),
        lat: Number(Number(item.lat).toFixed(5)),
        lng: Number(Number(item.lon).toFixed(5)),
      }));
    }
  } catch {
    // Fall back to preset matching if offline or rate-limited
  }

  return DHAKA_AREAS.filter((a) =>
    a.name.toLowerCase().includes(trimmed.toLowerCase())
  );
}

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<AreaPreset> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      const data = (await res.json()) as NominatimItem;
      if (data?.display_name) {
        return {
          name: formatLocationName(data.display_name),
          lat: Number(lat.toFixed(5)),
          lng: Number(lng.toFixed(5)),
        };
      }
    }
  } catch {
    // Ignore reverse-geocode failure and return coordinates label
  }

  return {
    name: `GPS (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
    lat: Number(lat.toFixed(5)),
    lng: Number(lng.toFixed(5)),
  };
}
