import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bell, Check, ChevronRight, HelpCircle, CreditCard, Home, Loader2, MapPin, Pencil, Plus, Save, ShieldCheck, Truck, User2, Wallet, X, LogOut, Mail, Phone, Search, SlidersHorizontal, Leaf, Building2, Clock3, PackageCheck } from "lucide-react";
import { usePickupStore } from "../store/pickupStore";
import CheckoutAuthModal from "../components/CheckoutAuthModal";
import {
  createSavedAddress, deleteSavedAddress, getCustomerOrders, getCustomerUpiProfile, getCurrentProfile,
  getNotificationPreferences, getSavedAddresses, saveCustomerUpiProfile, setDefaultSavedAddress,
  updateCurrentProfile, updateNotificationPreferences,
} from "../utils/scrapizApi";
import "../styles/account-dashboard.css";

const TABS = [
  { id: "overview", label: "Profile & Overview", icon: User2 },
  { id: "pickups", label: "My Pickups", icon: Truck },
  { id: "addresses", label: "Saved Addresses", icon: MapPin },
  { id: "payouts", label: "Payout Methods", icon: CreditCard },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "support", label: "Help & Support", icon: HelpCircle },
];

const first = (...values) => values.find((value) => value !== undefined && value !== null && value !== "");
const unwrap = (response) => response?.data ?? response;
const rows = (response) => {
  const data = unwrap(response);
  return Array.isArray(data) ? data : data?.results || data?.orders || [];
};
const statusName = (order) => String(order?.status?.name || order?.status || "Pending").toLowerCase();
const isComplete = (order) => ["completed", "complete", "paid", "cancelled", "canceled"].some((status) => statusName(order).includes(status));
const formatMoney = (amount) => `₹${Math.round(Number(amount) || 0).toLocaleString("en-IN")}`;
const formatDate = (value) => value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Awaiting confirmation";
const addressLine = (address) => [address.room_number, address.street, address.area, address.city, address.pincode].filter(Boolean).join(", ");

function OrderCard({ order, completed = false }) {
  const products = order.orders || [];
  const names = products.map((item) => item.product?.name || item.product || "Scrap item").join(", ") || "Pickup materials";
  const quantity = products.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const amount = first(order.quote_total_amount, order.estimated_order_value, order.total_payout);
  return <article className="account-order-card">
    <div className="account-order-main"><span className="account-order-thumb"><PackageCheck size={22} /></span><div className="account-order-copy"><strong>Booking {order.order_number || order.id}</strong><span>{completed ? `Completed · ${formatDate(order.created_at)}` : `Scheduled · ${formatDate(order.created_at)}`}</span><small>{quantity ? `${quantity} items · ` : ""}{names}</small></div></div>
    <span className={`account-order-status ${completed ? "is-completed" : "is-active"}`}><i />{order.status?.name || order.status || (completed ? "Completed" : "On the way")}</span>
    <div className="account-order-bottom"><b>{amount ? formatMoney(amount) : "Final amount after weighing"}</b><span>{order.payment_status ? ` · ${order.payment_status}` : " · Digital weighing at pickup"}</span><Link to={`/my-account/pickups/${order.id}/tracking`}>{completed ? "View receipt" : "Track pickup"}<ArrowRight size={14} /></Link></div>
  </article>;
}

function AccountModal({ title, onClose, children }) {
  return <div className="account-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="account-modal" role="dialog" aria-modal="true"><header><h2>{title}</h2><button type="button" aria-label="Close" onClick={onClose}><X size={19} /></button></header>{children}</section></div>;
}

