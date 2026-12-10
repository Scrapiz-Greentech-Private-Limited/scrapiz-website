import { useEffect, useRef } from "react";
import { Check, CheckCircle2, PackageCheck, X } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import usePickupTrackingData, { pickupStage, pickupStatus } from "../hooks/usePickupTrackingData";
import BackToTopButton from "../components/BackToTopButton";
import { confetti } from "../utils/confetti";
import "../styles/pickup-completion.css";

const money = (value) => `\u20B9${(Number(value) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const dateLabel = (value) => value ? new Date(value).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "Pickup date confirmed by Scrapiz";

export default function PickupCompletionReceipt() {
  const { orderId } = useParams();
  const { order, live, loading, error } = usePickupTrackingData(orderId, { poll: false });
  const status = pickupStatus(order, live);
  const stage = pickupStage(status);
  const successRef = useRef(null);
  const celebratedRef = useRef(false);
  const internalId = live?.order_id || order?.id || orderId;

  const quote = live?.booking?.quote || order?.quote || {};
  const items = (quote.items || live?.booking?.items || live?.items || order?.orders || order?.items || []).filter((item) => item.is_selected !== false);
  const amount = Number(quote.total_amount || order?.quote_total_amount || order?.total_payout || 0);
  const paymentStatus = String(quote.payment_status || order?.payment_status || "").toLowerCase();
  const isPaid = stage >= 4 || /paid|complete|success|transferred/.test(paymentStatus) || Boolean(quote.paid_at || order?.paid_at);
  const reference = live?.order_number || order?.order_number || order?.order_no || `SCR-${internalId}`;
  const transactionId = quote.payment_upi_reference || quote.upi_reference || order?.payment_upi_reference || order?.transaction_id;
  const paymentLabel = quote.payment_method || quote.preferred_payment_method || order?.payment_method || "UPI or cash at doorstep";
  const executive = live?.booking?.vendor?.name || live?.assigned_agent?.name || live?.executive?.name || "Scrapiz collection executive";
  const schedule = quote.paid_at || order?.completed_at || live?.booking?.completed_at || order?.created_at;

  useEffect(() => {
    if (loading || stage < 4 || celebratedRef.current) return;
    celebratedRef.current = true;
    const timer = window.setTimeout(() => confetti({ origin: successRef.current }), 120);
    return () => window.clearTimeout(timer);
  }, [loading, stage]);

  if (!loading && stage < 4) return <Navigate to={`/my-account/pickups/${internalId}/tracking`} replace />;

  return <main className="pickup-completion-page pickup-receipt-page" ref={successRef}>
    <div className="pickup-completion-mobile-top"><Link to={`/my-account/pickups/${internalId}/tracking`} aria-label="Back to tracking"><X size={19} /></Link><strong>Pickup Complete</strong></div>
    {error && <p className="pickup-completion-error" role="status">{error}</p>}
    {loading ? <div className="pickup-completion-loading">Loading your final pickup details…</div> : <>
      <section className="pickup-receipt-card">
        <div className="pickup-receipt-success"><CheckCircle2 size={18} /><span>{isPaid ? `Paid ${paymentStatus.includes("upi") || String(paymentLabel).toLowerCase().includes("upi") ? "instantly via UPI" : "successfully"}` : "Pickup completed"}</span></div>
        <h1>Pickup complete.</h1>
        <p className="pickup-receipt-thanks">Thank you for recycling with Scrapiz. Your scrap was verified at your doorstep.</p>
        <strong className="pickup-receipt-total">{amount > 0 ? money(amount) : "Payment received"}</strong>
        <p className="pickup-receipt-method">{isPaid ? `Received via ${paymentLabel}` : "Your pickup is complete."}</p>
        <div className="pickup-receipt-reference">Booking Reference: <b>{reference}</b><span>•</span>{dateLabel(schedule)}</div>
        <div className="pickup-receipt-divider" />
        <h2>Verified scrap materials</h2>
        <div className="pickup-receipt-items">{items.length ? items.map((item, index) => {
          const name = item.product_name || item.product?.name || item.name || "Scrap item";
          const weight = Number(item.actual_weight_kg ?? item.actual_weight ?? item.quantity ?? 0);
          const subtotal = Number(item.subtotal ?? item.amount ?? 0);
          const unit = item.actual_weight_kg != null ? "kg weighed" : item.unit || "units";
          return <div className="pickup-receipt-item" key={`${name}-${index}`}><span><strong>{name}</strong><small>{weight ? `${weight.toLocaleString("en-IN")} ${unit}` : "Verified at pickup"}{Number(item.quoted_rate_per_kg) > 0 ? ` · ${money(item.quoted_rate_per_kg)}/kg` : ""}</small></span>{subtotal > 0 && <b>{money(subtotal)}</b>}</div>;
        }) : <p className="pickup-receipt-empty-items">The final itemized weight will appear once it is synced from the collection executive.</p>}</div>
        <div className="pickup-receipt-total-row"><strong>Total received</strong><b>{amount > 0 ? money(amount) : "Received"}</b></div>
        {transactionId && <p className="pickup-receipt-transaction">Transaction ID: <b>{transactionId}</b> <span>•</span> {isPaid ? "Transfer completed" : "Payment reference"}</p>}
        {!transactionId && <p className="pickup-receipt-transaction">Payment method: <b>{paymentLabel}</b></p>}
      </section>
      <section className="pickup-receipt-actions">
        <span><Check size={15} /> Collected by {executive}</span>
        <Link to={`/my-account/pickups/${internalId}/feedback`}>Share Experience <span aria-hidden="true">→</span></Link>
        <Link to="/marketplace">Return to Marketplace</Link>
      </section>
      <div className="pickup-receipt-mobile-share"><Link to={`/my-account/pickups/${internalId}/feedback`}>Share Experience</Link></div>
      <div className="pickup-receipt-mobile-next"><PackageCheck size={14} /> Your payout and pickup details are synced from Scrapiz.</div>
    </>}
    <BackToTopButton />
  </main>;
}

