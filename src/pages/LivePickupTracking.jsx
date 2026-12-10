import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import BackToTopButton from "../components/BackToTopButton";
import { ArrowLeft, CalendarDays, Check, CheckCircle2, Clock3, Headphones, Loader2, MapPin, MessageCircle, Phone, Truck, Wallet } from "lucide-react";
import usePickupTrackingData, { pickupItems, pickupStage, pickupStatus } from "../hooks/usePickupTrackingData";
import teamPortrait from "../assets/team_portrait.png";
import "../styles/live-pickup-tracking.css";

const prettyDate = (value) => value ? new Date(value).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Pickup time will be confirmed";
const rupee = "\u20B9";

function RouteMap({ order, live, status }) {
  const [zoom, setZoom] = useState(1);
  const destination = live?.address || live?.pickup_address || order?.address || order?.pickup_address || {};
  const area = destination.area || destination.city || "Bandra West";
  const active = pickupStage(status) >= 2 && pickupStage(status) < 4;
  const driverPoint = live?.booking?.vendor || live?.assigned_agent?.location || live?.driver_location || live?.executive_location || live?.location || {};
  const driverLat = Number(driverPoint.latitude ?? driverPoint.lat);
  const driverLng = Number(driverPoint.longitude ?? driverPoint.lng ?? driverPoint.lon);
  const pickupLat = Number(live?.pickup_lat ?? destination.latitude ?? destination.lat);
  const pickupLng = Number(live?.pickup_lng ?? destination.longitude ?? destination.lng ?? destination.lon);
  const hasLiveRoute = active && [driverLat, driverLng, pickupLat, pickupLng].every(Number.isFinite) && driverLat !== 0 && driverLng !== 0;
  const directionsUrl = hasLiveRoute ? `https://maps.google.com/maps?saddr=${driverLat},${driverLng}&daddr=${pickupLat},${pickupLng}&output=embed` : "";
  return <div className="tracking-map" role="img" aria-label={`Live pickup route map around ${area}`}>
    {hasLiveRoute && <iframe className="tracking-real-map" src={directionsUrl} title={`Live directions to your ${area} pickup`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
    {!hasLiveRoute && <svg className="tracking-map-art" style={{ transform: `scale(${zoom})` }} viewBox="0 0 900 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="900" height="390" fill="#edf2e9" />
      <path d="M0 0h198q-34 54-14 98t-22 75q-25 45 8 84t-10 77q-22 32 5 56H0z" fill="#b7dfe2" />
      <path d="M195-10l76 30 20 42 48 13 21 42 48 16 36 43 56-4 40 40 58 4 26 45 60 14 38 48 52 17 55 45" fill="none" stroke="#fff" strokeWidth="18" />
      <path d="M195-10l76 30 20 42 48 13 21 42 48 16 36 43 56-4 40 40 58 4 26 45 60 14 38 48 52 17 55 45" fill="none" stroke="#d7dfd5" strokeWidth="2" />
      <path d="M250-5l-18 65 25 46-24 46 30 42-10 55 33 43-18 61 30 82M390-25l-15 77 20 50-34 40 26 62-22 52 22 45-6 95M590-10l-32 76 35 45-25 65 28 39-30 55 19 61-12 66M760-20l-28 68 17 57-29 47 38 51-20 58 33 51-8 80" fill="none" stroke="#fff" strokeWidth="9" />
      <path d="M250-5l-18 65 25 46-24 46 30 42-10 55 33 43-18 61 30 82M390-25l-15 77 20 50-34 40 26 62-22 52 22 45-6 95M590-10l-32 76 35 45-25 65 28 39-30 55 19 61-12 66M760-20l-28 68 17 57-29 47 38 51-20 58 33 51-8 80" fill="none" stroke="#d9dfd6" strokeWidth="1.5" />
      <path d="M298 383c45-68 36-121 105-157 80-43 151-25 201-86 37-44 63-76 105-101" fill="none" stroke="#fff" strokeWidth="16" />
      <path d="M298 383c45-68 36-121 105-157 80-43 151-25 201-86 37-44 63-76 105-101" fill="none" stroke="#c8d5cb" strokeWidth="2" />
      <path d="M330 343c49-57 54-93 115-123 69-33 113-22 169-74 37-35 62-68 94-94" fill="none" stroke="#fff" strokeWidth="7" />
      <path d="M330 343c49-57 54-93 115-123 69-33 113-22 169-74 37-35 62-68 94-94" fill="none" stroke="#d7dfd5" strokeWidth="1.5" />
      <path d="M355 340C390 277 399 236 465 213s121-7 161-52 48-72 86-104" fill="none" stroke="#297950" strokeWidth="4" strokeLinecap="round" strokeDasharray={active ? "0" : "7 8"} />
      <path d="M355 340C390 277 399 236 465 213s121-7 161-52 48-72 86-104" fill="none" stroke="#297950" strokeWidth="11" strokeLinecap="round" opacity=".1" />
      <g className="tracking-map-neighborhood"><text x="290" y="173">Bandra West</text><text x="80" y="330">Sea-facing Road</text><text x="590" y="340">Carter Road</text><text x="412" y="90">Pali Hill</text></g>
      <g transform="translate(713 44)"><circle cx="0" cy="0" r="23" fill="#165c3b"/><path d="M-10 1 0-10 10 1v12H3V5h-6v8h-7z" fill="white"/><circle cx="0" cy="30" r="7" fill="#165c3b" stroke="white" strokeWidth="4"/><rect x="30" y="-12" width="145" height="50" rx="8" fill="#fff"/><text x="45" y="8" className="tracking-home-label">Pickup address</text><text x="45" y="25" className="tracking-home-detail">{area}</text></g>
      {active && <g transform="translate(467 214)"><circle r="30" fill="#17623f" opacity=".12"/><circle r="19" fill="#fff"/><path d="M-12-6h15a4 4 0 0 1 4 4v3h5l5 5v8h-3a5 5 0 0 1-10 0h-7a5 5 0 0 1-10 0h-2V-2a4 4 0 0 1 4-4zm19 10v5h6V8l-4-4z" fill="#16613e"/><circle cx="-10" cy="14" r="3" fill="#fff"/><circle cx="9" cy="14" r="3" fill="#fff"/><rect x="-95" y="-52" width="136" height="25" rx="6" fill="#17623f"/><text x="-84" y="-35" className="tracking-driver-label">Executive on route</text></g>}
    </svg>}
    {hasLiveRoute && <a className="tracking-open-directions" href={`https://www.google.com/maps/dir/?api=1&origin=${driverLat},${driverLng}&destination=${pickupLat},${pickupLng}`} target="_blank" rel="noreferrer">Open live route</a>}
    {!hasLiveRoute && <div className="tracking-map-controls"><button type="button" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(1.35, value + 0.1))}>+</button><button type="button" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(1, value - 0.1))}>−</button></div>}
    <span className="tracking-live-pill"><i /> {hasLiveRoute ? "Live route" : active ? "Route overview" : "Pickup location"}</span>
  </div>;
}

