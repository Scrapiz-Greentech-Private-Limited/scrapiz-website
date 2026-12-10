import { useEffect, useRef, useState } from "react";
import { Crosshair, Loader2, MapPin, Search, X } from "lucide-react";
import { checkServiceabilityByCoords } from "../utils/locationService";
import { GOOGLE_MAPS_KEY, KRUTRIM_API_KEY, MAPBOX_ACCESS_TOKEN } from "../utils/scrapizApi";

const DEFAULT_POINT = { lat: 19.0586, lng: 72.8295 };
const KRUTRIM_BASE = "https://api.olamaps.io/places/v1";
const MAPBOX_SCRIPT_URL = "https://api.mapbox.com/mapbox-gl-js/v3.7.0/mapbox-gl.js";
const MAPBOX_STYLE_URL = "https://api.mapbox.com/mapbox-gl-js/v3.7.0/mapbox-gl.css";
let mapboxLoadPromise;

function loadMapboxGL() {
  if (window.mapboxgl) return Promise.resolve(window.mapboxgl);
  if (mapboxLoadPromise) return mapboxLoadPromise;

  mapboxLoadPromise = new Promise((resolve, reject) => {
    if (!document.querySelector("link[data-scrapiz-mapbox-style]")) {
      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = MAPBOX_STYLE_URL;
      style.dataset.scrapizMapboxStyle = "true";
      document.head.appendChild(style);
    }
    const script = document.createElement("script");
    script.src = MAPBOX_SCRIPT_URL;
    script.async = true;
    script.dataset.scrapizMapboxScript = "true";
    script.onload = () => window.mapboxgl ? resolve(window.mapboxgl) : reject(new Error("Mapbox did not initialize."));
    script.onerror = () => reject(new Error("Mapbox could not be loaded."));
    document.head.appendChild(script);
  });
  return mapboxLoadPromise;
}

function pickGoogleResult(results = []) {
  return results.find((result) => result.geometry?.location_type === "ROOFTOP")
    || results.find((result) => result.geometry?.location_type === "RANGE_INTERPOLATED")
    || results[0]
    || null;
}

async function googleForwardGeocode(query, signal) {
  if (!GOOGLE_MAPS_KEY) return [];
  try {
    const params = new URLSearchParams({ address: query, components: "country:IN", key: GOOGLE_MAPS_KEY });
    const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params}`, { signal });
    const data = await response.json();
    if (!response.ok || data.status !== "OK") return [];
    return data.results.map((result) => ({
      id: `google:${result.place_id}`,
      provider: "google",
      label: result.formatted_address,
      result,
    }));
  } catch (error) {
    if (error.name === "AbortError") throw error;
    return [];
  }
}

async function mapboxForwardGeocode(query, signal) {
  if (!MAPBOX_ACCESS_TOKEN) return [];
  try {
    const params = new URLSearchParams({
      access_token: MAPBOX_ACCESS_TOKEN,
      country: "in",
      proximity: "72.8777,19.0760",
      limit: "5",
      autocomplete: "true",
    });
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?${params}`,
      { signal }
    );
    if (!response.ok) return [];
    const data = await response.json();
    return (data.features || []).map((feature) => ({
      id: `mapbox:${feature.id}`,
      provider: "mapbox",
      label: feature.place_name,
      result: feature,
    }));
  } catch (error) {
    if (error.name === "AbortError") throw error;
    return [];
  }
}

async function krutrimAutocomplete(query, signal) {
  if (!KRUTRIM_API_KEY) return [];
  try {
    const params = new URLSearchParams({ input: query, api_key: KRUTRIM_API_KEY });
    const response = await fetch(`${KRUTRIM_BASE}/autocomplete?${params}`, { signal });
    if (!response.ok) return [];
    const data = await response.json();
    return (data.predictions || []).map((result) => ({
      id: `krutrim:${result.place_id}`,
      provider: "krutrim",
      placeId: result.place_id,
      label: result.description,
    }));
  } catch (error) {
    if (error.name === "AbortError") throw error;
    return [];
  }
}

