import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, ChevronDown, Clock3, ImagePlus, MapPin, Minus, PackageCheck, Plus, ShieldCheck, Trash2, Truck, X } from "lucide-react";
import PickupAddressMap from "../components/PickupAddressMap";
import CheckoutAuthModal from "../components/CheckoutAuthModal";
import BackToTopButton from "../components/BackToTopButton";
import { removePickupItem, savePickupBasket, updatePickupQuantity } from "../utils/pickupBasket";
import { DEFAULT_PICKUP_ADDRESS, getBasketEstimate, money } from "../utils/checkoutDraft";
import { usePickupStore } from "../store/pickupStore";
import { createInventoryOrder, createSavedAddress, getCurrentProfile, getInventoryProducts, getSavedAddresses } from "../utils/scrapizApi";
import "../styles/marketplace-checkout.css";

const STEPS = [
  { slug: "review", label: "Review materials" },
  { slug: "address", label: "Pickup address" },
  { slug: "datetime", label: "Date & Time" },
  { slug: "confirm", label: "Confirm booking" },
];

const DEFAULT_DRAFT = {
  address: DEFAULT_PICKUP_ADDRESS,
  date: "",
  time: "",
  instructions: "",
  photoNames: [],
  confirmation: null,
};

const slots = ["08:00 AM – 11:00 AM", "11:00 AM – 02:00 PM", "02:00 PM – 05:00 PM", "05:00 PM – 08:00 PM"];

function makeDates() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index + 1);
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return { iso, weekday: date.toLocaleDateString("en-IN", { weekday: "short" }), day: date.getDate(), month: date.toLocaleDateString("en-IN", { month: "short" }) };
  });
}

const availableDates = makeDates();
const formatDate = (iso) => iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "Choose a date";
const quantityLabel = (item) => `${item.quantity} ${item.unit === "kg" ? "kg" : item.unit === "vehicle" ? (item.quantity === 1 ? "vehicle" : "vehicles") : (item.quantity === 1 ? (item.unit || "piece") : `${item.unit || "piece"}s`)}`;
const itemEstimate = (item) => ({
  min: (Number(item.minPrice) || 0) * (Number(item.quantity) || 1),
  max: (Number(item.maxPrice) || 0) * (Number(item.quantity) || 1),
  hasQuote: !(Number(item.minPrice) > 0),
});
const mapSavedAddress = (entry, index, phone) => {
  const locality = [entry.area, entry.city, entry.state, entry.pincode].filter(Boolean).join(", ");
  return {
    id: entry.id ?? entry.pk ?? index,
    label: entry.name || `Address ${index + 1}`,
    building: [entry.room_number, entry.street].filter(Boolean).join(", "),
    landmark: entry.delivery_suggestion || "",
    locality,
    phone: String(entry.phone_number || phone || "").replace(/\D/g, "").slice(-10),
    floor: entry.floor || "Ground floor",
    fullAddress: [entry.room_number, entry.street, entry.area, entry.city, entry.state, entry.pincode].filter(Boolean).join(", "),
    lat: Number(entry.latitude ?? entry.lat) || DEFAULT_PICKUP_ADDRESS.lat,
    lng: Number(entry.longitude ?? entry.lng) || DEFAULT_PICKUP_ADDRESS.lng,
    serviceable: true,
    district: entry.city || "Mumbai",
    isDefault: Boolean(entry.is_default || entry.isDefault),
  };
};
const addressRows = (response) => {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  return payload?.results || payload?.addresses || payload?.data || [];
};
const normalizeCatalogName = (value) => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
const catalogProducts = (response) => {
  let value = response;
  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(value)) return value;
    if (!value || typeof value !== "object") return [];
    value = value.results || value.products || value.items || value.data;
  }
  return Array.isArray(value) ? value : [];
};
const productAliases = {
  newspaper: ["newspaper", "newspapers", "news paper", "news papers", "old newspaper", "old newspapers", "waste newspaper", "waste newspapers", "newspaper scrap", "paper scrap", "newspapers and magazines", "newspaper and magazines", "newspapers and books", "newspaper and books"],
  "newspaper books": ["newspaper", "newspapers", "news paper", "news papers", "newspapers and books", "newspaper and books", "newspapers and magazines"],
  "newspapers books": ["newspaper", "newspapers", "news paper", "news papers", "newspapers and books", "newspaper and books", "newspapers and magazines"],
  "newspapers and books": ["newspapers and books", "newspaper and books", "newspaper", "newspapers", "news paper", "news papers"],
  "washing machine front load": ["front load washing machine", "washing machine", "washing machine front load"],
  "washing machine": ["front load washing machine", "washing machine", "washing machine front load"],
};
const findCatalogProduct = (item, products) => {
  const itemName = normalizeCatalogName(item.name || item.title);
  const candidates = [...new Set([itemName, ...(productAliases[itemName] || [])].map(normalizeCatalogName).filter(Boolean))];
  const namedProducts = products.map((product) => ({
    product,
    name: normalizeCatalogName(product.name || product.title || product.product_name),
  })).filter((entry) => entry.name && entry.product?.id != null);

  // Prefer exact canonical matches so similar scrap types never cross-map.
  const exact = namedProducts.find(({ name }) => candidates.includes(name));
  if (exact) return exact.product;

  // Accept a longer catalog label such as "Old Newspaper Scrap" only when
  // the basket label is a specific alias, not a generic word like "paper".
  const specific = candidates.filter((name) => name.length >= 8 && !["newspaper", "newspapers"].includes(name));
  const expanded = namedProducts.find(({ name }) => specific.some((candidate) => name.includes(candidate) || candidate.includes(name)));
  return expanded?.product || null;
};