export default function LivePickupTracking() {
  const { orderId } = useParams();
  const { order, live, loading, error } = usePickupTrackingData(orderId);
  const status = pickupStatus(order, live);
  const stage = pickupStage(status);
  const stages = ["Scheduled", "Executive Assigned", "On the Way", "Doorstep Weighing", "Instant Payout"];
  const exec = live?.booking?.vendor || live?.assigned_agent || live?.executive || live?.collection_executive || live?.assigned_executive || live?.driver || order?.executive || order?.driver || {};
  const pickupAddress = live?.address || live?.pickup_address || order?.address || order?.pickup_address || {};
  const items = pickupItems(order, live);
  const totalQuantity = items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const internalOrderId = live?.order_id || order?.id || orderId;
  const reference = live?.order_number || order?.order_number || order?.order_no || order?.booking_reference || `SCR-${internalOrderId}`;
  const etaValue = live?.eta_text || live?.eta || order?.eta || (live?.eta_minutes ? `Arriving in ${live.eta_minutes} mins` : stage >= 2 ? "Executive is on the way" : "Awaiting executive assignment");
  const eta = typeof etaValue === "number" || /^\d+$/.test(String(etaValue)) ? `Arriving in ${etaValue} mins` : etaValue;
  const etaTime = live?.estimated_arrival_time || live?.arrival_time || order?.arrival_time || "";
  const quote = live?.booking?.quote || {};
  const amount = Number(quote.total_amount || order?.quote_total_amount || order?.estimated_order_value || order?.total_payout || live?.estimated_order_value || 0);
  const itemRange = items.reduce((range, item) => {
    const product = item.product && typeof item.product === "object" ? item.product : item;
    const quantity = Number(item.quantity) || 1;
    return { min: range.min + (Number(product.min_rate || product.min_price) || 0) * quantity, max: range.max + (Number(product.max_rate || product.max_price) || 0) * quantity };
  }, { min: 0, max: 0 });
  const minEarnings = Number(order?.estimated_min ?? order?.minimum_amount ?? itemRange.min);
  const maxEarnings = Number(order?.estimated_max ?? order?.maximum_amount ?? itemRange.max);
  const earnings = minEarnings > 0 && maxEarnings > 0 ? `${rupee}${minEarnings.toLocaleString("en-IN")} – ${rupee}${maxEarnings.toLocaleString("en-IN")}` : amount ? `${rupee}${amount.toLocaleString("en-IN")}` : "Final amount after weighing";
  const itemNames = items.map((item) => item.product?.name || item.product_name || item.name || item.product || "Scrap item");
  const fullAddress = [pickupAddress.room_number, pickupAddress.street, pickupAddress.area, pickupAddress.city, pickupAddress.pincode].filter(Boolean).join(", ") || "Pickup address shared with your executive";
  const phone = exec.phone_number || exec.phone || live?.executive_phone || live?.driver_phone || "";
  const executiveName = exec.name || exec.full_name || live?.executive_name || live?.driver_name || "Executive assignment in progress";
  const vehicleNumber = exec.vehicle_number || exec.vehicle_registration || live?.vehicle_number || order?.vehicle_number || "Details shared before arrival";
  const addressArea = pickupAddress.area || pickupAddress.city || "Bandra West";

  if (!loading && stage >= 4) return <Navigate to={`/my-account/pickups/${internalOrderId}/receipt`} replace />;

  return <main className="live-tracking-page">
    <nav className="tracking-crumb"><Link to="/">Home</Link><span>/</span><Link to="/my-account/pickups">My Pickups</Link><span>/</span><strong>Live Tracking · {reference}</strong></nav>
    <div className="tracking-layout">
      <section className="tracking-primary">
        <div className="tracking-heading"><span>BOOKING ID: {reference}</span><h1>{stage >= 2 ? "Your executive is on the way." : stage === 1 ? "Your executive has been assigned." : "Your pickup is scheduled."}</h1><div className="tracking-eta"><Clock3 size={16} /><strong>{eta}</strong>{etaTime && <><i>•</i><strong>{etaTime}</strong></>}</div></div>
        {loading ? <div className="tracking-map-loading"><Loader2 className="tracking-spin" size={22} /> Loading pickup route…</div> : <RouteMap order={order} live={live} status={status} />}
        <div className="tracking-timeline" aria-label="Pickup progress">
          {stages.map((label, index) => <div className={`tracking-stage ${index < stage ? "is-complete" : index === stage ? "is-current" : "is-upcoming"}`} key={label}><div className="tracking-stage-top"><span>{index < stage ? <Check size={13} /> : index === 4 ? <Wallet size={14} /> : index === 3 ? <MapPin size={14} /> : index === 2 ? <Truck size={14} /> : index === 1 ? <CheckCircle2 size={14} /> : <CalendarDays size={14} />}</span>{index < stages.length - 1 && <i />}</div><strong>{label}</strong><small>{index < stage ? "Completed" : index === stage ? (index === 2 ? `En route to ${addressArea}` : "In progress") : "Upcoming"}</small></div>)}
        </div>
        {error && <p className="tracking-error" role="status">{error}</p>}
      </section>
      <aside className="tracking-summary">
        <h2>Your Collection Executive</h2>
        <div className="tracking-executive"><span className="tracking-exec-avatar"><img src={exec.photo || exec.profile_image || teamPortrait} alt="Scrapiz collection executive" /></span><div><strong>{executiveName}</strong><small>{exec.employee_id || exec.id || live?.executive_id ? `Verified Executive · ID #${exec.employee_id || exec.id || live.executive_id}` : "Verified Scrapiz collection team"}</small></div></div>
        <div className="tracking-vehicle"><Truck size={13} /> Vehicle: {vehicleNumber}{(exec.vehicle_type || live?.vehicle_type) ? ` · ${exec.vehicle_type || live.vehicle_type}` : ""}</div>
        <div className="tracking-contact-actions"><a className={!phone ? "is-disabled" : ""} href={phone ? `tel:${phone}` : undefined}><Phone size={14} /> Call Executive</a><a href={`https://wa.me/${String(phone || "919820012345").replace(/\D/g, "")}?text=Hi%2C%20I%20need%20help%20with%20my%20pickup%20${encodeURIComponent(reference)}`} target="_blank" rel="noreferrer"><MessageCircle size={14} /> Message</a></div>
        <div className="tracking-divider" />
        <h3>Pickup Details</h3>
        <p className="tracking-address">{fullAddress}</p>
        <p className="tracking-schedule">{prettyDate(order?.pickup_date || order?.scheduled_at || order?.created_at)}{(live?.pickup_slot || order?.pickup_slot || order?.pickup_time) && ` · ${live?.pickup_slot || order?.pickup_slot || order?.pickup_time}`}</p>
        <div className="tracking-items"><strong>{totalQuantity || items.length || 1} {totalQuantity === 1 ? "item" : "items"}</strong>{itemNames.length ? <ul>{itemNames.map((name, i) => <li key={`${name}-${i}`}>{name}{items[i]?.quantity ? ` (${items[i].quantity}${items[i].unit ? ` ${items[i].unit}` : ""})` : ""}</li>)}</ul> : <small>Your materials will be listed here.</small>}</div>
        <div className="tracking-earnings"><div><strong>Estimated Earnings</strong><span>Final valuation after digital doorstep weighing and inspection.</span></div><b>{earnings}</b></div>
        <div className="tracking-bottom-actions"><Link to="/my-account/pickups"><CalendarDays size={14} /> Reschedule Pickup</Link><Link to="/my-account/support"><Headphones size={14} /> Need Help?</Link></div>
      </aside>
    </div>
    <Link className="tracking-back-link" to="/my-account/pickups"><ArrowLeft size={14} /> Back to My Pickups</Link>
    <BackToTopButton />
  </main>;
}