export default function AccountDashboard() {
  const { tab: tabParam = "overview" } = useParams();
  const tab = TABS.some((item) => item.id === tabParam) ? tabParam : "overview";
  const navigate = useNavigate();
  const token = usePickupStore((state) => state.authToken);
  const storedUser = usePickupStore((state) => state.user);
  const setAuthSession = usePickupStore((state) => state.setAuthSession);
  const updateAuthUser = usePickupStore((state) => state.updateAuthUser);
  const clearAuthSession = usePickupStore((state) => state.clearAuthSession);
  const [profile, setProfile] = useState(storedUser || {});
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [upi, setUpi] = useState({ default_upi_vpa: "", default_upi_name: "", has_saved_upi: false });
  const [preferences, setPreferences] = useState({ push_notifications: true, order_updates: true, promotions: false, announcements: true, general: true });
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [authOpen, setAuthOpen] = useState(!token);
  const [editProfile, setEditProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({ name: storedUser?.name || "", phone_number: storedUser?.phone_number || "" });
  const [addressModal, setAddressModal] = useState(false);
  const [payoutModal, setPayoutModal] = useState(false);
  const [payoutType, setPayoutType] = useState("upi");
  const [busy, setBusy] = useState(false);
  const [pickupFilter, setPickupFilter] = useState("all");

  const loadData = useCallback(async (currentToken = token) => {
    if (!currentToken) return;
    setLoading(true); setError("");
    const [profileResult, orderResult, addressResult, upiResult, preferenceResult] = await Promise.allSettled([
      getCurrentProfile(currentToken), getCustomerOrders(currentToken), getSavedAddresses(currentToken),
      getCustomerUpiProfile(currentToken), getNotificationPreferences(currentToken),
    ]);
    if (profileResult.status === "fulfilled") {
      const next = unwrap(profileResult.value) || {};
      setProfile(next); setProfileDraft({ name: next.name || "", phone_number: next.phone_number || "" }); updateAuthUser(next);
    } else {
      setError(profileResult.reason?.message || "Could not load your profile.");
    }
    if (orderResult.status === "fulfilled") setOrders(rows(orderResult.value));
    if (addressResult.status === "fulfilled") setAddresses(rows(addressResult.value));
    if (upiResult.status === "fulfilled") setUpi(unwrap(upiResult.value)?.data || unwrap(upiResult.value) || {});
    if (preferenceResult.status === "fulfilled") {
      const value = unwrap(preferenceResult.value);
      setPreferences(value?.preferences || value || {});
    }
    setLoading(false);
  }, [token, updateAuthUser]);

  useEffect(() => { if (token) { setAuthOpen(false); loadData(token); } else setAuthOpen(true); }, [token, loadData]);

  const completedOrders = useMemo(() => orders.filter(isComplete), [orders]);
  const activeOrders = useMemo(() => orders.filter((order) => !isComplete(order)), [orders]);
  const visibleOrders = pickupFilter === "active" ? activeOrders : pickupFilter === "completed" ? completedOrders : orders;
  const totalWeight = orders.reduce((sum, order) => sum + (Number(order.total_weight) || 0), 0);
  const earnings = orders.reduce((sum, order) => sum + (Number(order.quote_total_amount || order.estimated_order_value || order.total_payout) || 0), 0);
  const selectedTab = TABS.find((item) => item.id === tab) || TABS[0];

  const onAuthenticated = async ({ token: nextToken, user }) => { setAuthSession(nextToken, user); setAuthOpen(false); await loadData(nextToken); };
  const saveProfile = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try { const updated = await updateCurrentProfile(token, profileDraft); const next = unwrap(updated); setProfile(next); updateAuthUser(next); setEditProfile(false); setNotice("Your personal details were updated."); }
    catch (saveError) { setError(saveError.message); } finally { setBusy(false); }
  };
  const saveAddress = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    payload.pincode = payload.pincode ? Number(payload.pincode) : null;
    payload.is_default = addresses.length === 0;
    try { await createSavedAddress(token, payload); await loadData(); setAddressModal(false); setNotice("Pickup address saved."); }
    catch (saveError) { setError(saveError.message); } finally { setBusy(false); }
  };
  const chooseDefaultAddress = async (id) => { try { await setDefaultSavedAddress(token, id); await loadData(); } catch (e) { setError(e.message); } };
  const removeAddress = async (id) => { try { await deleteSavedAddress(token, id); await loadData(); setNotice("Address removed."); } catch (e) { setError(e.message); } };
  const savePayout = async (event) => {
    event.preventDefault();
    if (payoutType === "bank") { setError("Bank payout storage is not available in the current server API. UPI payout can be saved now; the bank API needs a server update."); return; }
    const form = new FormData(event.currentTarget); setBusy(true); setError("");
    try { const result = await saveCustomerUpiProfile(token, { upiVpa: form.get("upi"), upiName: form.get("full_name") }); const saved = unwrap(result); setUpi(saved?.data || saved); setPayoutModal(false); setNotice("UPI payout method saved."); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const savePreference = async (key, value) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    try { const result = await updateNotificationPreferences(token, next); setPreferences(unwrap(result)?.preferences || unwrap(result) || next); }
    catch (e) { setPreferences(preferences); setError(e.message); }
  };
  const signOut = () => { clearAuthSession(); setOrders([]); setAddresses([]); navigate("/marketplace"); };

  const tabLink = (id) => `/my-account/${id}`;
  const greeting = (profile.name || "there").trim().split(/\s+/)[0];
  const memberSince = profile.date_joined ? new Date(profile.date_joined).getFullYear() : "2025";

  return <div className="account-dashboard-page">
    <div className="account-mobile-top"><button type="button" aria-label="Back" onClick={() => tab === "overview" ? navigate("/marketplace") : navigate(tabLink("overview"))}><ArrowLeft size={19} /></button><strong>My Account</strong><button type="button" aria-label="Account settings"><SlidersHorizontal size={18} /></button></div>
    <div className="account-breadcrumb"><Link to="/marketplace">Home</Link><span>/</span><span>My Account</span><span>/</span><strong>{selectedTab.label}</strong></div>
    <div className="account-layout">
      <aside className="account-sidebar">
        <div className="account-user-card"><span className="account-avatar">{(profile.name || "S").split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><span><strong>{profile.name || "Scrapiz Member"}</strong><small>{addresses[0]?.area ? `${addresses[0].area}, ${addresses[0].city}` : "Mumbai member"}</small></span></div>
        <nav aria-label="My account">{TABS.map(({ id, label, icon: Icon }) => <Link key={id} to={tabLink(id)} className={`account-nav-link ${tab === id ? "is-active" : ""}`}><Icon size={17} />{label}<ChevronRight size={14} /></Link>)}</nav>
        <button className="account-signout" type="button" onClick={signOut}><LogOut size={16} /> Sign Out</button>
      </aside>

      <main className="account-main">
        {loading && <div className="account-loading"><Loader2 className="account-spin" size={20} /> Loading your account…</div>}
        {!loading && tab === "overview" && <>
          <div className="account-main-heading"><div><h1>Hello, {greeting}.</h1><p>Member since {memberSince}{addresses[0]?.area ? ` · ${addresses[0].area}, ${addresses[0].city}` : " · Mumbai"}</p></div><button type="button" className="account-outline-button" onClick={() => setEditProfile(true)}><Pencil size={14} /> Edit Profile</button></div>
          <div className="account-stats"><div><small>Total Earnings</small><strong>{formatMoney(earnings)}</strong><span>Paid via UPI / cash</span></div><div><small>Completed Pickups</small><strong>{completedOrders.length}</strong><span>Doorstep collections</span></div><div><small>Collected Weight</small><strong>{totalWeight.toFixed(totalWeight % 1 ? 1 : 0)} kg</strong><span>Across your pickups</span></div></div>
          <section className="account-panel account-personal-panel"><div className="account-panel-title"><div><h2>Personal Information</h2><small>ACCOUNT DETAILS</small></div><button type="button" onClick={() => setEditProfile(true)}>Edit details <ArrowRight size={13} /></button></div><div className="account-info-grid"><div><small>Full Name</small><strong>{profile.name || "Add your name"}</strong><small>Email Address</small><strong>{profile.email || "—"} {profile.is_email_verified && <em className="account-verified"><Check size={11} /> Verified</em>}</strong></div><div><small>Phone Number</small><strong>{profile.phone_number || "Add a phone number"} {profile.phone_number && <em className="account-verified"><Check size={11} /> Verified</em>}</strong><small>Default Payout Method</small><strong>{upi.default_upi_vpa ? `UPI: ${upi.default_upi_vpa}` : "No payout method added"} {upi.default_upi_vpa && <em className="account-verified"><Check size={11} /> Saved</em>}</strong></div></div></section>
          <section className="account-panel"><div className="account-panel-title"><h2>Recent Pickups</h2><Link to={tabLink("pickups")}>View all pickups <ArrowRight size={13} /></Link></div><div className="account-order-list">{orders.slice(0, 2).map((order) => <OrderCard key={order.id} order={order} completed={isComplete(order)} />)}{!orders.length && <p className="account-empty">Your pickup history will appear here after your first booking.</p>}</div></section>
          <section className="account-panel"><div className="account-panel-title"><h2>Saved Addresses</h2><Link to={tabLink("addresses")}>Manage addresses <ArrowRight size={13} /></Link></div><div className="account-address-grid">{addresses.slice(0, 2).map((address) => <div className="account-address-chip" key={address.id}><Home size={15} /><span><strong>{address.name || "Pickup address"}</strong><small>{addressLine(address)}</small></span>{address.is_default && <em>Primary</em>}</div>)}{!addresses.length && <p className="account-empty">Add an address for faster pickup scheduling.</p>}</div></section>
        </>}

        {!loading && tab === "pickups" && <>
          <div className="account-main-heading"><div><h1>My Pickups</h1><p>Track your current collection and review past pickups.</p></div><button className="account-outline-button" onClick={() => navigate("/marketplace")}><Plus size={15} /> Schedule pickup</button></div>
          <div className="account-filter-tabs"><button className={pickupFilter === "active" ? "is-active" : ""} onClick={() => setPickupFilter("active")}>Active ({activeOrders.length})</button><button className={pickupFilter === "completed" ? "is-active" : ""} onClick={() => setPickupFilter("completed")}>Completed ({completedOrders.length})</button><button className={pickupFilter === "all" ? "is-active" : ""} onClick={() => setPickupFilter("all")}>All</button></div>
          <div className="account-order-list account-order-list-large">{visibleOrders.map((order) => <OrderCard key={order.id} order={order} completed={isComplete(order)} />)}{!visibleOrders.length && <div className="account-empty-card"><Truck size={25} /><strong>No pickups in this list</strong><span>Your scheduled and completed pickups will show here.</span><Link to="/marketplace">Explore marketplace <ArrowRight size={14} /></Link></div>}</div>
          {addresses.length > 0 && <section className="account-panel account-pickup-address-list"><div className="account-panel-title"><h2>Saved Addresses</h2><Link to={tabLink("addresses")}>Manage addresses <ArrowRight size={13} /></Link></div>{addresses.slice(0, 3).map((address) => <div className="account-address-chip" key={address.id}><Home size={15} /><span><strong>{address.name || "Pickup address"}{address.is_default ? " (Primary)" : ""}</strong><small>{addressLine(address)}</small></span></div>)}</section>}
        </>}

        {!loading && tab === "addresses" && <>
          <div className="account-main-heading"><div><h1>Saved Addresses</h1><p>Manage the places where our pickup team can collect your items.</p></div><button className="account-primary-button" onClick={() => setAddressModal(true)}><Plus size={15} /> Add New Address</button></div>
          <div className="account-address-list">{addresses.map((address) => <article className="account-saved-address" key={address.id}><div className="account-saved-address-icon"><MapPin size={18} /></div><div><div className="account-saved-address-title"><strong>{address.name || "Pickup address"}</strong>{address.is_default && <em>Primary</em>}</div><p>{addressLine(address)}</p><small>{address.phone_number || profile.phone_number}</small></div><div className="account-address-actions">{!address.is_default && <button onClick={() => chooseDefaultAddress(address.id)}>Set as primary</button>}<button onClick={() => removeAddress(address.id)} aria-label="Delete address"><X size={16} /></button></div></article>)}{!addresses.length && <div className="account-empty-card"><MapPin size={25} /><strong>No saved addresses yet</strong><span>Add your home or preferred pickup location.</span><button onClick={() => setAddressModal(true)}>Add an address <ArrowRight size={14} /></button></div>}</div>
        </>}

        {!loading && tab === "payouts" && <>
          <div className="account-main-heading"><div><h1>Payout Methods</h1><p>Choose where you would like to receive doorstep payments.</p></div><button className="account-primary-button" onClick={() => { setPayoutType("upi"); setPayoutModal(true); }}><Plus size={15} /> Add payout method</button></div>
          <section className="account-panel account-payout-panel"><div className="account-panel-title"><h2>Your payout methods</h2></div>{upi.default_upi_vpa ? <article className="account-payout-card is-primary"><span className="account-upi-icon">₹</span><span><strong>UPI ID: {upi.default_upi_vpa}</strong><small>{upi.default_upi_name || profile.name || "Account holder"} · Instant transfer</small><em>Primary</em></span><ShieldCheck size={18} /></article> : <div className="account-empty-card"><Wallet size={25} /><strong>No payout method added</strong><span>Add a UPI ID to receive your pickup payment.</span><button onClick={() => { setPayoutType("upi"); setPayoutModal(true); }}>Add UPI or Bank Account <ArrowRight size={14} /></button></div>}<p className="account-api-note">UPI payout details are saved to your Scrapiz profile. Bank account storage requires a server API update.</p></section>
        </>}

        {!loading && tab === "notifications" && <>
          <div className="account-main-heading"><div><h1>Notifications</h1><p>Choose which updates you want to receive about your Scrapiz account.</p></div></div>
          <section className="account-panel account-notifications">{[["push_notifications","Push notifications","Pickup updates and useful alerts"],["order_updates","Pickup updates","Booking status, pickup and payment updates"],["promotions","Offers and promotions","Occasional offers and marketplace updates"],["announcements","Announcements","Important Scrapiz service announcements"],["general","General updates","Product and account updates"]].map(([key,title,copy]) => <label key={key} className="account-notification-row"><span><strong>{title}</strong><small>{copy}</small></span><input type="checkbox" checked={Boolean(preferences[key])} onChange={(event) => savePreference(key,event.target.checked)} /></label>)}</section>
        </>}

        {!loading && tab === "support" && <>
          <div className="account-main-heading"><div><h1>Help & Support</h1><p>We’re here to help with your pickups and Scrapiz account.</p></div></div>
          <section className="account-support-grid"><a href="mailto:support@scrapiz.in"><span><Mail size={18} /></span><strong>Email support</strong><small>support@scrapiz.in</small><ArrowRight size={15} /></a><a href="tel:+919820012345"><span><Phone size={18} /></span><strong>Call support</strong><small>Speak to the Scrapiz team</small><ArrowRight size={15} /></a><Link to="/contact"><span><HelpCircle size={18} /></span><strong>Frequently asked questions</strong><small>Find answers about pickups and payments</small><ArrowRight size={15} /></Link></section>
          <section className="account-panel"><div className="account-panel-title"><h2>Popular help topics</h2></div><details><summary>How does a pickup work?</summary><p>Book a doorstep pickup, choose your address and time, and our team weighs accepted material before confirming the final payout.</p></details><details><summary>When is my final payout calculated?</summary><p>The estimated value is confirmed after the material is inspected and digitally weighed at your doorstep.</p></details><details><summary>Can I change my pickup address?</summary><p>Update your saved addresses here, then choose the correct address while creating your next pickup order.</p></details></section>
        </>}
        {notice && <div className="account-toast" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14} /></button></div>}
        {error && <div className="account-error" role="alert">{error}<button onClick={() => setError("")} aria-label="Dismiss"><X size={14} /></button></div>}
      </main>
    </div>

    {editProfile && <AccountModal title="Personal Details" onClose={() => setEditProfile(false)}><form className="account-form" onSubmit={saveProfile}><label>Full Name<input value={profileDraft.name} onChange={(event) => setProfileDraft({ ...profileDraft, name: event.target.value })} required /></label><label>Mobile Number<input value={profileDraft.phone_number} onChange={(event) => setProfileDraft({ ...profileDraft, phone_number: event.target.value })} inputMode="tel" /></label><label>Email Address<input value={profile.email || ""} readOnly /><small>Email changes require email OTP verification.</small></label><button className="account-primary-button" disabled={busy}><Save size={15} /> Save Changes</button></form></AccountModal>}
    {addressModal && <AccountModal title="Add New Address" onClose={() => setAddressModal(false)}><form className="account-form account-address-form" onSubmit={saveAddress}><label>Address Name<input name="name" placeholder="Home" required /></label><label>Phone Number<input name="phone_number" defaultValue={profile.phone_number || ""} inputMode="tel" required /></label><label>Flat / Building<input name="room_number" required /></label><label>Street<input name="street" required /></label><label>Area / Locality<input name="area" required /></label><div className="account-form-row"><label>City<input name="city" defaultValue="Mumbai" required /></label><label>State<input name="state" defaultValue="Maharashtra" required /></label></div><div className="account-form-row"><label>PIN code<input name="pincode" inputMode="numeric" required /></label><label>Country<input name="country" defaultValue="India" required /></label></div><label>Landmark (optional)<input name="delivery_suggestion" /></label><button className="account-primary-button" disabled={busy}><Save size={15} /> Save Address</button></form></AccountModal>}
    {payoutModal && <AccountModal title="Add Payout Method" onClose={() => setPayoutModal(false)}><div className="account-modal-tabs"><button className={payoutType === "upi" ? "is-active" : ""} onClick={() => setPayoutType("upi")}>UPI ID</button><button className={payoutType === "bank" ? "is-active" : ""} onClick={() => setPayoutType("bank")}>Bank Account</button></div><form className="account-form" onSubmit={savePayout}>{payoutType === "upi" ? <><label>UPI ID<input name="upi" defaultValue={upi.default_upi_vpa || ""} placeholder="name@bank" required /></label><label>Full Name as on account<input name="full_name" defaultValue={upi.default_upi_name || profile.name || ""} required /></label></> : <><label>Full Name as on account<input name="full_name" required /></label><label>Account Number<input name="account_number" inputMode="numeric" required /></label><label>Branch Name<input name="branch_name" required /></label><label>IFSC Code<input name="ifsc_code" autoCapitalize="characters" required /></label><p className="account-bank-api-warning">The current customer API can store UPI details only. Bank saving will activate once the server has a bank payout endpoint.</p></>}<button className="account-primary-button" disabled={busy}><Save size={15} /> Save Payout Method</button></form></AccountModal>}
    <CheckoutAuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); if (!token) navigate("/marketplace"); }} onAuthenticated={onAuthenticated} />
  </div>;
}