function CheckoutProgress({ activeIndex }) {
  return <div className="checkout-progress" aria-label={`Step ${activeIndex + 1} of 4: ${STEPS[activeIndex].label}`}>
    <div className="checkout-progress-desktop">
      <Link to="/marketplace" className="checkout-breadcrumb">Home</Link><span>/</span><Link to="/marketplace" className="checkout-breadcrumb">Pickup Basket</Link><span>/</span>
      {STEPS.map((step, index) => <div key={step.slug} className={`checkout-stepper-item ${index < activeIndex ? "is-done" : ""} ${index === activeIndex ? "is-active" : ""}`}>
        <span className="checkout-step-number">{index < activeIndex ? <Check size={13} /> : index + 1}</span><span>{step.label}</span>
        {index < STEPS.length - 1 && <ArrowRight size={15} className="checkout-step-arrow" />}
      </div>)}
    </div>
    <div className="checkout-progress-mobile">
      <div className="checkout-mobile-topline">{activeIndex === 3 ? <span /> : <Link to={activeIndex === 0 ? "/marketplace" : `/marketplace/checkout/${STEPS[activeIndex - 1].slug}`} aria-label="Go back" className="checkout-back"><ArrowLeft size={19} /></Link>}<strong>{activeIndex === 3 ? "" : "Schedule Pickup"}</strong>{activeIndex < 3 ? <span /> : <Link to="/marketplace" aria-label="Close confirmation" className="checkout-back"><X size={19} /></Link>}</div>
      {activeIndex < 3 && <div className="checkout-mobile-progress"><div className="checkout-progress-track"><span style={{ width: `${((activeIndex + 1) / STEPS.length) * 100}%` }} /></div><div><span>Step {activeIndex + 1} of 4</span><span>{STEPS[activeIndex].label}</span></div></div>}
    </div>
  </div>;
}

function EstimateSummary({ items, address, date, time, compact = false }) {
  const estimate = getBasketEstimate(items);
  return <aside className={`checkout-summary-card ${compact ? "is-compact" : ""}`}>
    <h2>{compact ? "Pickup Summary" : "Estimated Earnings"}</h2>
    {compact && <p className="checkout-summary-subtitle">{items.length} {items.length === 1 ? "item" : "items"} added</p>}
    {compact && <div className="checkout-summary-items">{items.slice(0, 4).map((item) => <div className="checkout-summary-item" key={item.itemId}>
      <span className="checkout-summary-thumb"><img src={item.image} alt="" /></span><span className="checkout-summary-item-copy"><strong>{item.name}</strong><small>{quantityLabel(item)} · {item.rate}</small></span>
    </div>)}</div>}
    {!compact && <p className="checkout-summary-subtitle">Paid directly to you via UPI or cash at doorstep</p>}
    <div className="checkout-summary-total">{estimate.hasQuote ? "Confirmed after inspection" : `${money(estimate.min)} – ${money(estimate.max)}`}</div>
    {!compact && <>
      <div className="checkout-summary-breakdown">{items.map((item) => {
        const amount = itemEstimate(item);
        return <div key={item.itemId}><span>{item.name} ({quantityLabel(item)})</span><strong>{amount.hasQuote ? "On inspection" : `${money(amount.min)} – ${money(amount.max)}`}</strong></div>;
      })}</div>
      <div className="checkout-summary-fee"><span>Pickup service</span><strong>Free</strong><span>Digital on-site weighing</span><strong>Free</strong></div>
      <div className="checkout-summary-grand"><span>Total estimated earnings</span><strong>{estimate.hasQuote ? "Confirmed after inspection" : `${money(estimate.min)} – ${money(estimate.max)}`}</strong></div>
    </>}
    <p className="checkout-summary-note">Final earnings depend on physical inspection, accepted condition, and actual digital weight at your doorstep.</p>
    {compact && <div className="checkout-summary-trust"><span><Check size={13} /> Free doorstep pickup</span><span><Check size={13} /> Certified digital weighing</span><span><Check size={13} /> Instant UPI or cash payout</span></div>}
    {(address?.fullAddress || address?.locality) && <div className="checkout-summary-address"><MapPin size={17} /><span><strong>{address.label || "Pickup address"}</strong><small>{address.building}, {address.locality}</small></span></div>}
    {(date || time) && <div className="checkout-summary-address"><CalendarDays size={17} /><span><strong>{formatDate(date)}</strong><small>{time || "Select your pickup slot"}</small></span></div>}
  </aside>;
}