async function reverseAddress(lat, lng, signal) {
  if (GOOGLE_MAPS_KEY) {
    try {
      const params = new URLSearchParams({
        latlng: `${lat},${lng}`,
        result_type: "street_address|premise|subpremise",
        location_type: "ROOFTOP|RANGE_INTERPOLATED",
        key: GOOGLE_MAPS_KEY,
      });
      const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${params}`, { signal });
      if (response.ok) {
        const data = await response.json();
        const rooftop = pickGoogleResult(data.results);
        if (data.status === "OK" && rooftop) return rooftop.formatted_address;
      }

      // Retry Google without rooftop filters before using fallback providers.
      const broadParams = new URLSearchParams({ latlng: `${lat},${lng}`, key: GOOGLE_MAPS_KEY });
      const broadResponse = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?${broadParams}`, { signal });
      if (broadResponse.ok) {
        const broadData = await broadResponse.json();
        if (broadData.status === "OK" && broadData.results?.[0]?.formatted_address) return broadData.results[0].formatted_address;
      }
    } catch (error) {
      if (error.name === "AbortError") throw error;
    }
  }

  if (MAPBOX_ACCESS_TOKEN) {
    try {
      const params = new URLSearchParams({
        access_token: MAPBOX_ACCESS_TOKEN,
        limit: "1",
      });
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(`${lng},${lat}`)}.json?${params}`,
        { signal }
      );
      if (response.ok) {
        const data = await response.json();
        if (data.features?.[0]?.place_name) return data.features[0].place_name;
      }
    } catch (error) {
      if (error.name === "AbortError") throw error;
    }
  }

  if (KRUTRIM_API_KEY) {
    try {
      const params = new URLSearchParams({ api_key: KRUTRIM_API_KEY, latlng: `${lat},${lng}` });
      const response = await fetch(`${KRUTRIM_BASE}/reverse-geocode?${params}`, { signal });
      const data = response.ok ? await response.json() : null;
      if (data?.status === "ok" && data.results?.[0]?.formatted_address) return data.results[0].formatted_address;
    } catch (error) {
      if (error.name === "AbortError") throw error;
    }
  }

  // Public geocoder is a final graceful fallback when provider keys are absent or fail.
  const params = new URLSearchParams({ format: "jsonv2", addressdetails: "1", zoom: "18", lat: String(lat), lon: String(lng) });
  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error("Address lookup is unavailable right now.");
  const data = await response.json();
  return data.display_name || "Selected map location";
}

async function resolveKrutrimSuggestion(suggestion, signal) {
  const params = new URLSearchParams({ place_id: suggestion.placeId, api_key: KRUTRIM_API_KEY });
  const response = await fetch(`${KRUTRIM_BASE}/details?${params}`, { signal });
  if (!response.ok) throw new Error("Could not load this address.");
  const data = await response.json();
  const result = data.result;
  const location = result?.geometry?.location;
  if (!location || !Number.isFinite(Number(location.lat)) || !Number.isFinite(Number(location.lng))) {
    throw new Error("This address did not return a precise map location.");
  }
  return { lat: Number(location.lat), lng: Number(location.lng), address: result.formatted_address || suggestion.label };
}

export default function PickupAddressMap({ value, onChange }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [adjustingPin, setAdjustingPin] = useState(false);
  const [message, setMessage] = useState("");
  const [openSuggestions, setOpenSuggestions] = useState(false);
  const [point, setPoint] = useState({ lat: value?.lat || DEFAULT_POINT.lat, lng: value?.lng || DEFAULT_POINT.lng });
  const [mapboxReady, setMapboxReady] = useState(false);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const updatePointRef = useRef(null);
  const searchTimer = useRef();
  const currentPoint = value?.lat && value?.lng ? value : point;

  useEffect(() => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      setOpenSuggestions(false);
      return undefined;
    }
    const controller = new AbortController();
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        let results = await googleForwardGeocode(query.trim(), controller.signal);
        if (!results.length) results = await mapboxForwardGeocode(query.trim(), controller.signal);
        if (!results.length) results = await krutrimAutocomplete(query.trim(), controller.signal);
        if (!results.length) {
          const params = new URLSearchParams({ format: "jsonv2", addressdetails: "1", limit: "5", countrycodes: "in", q: query.trim() });
          const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal: controller.signal, headers: { Accept: "application/json" } });
          if (response.ok) {
            results = (await response.json()).map((result) => ({ id: `osm:${result.place_id}`, provider: "osm", label: result.display_name, result }));
          }
        }
        setSuggestions(results);
        setOpenSuggestions(true);
        setMessage(results.length ? "" : "No address found. Try a building name or nearby street.");
      } catch (error) {
        if (error.name !== "AbortError") setMessage("Address search is unavailable. Try Locate Me or adjust the pin.");
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 450);
    return () => { clearTimeout(searchTimer.current); controller.abort(); };
  }, [query]);

  const updatePoint = async (lat, lng, addressText = "") => {
    setPoint({ lat, lng });
    setAdjustingPin(false);
    setMessage(addressText ? "" : "Finding the nearest rooftop address.");
    const controller = new AbortController();
    try {
      const [address, serviceability] = await Promise.all([
        addressText ? Promise.resolve(addressText) : reverseAddress(lat, lng, controller.signal),
        checkServiceabilityByCoords(lat, lng),
      ]);
      const pieces = address.split(",").map((piece) => piece.trim()).filter(Boolean);
      onChange({
        ...(value || {}),
        lat,
        lng,
        fullAddress: address,
        building: pieces.slice(0, 3).join(", "),
        locality: pieces.slice(3, 6).join(", ") || serviceability.district || "Mumbai",
        serviceable: serviceability.serviceable,
        district: serviceability.district,
      });
      setMessage(serviceability.serviceable ? `Pickup is available in ${serviceability.district}.` : "This location may be outside our current pickup area.");
    } catch {
      onChange({ ...(value || {}), lat, lng, fullAddress: addressText, serviceable: null, district: null });
      setMessage("We found the location, but could not resolve a rooftop address. Enter building details below.");
    }
  };
  updatePointRef.current = updatePoint;

  useEffect(() => {
    if (!MAPBOX_ACCESS_TOKEN || !mapContainerRef.current) return undefined;
    let cancelled = false;
    let map;
    loadMapboxGL().then((mapboxgl) => {
      if (cancelled || !mapContainerRef.current) return;
      mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;
      map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [currentPoint.lng, currentPoint.lat],
        zoom: 15.5,
        attributionControl: true,
      });
      const marker = new mapboxgl.Marker({ color: "#187147", draggable: true })
        .setLngLat([currentPoint.lng, currentPoint.lat])
        .addTo(map);
      marker.on("dragend", () => {
        const location = marker.getLngLat();
        updatePointRef.current?.(Number(location.lat.toFixed(6)), Number(location.lng.toFixed(6)));
      });
      map.on("click", (event) => {
        const { lng, lat } = event.lngLat;
        marker.setLngLat([lng, lat]);
        updatePointRef.current?.(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
      });
      mapRef.current = map;
      markerRef.current = marker;
      map.on("load", () => { if (!cancelled) setMapboxReady(true); });
      map.on("error", () => { if (!cancelled) setMapboxReady(false); });
    }).catch(() => {
      if (!cancelled) setMapboxReady(false);
    });
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  // Mapbox is initialized once; later point changes are synchronized below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    const center = [currentPoint.lng, currentPoint.lat];
    markerRef.current.setLngLat(center);
    mapRef.current.easeTo({ center, duration: 350 });
  }, [currentPoint.lat, currentPoint.lng]);

  const selectSuggestion = async (suggestion) => {
    setSearching(true);
    setOpenSuggestions(false);
    try {
      let resolved;
      if (suggestion.provider === "google") {
        const location = suggestion.result.geometry.location;
        resolved = { lat: Number(location.lat), lng: Number(location.lng), address: suggestion.result.formatted_address || suggestion.label };
      } else if (suggestion.provider === "mapbox") {
        const [lng, lat] = suggestion.result.center || [];
        resolved = { lat: Number(lat), lng: Number(lng), address: suggestion.result.place_name || suggestion.label };
      } else if (suggestion.provider === "krutrim") {
        resolved = await resolveKrutrimSuggestion(suggestion);
      } else {
        resolved = { lat: Number(suggestion.result.lat), lng: Number(suggestion.result.lon), address: suggestion.label };
      }
      setQuery(resolved.address);
      setSuggestions([]);
      await updatePoint(resolved.lat, resolved.lng, resolved.address);
    } catch (error) {
      setMessage(error.message || "Could not load that address. Try another result.");
    } finally {
      setSearching(false);
    }
  };

  const locateMe = () => {
    setMessage("");
    if (!navigator.geolocation) {
      setMessage("Location is not supported by this browser. Search for your address instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      await updatePoint(coords.latitude, coords.longitude);
      setLocating(false);
    }, (error) => {
      setLocating(false);
      setMessage(error.code === error.PERMISSION_DENIED ? "Allow location access in your browser to use Locate Me." : "We could not determine your location. Search for your address instead.");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  };

  const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(`${currentPoint.lat},${currentPoint.lng}`)}&z=18&output=embed`;
  const placePinFromMap = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const nextLat = Math.max(18.85, Math.min(19.5, currentPoint.lat + (0.5 - y) * 0.018));
    const nextLng = Math.max(72.68, Math.min(73.1, currentPoint.lng + (x - 0.5) * 0.026));
    updatePoint(Number(nextLat.toFixed(6)), Number(nextLng.toFixed(6)));
  };

  return (
    <section className="pickup-map-section" aria-label="Choose pickup location on the map">
      <div className="pickup-search-row">
        <div className="pickup-address-search">
          <Search size={17} aria-hidden="true" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => suggestions.length && setOpenSuggestions(true)} onKeyDown={(event) => { if (event.key === "Escape") setOpenSuggestions(false); }} placeholder="Search building, street, or locality in Mumbai." aria-label="Search pickup address" autoComplete="off" />
          {searching && <Loader2 size={16} className="pickup-spinner" aria-label="Searching" />}
          {!!query && <button type="button" className="pickup-search-clear" onClick={() => { setQuery(""); setSuggestions([]); }} aria-label="Clear address search"><X size={15} /></button>}
          {openSuggestions && suggestions.length > 0 && <ul className="pickup-address-suggestions" role="listbox">{suggestions.map((suggestion) => <li key={suggestion.id}><button type="button" role="option" onClick={() => selectSuggestion(suggestion)}><MapPin size={15} /><span>{suggestion.label}</span><small>{suggestion.provider === "google" ? "Google" : suggestion.provider === "mapbox" ? "Mapbox" : suggestion.provider === "krutrim" ? "Krutrim" : "Map"}</small></button></li>)}</ul>}
        </div>
        <button type="button" className="pickup-locate-button" onClick={locateMe} disabled={locating}>{locating ? <Loader2 size={16} className="pickup-spinner" /> : <Crosshair size={16} />}{locating ? "Locating…" : "Locate Me"}</button>
      </div>
      <div className="pickup-google-map">
        {MAPBOX_ACCESS_TOKEN && <div ref={mapContainerRef} className={`pickup-mapbox-canvas ${mapboxReady ? "is-ready" : ""}`} aria-label="Interactive Mapbox pickup map" style={{ pointerEvents: mapboxReady && !adjustingPin ? "auto" : "none" }} />}
        {!mapboxReady && <iframe key={`${currentPoint.lat},${currentPoint.lng}`} src={mapUrl} title="Google Map showing the pickup location" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" style={{ pointerEvents: adjustingPin ? "none" : "auto" }} />}
        {!mapboxReady && <div className="pickup-map-pin" aria-hidden="true"><MapPin size={28} fill="currentColor" /></div>}
        {adjustingPin && <button type="button" className="pickup-map-adjust-overlay" onClick={placePinFromMap}>Tap anywhere on the map to place your pickup pin</button>}
        <div className="pickup-map-caption"><span className="pickup-map-caption-icon"><MapPin size={16} fill="currentColor" /></span><span><strong>Selected pickup location</strong><small>{value?.fullAddress || "Search or locate an address, then confirm the pin"}</small></span></div>
        <a className="pickup-open-map" href={`https://www.google.com/maps/search/?api=1&query=${currentPoint.lat},${currentPoint.lng}`} target="_blank" rel="noreferrer">Open Google Maps</a>
        <button type="button" className="pickup-map-adjust-button" onClick={() => setAdjustingPin((active) => !active)}>{adjustingPin ? "Cancel pin adjustment" : "Adjust pin on map"}</button>
      </div>
      {message && <p className={`pickup-map-message ${value?.serviceable === false ? "is-warning" : ""}`} role="status">{message}</p>}
    </section>
  );
}
