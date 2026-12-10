export const SERVICEABLE_DISTRICTS = ["mumbai", "thane"];

/**
 * Checks whether reverse-geocoded text strings match Mumbai or Thane districts.
 */
export function detectServiceableDistrictFromNames(names = []) {
  const joined = names
    .filter(Boolean)
    .map((n) => String(n).toLowerCase())
    .join(" | ");

  if (!joined) return null;
  if (joined.includes("mumbai")) return "Mumbai";
  if (joined.includes("thane")) return "Thane";
  return null;
}

/**
 * Approximate geographic bounding box fallback for Mumbai & Thane districts
 * used only if reverse-geocoding network lookup fails.
 */
export function detectServiceableDistrictFromCoords(lat, lng) {
  if (typeof lat !== "number" || typeof lng !== "number") return null;

  // Mumbai City & Suburban bounds
  if (lat >= 18.89 && lat <= 19.30 && lng >= 72.77 && lng <= 72.99) {
    return "Mumbai";
  }

  // Thane district bounds
  if (lat >= 19.03 && lat <= 19.50 && lng >= 72.84 && lng <= 73.45) {
    return "Thane";
  }

  return null;
}

/**
 * Resolves whether coordinates fall inside Mumbai or Thane districts.
 * Returns { serviceable: boolean, district: string | null, detectedPlace: string | null }.
 */
export async function checkServiceabilityByCoords(lat, lng, fetchImpl = fetch) {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
      lat
    )}&longitude=${encodeURIComponent(lng)}&localityLanguage=en`;
    const res = await fetchImpl(url);

    if (res && res.ok) {
      const data = await res.json();
      const adminNames = Array.isArray(data?.localityInfo?.administrative)
        ? data.localityInfo.administrative.map((item) => item?.name)
        : [];
      const candidateNames = [
        data?.city,
        data?.locality,
        ...adminNames,
      ].filter(Boolean);

      const matchedDistrict = detectServiceableDistrictFromNames(candidateNames);
      const detectedPlace =
        matchedDistrict || data?.city || data?.locality || null;

      if (matchedDistrict) {
        return {
          serviceable: true,
          district: matchedDistrict,
          detectedPlace,
        };
      }

      if (candidateNames.length > 0) {
        return {
          serviceable: false,
          district: null,
          detectedPlace,
        };
      }
    }
  } catch {
    // Fall back to coordinate bounds when reverse geocoding is unreachable
  }

  const fallbackDistrict = detectServiceableDistrictFromCoords(lat, lng);
  return {
    serviceable: Boolean(fallbackDistrict),
    district: fallbackDistrict,
    detectedPlace: fallbackDistrict,
  };
}