function ReviewMaterials({ items, onContinue }) {
  const navigate = useNavigate();
  const grouped = useMemo(() => items.reduce((groups, item) => {
    const category = item.categoryTitle || "Pickup items";
    groups[category] ||= [];
    groups[category].push(item);
    return groups;
  }, {}), [items]);

  if (!items.length) return <div className="checkout-empty">
    <span className="checkout-empty-icon"><PackageCheck size={29} /></span><h1>Your pickup basket is empty</h1><p>Add materials to your pickup basket before scheduling a collection.</p><Link to="/marketplace" className="checkout-primary-link">Explore marketplace <ArrowRight size={16} /></Link>
  </div>;

  return <div className="checkout-columns">
    <section className="checkout-main-column">
      <div className="checkout-heading"><h1>Review your pickup basket</h1><p>Check and adjust items for doorstep pickup. Final weighing will be done digitally on-site.</p></div>
      {Object.entries(grouped).map(([category, categoryItems]) => <section className="checkout-product-group" key={category}>
        <h2 className="checkout-category-pill">{category}</h2>
        <div className="checkout-product-list">{categoryItems.map((item) => {
          const estimate = itemEstimate(item);
          return <article className="checkout-material-row" key={item.itemId}>
            <span className="checkout-material-image"><img src={item.image} alt="" /></span>
            <div className="checkout-material-info"><h3>{item.name}{item.optionLabel ? ` · ${item.optionLabel}` : ""}</h3><p>{item.description || item.categoryTitle || "Pickup item"} · Indicative {item.rate}</p><small className="checkout-mobile-item-estimate">Est. {estimate.hasQuote ? "On inspection" : `${money(estimate.min)} – ${money(estimate.max)}`}</small></div>
            <div className="checkout-material-controls"><div className="checkout-quantity-control"><button type="button" onClick={() => updatePickupQuantity(item.itemId, Math.max(1, item.quantity - 1))} aria-label={`Decrease ${item.name} quantity`}><Minus size={15} /></button><span>{quantityLabel(item)}</span><button type="button" onClick={() => updatePickupQuantity(item.itemId, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`}><Plus size={15} /></button></div>{item.unit === "kg" && <small>Estimated weight</small>}</div>
            <div className="checkout-material-value"><strong>Est. {estimate.hasQuote ? "On inspection" : `${money(estimate.min)} – ${money(estimate.max)}`}</strong><button type="button" onClick={() => removePickupItem(item.itemId)}><Trash2 size={13} /> Remove</button></div>
          </article>;
        })}</div>
      </section>)}
      <div className="checkout-review-links"><Link to="/marketplace" className="checkout-outline-link"><Plus size={15} /> Add More Materials</Link><Link to="/marketplace" className="checkout-text-link"><ArrowLeft size={15} /> Continue Exploring</Link></div>
      <div className="checkout-mobile-summary"><EstimateSummary items={items} /></div>
      <button className="checkout-mobile-continue" onClick={onContinue}>Continue to Pickup Address <ArrowRight size={16} /></button>
    </section>
    <div className="checkout-desktop-summary"><EstimateSummary items={items} /><button type="button" className="checkout-summary-continue" onClick={onContinue}>Continue to Pickup Address <ArrowRight size={16} /></button><p className="checkout-summary-footnote">Zero pickup fees · Verified collection executive · Certified weighing</p></div>
  </div>;
}

function PickupAddress({ items, draft, setDraft, onContinue, onBack, savedAddresses = [] }) {
  const address = draft.address || DEFAULT_PICKUP_ADDRESS;
  const [selectedSaved, setSelectedSaved] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressError, setAddressError] = useState("");
  const update = (field, value) => setDraft((current) => ({ ...current, address: { ...current.address, [field]: value } }));
  const continueToDate = (event) => {
    event?.preventDefault?.();
    if (!address.building.trim() || !address.phone.trim()) {
      document.querySelector(".checkout-address-form")?.reportValidity();
      return;
    }
    setAddressError("");
    onContinue(address);
  };

  return <div className="checkout-columns">
    <section className="checkout-main-column">
      <div className="checkout-heading"><h1>Where should we pick up?</h1><p>Choose a saved location or enter a new pickup address in Mumbai.</p></div>
      <h2 className="checkout-section-label">Saved Addresses</h2>
      <div className="checkout-saved-addresses">
        {savedAddresses.map((saved, index) => <button type="button" key={saved.id ?? index} className={`checkout-address-card ${selectedSaved === String(saved.id ?? index) ? "is-selected" : ""}`} onClick={() => { setSelectedSaved(String(saved.id ?? index)); setDraft((current) => ({ ...current, address: { ...current.address, ...saved } })); }}>
          <span className="checkout-radio-dot" /><span><strong>{saved.label || "Saved address"}</strong><small>{saved.locality}<br />{saved.building}</small><em><Check size={11} /> Saved address</em></span>{saved.isDefault && <small className="checkout-primary-tag">Primary</small>}
        </button>)}
        {!savedAddresses.length && <p className="checkout-no-saved-addresses">No saved pickup addresses yet. Add your first address below.</p>}
        <button type="button" className={`checkout-add-address ${selectedSaved === "new" ? "is-selected" : ""}`} onClick={() => { setSelectedSaved("new"); setDraft((current) => ({ ...current, address: { ...DEFAULT_PICKUP_ADDRESS, label: "", building: "", locality: "", landmark: "", phone: current.address.phone || "", floor: "Ground floor", serviceable: null, district: null } })); }}><Plus size={15} /> Add New Address</button>
      </div>
      <PickupAddressMap value={address} onChange={(next) => { setSelectedSaved("new"); setDraft((current) => ({ ...current, address: { ...current.address, ...next } })); }} />
      <form className="checkout-address-form" onSubmit={continueToDate}>
        {addressError && <p className="checkout-form-error" role="alert">{addressError}</p>}
        <label>Flat / Building Name / Suite<input required value={address.building || ""} onChange={(event) => update("building", event.target.value)} placeholder="Flat, building, street" /></label>
        <label>Floor & Lift Availability<select value={address.floor || ""} onChange={(event) => update("floor", event.target.value)}><option>Ground floor</option><option>1st Floor · Lift available</option><option>2nd Floor · Lift available</option><option>3rd Floor · Lift available</option><option>4th Floor · Lift available</option><option>Floor without lift</option></select><ChevronDown size={15} /></label>
        <label>Landmark (Optional)<input value={address.landmark || ""} onChange={(event) => update("landmark", event.target.value)} placeholder="Nearby landmark" /></label>
        <label>Contact Phone Number<input type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={address.phone || ""} onChange={(event) => update("phone", event.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" required /></label>
        <label className="checkout-save-address"><input type="checkbox" checked={Boolean(address.saveAsHome)} onChange={(event) => update("saveAsHome", event.target.checked)} /><span>Save this address as “{address.label || "Home"}”<small>Pickup executive will call before arrival</small></span></label>
        <div className="checkout-mobile-summary"><EstimateSummary items={items} address={address} compact /></div>
        <div className="checkout-address-actions"><button type="button" className="checkout-back-link" onClick={onBack}><ArrowLeft size={15} /> Back to Materials</button><button type="submit" disabled={savingAddress} className="checkout-mobile-continue">{savingAddress ? "Saving address…" : "Continue to Date & Time"} <ArrowRight size={16} /></button></div>
      </form>
    </section>
    <div className="checkout-desktop-summary"><EstimateSummary items={items} address={address} compact /><button type="button" onClick={onBack} className="checkout-desktop-back-link"><ArrowLeft size={14} /> Back to Materials</button><button type="button" disabled={savingAddress} onClick={continueToDate} className="checkout-summary-continue">Continue to Date & Time <ArrowRight size={16} /></button></div>
  </div>;
}

function DateTimeStep({ items, draft, setDraft, photos, onAddPhotos, onRemovePhoto, onConfirm, onBack, submitting = false }) {
  const [photoError, setPhotoError] = useState("");
  const selectedDate = draft.date || availableDates[0]?.iso || "";
  const selectedTime = draft.time || slots[1];
  const update = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const handlePhotoSelection = (event) => {
    const selectedFiles = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = "";
    if (!selectedFiles.length) return;

    const remainingSlots = Math.max(0, 5 - photos.length);
    const validFiles = selectedFiles.filter((file) => file.type.startsWith("image/") && file.size <= 50 * 1024 * 1024);
    const acceptedFiles = validFiles.slice(0, remainingSlots);
    if (acceptedFiles.length) {
      onAddPhotos(acceptedFiles);
      setPhotoError("");
    }
    if (validFiles.length < selectedFiles.length) {
      setPhotoError("Choose valid image files smaller than 50 MB each.");
    } else if (validFiles.length > remainingSlots) {
      setPhotoError("You can add up to 5 photos. The first available photos were added.");
    } else if (!remainingSlots) {
      setPhotoError("You have reached the 5 photo limit.");
    }
  };
  const submitPickup = () => {
    if (!photos.length) {
      setPhotoError("Add at least 1 photo of your items to continue.");
      document.querySelector(".checkout-photo-upload")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    update("date", selectedDate);
    update("time", selectedTime);
    onConfirm({ date: selectedDate, time: selectedTime });
  };
  return <div className="checkout-columns">
    <section className="checkout-main-column">
      <div className="checkout-heading"><h1>Choose a pickup date and time</h1><p>Select when you’d like our team to arrive for weighing and collection.</p></div>
      <div className="checkout-date-strip" role="group" aria-label="Select pickup date">{availableDates.map((date) => <button key={date.iso} type="button" onClick={() => update("date", date.iso)} className={selectedDate === date.iso ? "is-selected" : ""}><span>{date.weekday}</span><strong>{date.day} {date.month}</strong></button>)}</div>
      <h2 className="checkout-section-label">Select a convenient time slot</h2>
      <div className="checkout-time-grid" role="group" aria-label="Select a pickup time">{slots.map((slot) => <button key={slot} type="button" onClick={() => update("time", slot)} className={selectedTime === slot ? "is-selected" : ""}><Clock3 size={17} /><strong>{slot}</strong>{selectedTime === slot && <CheckCircle2 size={16} className="checkout-time-check" />}</button>)}</div>
      <label className="checkout-instructions">Collection Instructions & Accessibility<textarea value={draft.instructions || ""} onChange={(event) => update("instructions", event.target.value)} placeholder="e.g. Service lift available, building security requires registration, call upon arrival at gate…" /></label>
      <div className={`checkout-photo-upload ${photoError ? "has-error" : ""}`}>
        <div className="checkout-photo-heading">
          <div className="checkout-photo-title-row"><span>Add photos of scrap items</span><span className="checkout-photo-required"><b aria-hidden="true">*</b> Required</span></div>
          <small>At least 1 photo is required · Add up to 5 clear photos</small>
        </div>
        {photos.length > 0 && <div className="checkout-photo-preview-grid" aria-label={`${photos.length} of 5 photos selected`}>
          {photos.map((photo, index) => <div className="checkout-photo-preview" key={photo.id}>
            <img src={photo.previewUrl} alt={`Pickup item photo ${index + 1}`} />
            <span className="checkout-photo-index">{index + 1}</span>
            <button type="button" onClick={() => { onRemovePhoto(photo.id); setPhotoError(""); }} aria-label={`Remove photo ${index + 1}`}><X size={14} /></button>
          </div>)}
          <span className="checkout-photo-count">{photos.length} / 5</span>
        </div>}
        {photos.length < 5 && <label className="checkout-upload-drop">
          <ImagePlus size={20} /><span><strong>{photos.length ? "Add another photo" : "Upload item photos"}</strong><small>Image files · 50 MB max each</small></span>
          <input type="file" accept="image/*" multiple onChange={handlePhotoSelection} aria-label="Upload pickup item photos" />
        </label>}
        {photoError && <small className="checkout-photo-error" role="alert">{photoError}</small>}
      </div>
      <div className="checkout-mobile-summary"><EstimateSummary items={items} address={draft.address} date={draft.date} time={draft.time} compact /></div>
      <div className="checkout-address-actions"><button type="button" className="checkout-back-link" onClick={onBack}><ArrowLeft size={15} /> Back to Pickup Address</button><button type="button" className="checkout-mobile-continue" disabled={!selectedDate || !selectedTime || submitting} onClick={submitPickup}>{submitting ? "Creating pickup…" : "Confirm Pickup"} <ArrowRight size={16} /></button></div>
    </section>
      <div className="checkout-desktop-summary"><EstimateSummary items={items} address={draft.address} date={selectedDate} time={selectedTime} compact /><button type="button" className="checkout-summary-continue" disabled={!selectedDate || !selectedTime || submitting} onClick={submitPickup}>{submitting ? "Creating pickup…" : "Confirm Pickup"} <ArrowRight size={16} /></button><p className="checkout-summary-footnote">Free doorstep pickup · Instant digital payment · No cancellation fees</p></div>
  </div>;
}

function Confirmation({ items, draft, onReset }) {
  const [showDetails, setShowDetails] = useState(false);
  const bookingItems = draft.confirmation?.items || items;
  const estimate = getBasketEstimate(bookingItems);
  const booking = draft.confirmation || { reference: "SCR-2026-8492", createdAt: new Date().toISOString() };
  const trackingOrderId = booking.order_id || booking.id || booking.order?.id;
  return <div className="checkout-confirmation">
    <div className="checkout-confirm-icon"><CheckCircle2 size={32} /></div>
    <h1>Your pickup is scheduled.</h1>
    <p className="checkout-confirm-subtitle">Our verified Mumbai collection executive will arrive with a digital scale and pay you instantly.</p>
    <section className="checkout-confirm-card">
      <div className="checkout-confirm-card-heading"><strong>Booking Reference: {booking.reference}</strong><span>Confirmed</span></div>
      <dl><div><dt><CalendarDays size={15} /> Scheduled Date & Time</dt><dd>{formatDate(draft.date)} · {draft.time}</dd></div><div><dt><MapPin size={15} /> Pickup Address</dt><dd>{draft.address?.building}, {draft.address?.locality}</dd></div><div><dt><PackageCheck size={15} /> Items for Collection</dt><dd>{bookingItems.map((item) => `${item.name} (${quantityLabel(item)})`).join(", ")}</dd></div></dl>
      <div className="checkout-confirm-earnings"><span><strong>Estimated Earnings</strong><small>Final amount determined by verified weighing at your doorstep.</small></span><b>{estimate.hasQuote ? "Confirmed after inspection" : `${money(estimate.min)} – ${money(estimate.max)}`}</b></div>
    </section>
    <div className="checkout-confirm-assurance"><ShieldCheck size={16} /> Verified executive assigned · Digital weighing scale verified</div>
    <div className="checkout-confirm-actions">{trackingOrderId ? <Link className="checkout-summary-continue" to={`/my-account/pickups/${trackingOrderId}/tracking`}>Track Pickup <ArrowRight size={15} /></Link> : <Link className="checkout-summary-continue" to="/my-account/pickups">View My Pickups <ArrowRight size={15} /></Link>}<button type="button" className="checkout-outline-link" onClick={() => setShowDetails((visible) => !visible)}>{showDetails ? "Hide Booking Details" : "View Booking Details"}</button></div>
    {showDetails && <section className="checkout-more-details"><h2>What happens next?</h2><ol><li>We’ll call shortly before arrival to verify access.</li><li>Your items are checked and weighed digitally at the doorstep.</li><li>Approve the final amount and receive instant payment.</li></ol>{draft.instructions && <p><strong>Your collection instructions:</strong> {draft.instructions}</p>}</section>}
    <Link to="/marketplace" className="checkout-text-link"><ArrowLeft size={15} /> Return to Marketplace</Link>
    <div className="checkout-next-steps"><strong>What happens next?</strong><span>1. Executive SMS with arrival ETA</span><span>2. Doorstep digital weighing & verification</span><span>3. Instant payment via UPI, bank transfer, or cash</span></div>
    <button className="checkout-start-over" type="button" onClick={onReset}>Start another pickup</button>
    <Truck className="checkout-hidden-icon" aria-hidden="true" />
  </div>;
}

export default function MarketplaceCheckout() {
  const { step: stepParam = "review" } = useParams();
  const navigate = useNavigate();
  const activeIndex = Math.max(0, STEPS.findIndex((step) => step.slug === stepParam));
  const step = STEPS[activeIndex].slug;
  const items = usePickupStore((state) => state.items);
  const authToken = usePickupStore((state) => state.authToken);
  const authUser = usePickupStore((state) => state.user);
  const setAuthSession = usePickupStore((state) => state.setAuthSession);
  const updateAuthUser = usePickupStore((state) => state.updateAuthUser);
  const clearAuthSession = usePickupStore((state) => state.clearAuthSession);
  const storedDraft = usePickupStore((state) => state.checkoutDraft);
  const setStoredDraft = usePickupStore((state) => state.setCheckoutDraft);
  const [authOpen, setAuthOpen] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [checkoutError, setCheckoutError] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [pickupPhotos, setPickupPhotos] = useState([]);
  const pickupPhotoUrls = useRef(new Set());
  const draft = { ...DEFAULT_DRAFT, ...storedDraft, address: { ...DEFAULT_PICKUP_ADDRESS, ...(storedDraft.address || {}) } };
  const setDraft = useCallback((draftOrUpdater) => setStoredDraft((current) => {
    const normalized = { ...DEFAULT_DRAFT, ...current, address: { ...DEFAULT_PICKUP_ADDRESS, ...(current.address || {}) } };
    return typeof draftOrUpdater === "function" ? draftOrUpdater(normalized) : draftOrUpdater;
  }), [setStoredDraft]);
  const addPickupPhotos = useCallback((files) => {
    const newPhotos = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      pickupPhotoUrls.current.add(previewUrl);
      return { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, file, previewUrl };
    });
    setPickupPhotos((current) => [...current, ...newPhotos].slice(0, 5));
  }, []);
  const removePickupPhoto = useCallback((photoId) => {
    const photo = pickupPhotos.find((entry) => entry.id === photoId);
    if (photo) {
      URL.revokeObjectURL(photo.previewUrl);
      pickupPhotoUrls.current.delete(photo.previewUrl);
    }
    setPickupPhotos((current) => current.filter((entry) => entry.id !== photoId));
  }, [pickupPhotos]);
  const clearPickupPhotos = useCallback(() => {
    pickupPhotoUrls.current.forEach((url) => URL.revokeObjectURL(url));
    pickupPhotoUrls.current.clear();
    setPickupPhotos([]);
  }, []);
  useEffect(() => () => {
    pickupPhotoUrls.current.forEach((url) => URL.revokeObjectURL(url));
    pickupPhotoUrls.current.clear();
  }, []);
  const goTo = useCallback((nextStep) => navigate(`/marketplace/checkout/${nextStep}`), [navigate]);

  const continueToAddress = useCallback(async () => {
    if (!authToken) {
      setAuthOpen(true);
      return;
    }
    try {
      const profile = await getCurrentProfile(authToken);
      const user = profile?.user || profile?.data || profile;
      if (user && (user.id || user.phone_number || user.name)) updateAuthUser({ ...authUser, ...user });
    } catch {
      clearAuthSession();
      setAuthOpen(true);
      return;
    }
    try {
      const response = await getSavedAddresses(authToken);
      const rows = addressRows(response);
      const mapped = rows.map((entry, index) => mapSavedAddress(entry, index, authUser?.phone_number));
      setSavedAddresses(mapped);
      const preferred = mapped.find((entry) => entry.isDefault) || mapped[0];
      if (preferred) setDraft((current) => ({ ...current, address: { ...current.address, ...preferred } }));
    } catch {
      setSavedAddresses([]);
    }
    goTo("address");
  }, [authToken, authUser, updateAuthUser, clearAuthSession, goTo, setDraft]);

  const onAuthenticated = useCallback(async ({ token, user }) => {
    setAuthSession(token, user);
    try {
      const [profileResult, addressResult] = await Promise.allSettled([getCurrentProfile(token), getSavedAddresses(token)]);
      const profilePayload = profileResult.status === "fulfilled" ? profileResult.value : null;
      const profile = profilePayload?.user || profilePayload?.data || profilePayload;
      const currentUser = profile && (profile.id || profile.phone_number || profile.name) ? { ...user, ...profile } : user;
      updateAuthUser(currentUser);
      if (addressResult.status === "fulfilled") {
        const response = addressResult.value;
        const rows = addressRows(response);
        const mapped = rows.map((entry, index) => mapSavedAddress(entry, index, currentUser?.phone_number));
        setSavedAddresses(mapped);
        const preferred = mapped.find((entry) => entry.isDefault) || mapped[0];
        if (preferred) setDraft((current) => ({ ...current, address: { ...current.address, ...preferred } }));
      }
    } catch {
      // Authentication is complete; the customer can still enter an address manually.
    }
    goTo("address");
  }, [setAuthSession, updateAuthUser, setDraft, goTo]);

  const continueToDate = useCallback(async (address) => {
    setCheckoutError("");
    try {
      if (!address.id || !savedAddresses.some((saved) => String(saved.id) === String(address.id))) {
        const bits = String(address.locality || "").split(",").map((part) => part.trim()).filter(Boolean);
        const payload = {
          name: address.label || "Home",
          phone_number: `+91${String(address.phone || "").replace(/\D/g, "").slice(-10)}`,
          room_number: address.building || "",
          street: address.building || "",
          area: bits[0] || "",
          city: bits[1] || address.district || "Mumbai",
          state: bits[2] || "Maharashtra",
          country: "India",
          pincode: bits.find((part) => /\d{6}/.test(part))?.match(/\d{6}/)?.[0] || "",
          delivery_suggestion: address.landmark || "",
          is_default: Boolean(address.saveAsHome),
        };
        const saved = await createSavedAddress(authToken, payload);
        const savedEntry = saved?.data || saved?.address || saved;
        const nextAddress = { ...address, id: savedEntry?.id ?? savedEntry?.pk };
        if (!nextAddress.id) throw new Error("Address was not saved. Please try again.");
        setDraft((current) => ({ ...current, address: nextAddress }));
        setSavedAddresses((current) => [...current, nextAddress]);
      }
      goTo("datetime");
    } catch (error) {
      setCheckoutError(error.message || "We could not save this address. Please try again.");
    }
  }, [authToken, savedAddresses, setDraft, goTo]);

  useEffect(() => {
    if (step === "address" && !authToken) {
      setAuthOpen(true);
      navigate("/marketplace/checkout/review", { replace: true });
    }
  }, [step, authToken, navigate]);

  useEffect(() => {
    if (step === "confirm" && !draft.confirmation) navigate("/marketplace/checkout/review", { replace: true });
  }, [step, draft.confirmation, navigate]);

  const confirmPickup = async ({ date: selectedDate = draft.date, time: selectedTime = draft.time } = {}) => {
    if (submittingOrder) return;
    if (pickupPhotos.length < 1 || pickupPhotos.length > 5) {
      setCheckoutError("Add between 1 and 5 photos of your pickup items before confirming.");
      return;
    }
    setSubmittingOrder(true);
    setCheckoutError("");
    try {
      const productResponse = await getInventoryProducts(authToken);
      const products = catalogProducts(productResponse);
      const orderItems = items.map((item) => {
        const match = findCatalogProduct(item, products);
        if (!match?.id) {
          const itemLabel = item.name || item.title || "This item";
          throw new Error(`“${itemLabel}” is shown in the marketplace but has no matching product in the server pickup catalog. Add its inventory product to enable booking, or contact support.`);
        }
        return { product_id: match.id, quantity: Number(item.quantity) || 1 };
      });
      if (!draft.address?.id) throw new Error("Please save or select a pickup address before confirming.");
      const order = await createInventoryOrder(authToken, {
        items: orderItems,
        address_id: draft.address.id,
        pickup_latitude: draft.address.lat,
        pickup_longitude: draft.address.lng,
        pickup_time: `${selectedDate} ${selectedTime}`,
      }, pickupPhotos.map((photo) => photo.file));
      const orderData = order?.data || order?.order || order;
      const reference = orderData?.order_number || orderData?.order_no || orderData?.booking_reference || orderData?.reference || orderData?.id || "Order placed";
      setDraft((current) => ({ ...current, date: selectedDate, time: selectedTime, confirmation: { ...orderData, reference, createdAt: new Date().toISOString(), items } }));
      savePickupBasket([]);
      clearPickupPhotos();
      goTo("confirm");
    } catch (error) {
      setCheckoutError(error.message || "We could not create your pickup order. Please try again.");
    } finally {
      setSubmittingOrder(false);
    }
  };
  const resetCheckout = () => {
    setDraft(DEFAULT_DRAFT);
    savePickupBasket([]);
    clearPickupPhotos();
    goTo("review");
  };

  return <div className={`marketplace-checkout-page step-${step}`}>
    <div className="checkout-mobile-status"><span>9:41</span><span className="checkout-status-icons"><i /><i /><i /></span></div>
    <div className="checkout-page-inner">
      <CheckoutProgress activeIndex={activeIndex} />
      {checkoutError && <div className="checkout-form-error" role="alert">{checkoutError}</div>}
      {step === "review" && <ReviewMaterials items={items} onContinue={continueToAddress} />}
      {step === "address" && <PickupAddress items={items} draft={draft} setDraft={setDraft} savedAddresses={savedAddresses} onContinue={continueToDate} onBack={() => goTo("review")} />}
      {step === "datetime" && <DateTimeStep items={items} draft={draft} setDraft={setDraft} photos={pickupPhotos} onAddPhotos={addPickupPhotos} onRemovePhoto={removePickupPhoto} onConfirm={confirmPickup} submitting={submittingOrder} onBack={() => goTo("address")} />}
      {step === "confirm" && <Confirmation items={items} draft={draft} onReset={resetCheckout} />}
    </div>
    <CheckoutAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onAuthenticated={onAuthenticated} />
    <BackToTopButton />
  </div>;
}
