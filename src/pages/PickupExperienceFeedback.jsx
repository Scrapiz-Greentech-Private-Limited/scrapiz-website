import { useEffect, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, Star } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import BackToTopButton from "../components/BackToTopButton";
import usePickupTrackingData, { pickupStage, pickupStatus } from "../hooks/usePickupTrackingData";
import { getOrderRatingStatus, submitOrderRating } from "../utils/scrapizApi";
import teamPortrait from "../assets/team_portrait.png";
import "../styles/pickup-completion.css";

const TAGS = [
  { value: "ON_TIME", label: "Punctual Arrival" },
  { value: "ACCURATE_WEIGHT", label: "Transparent Weighing" },
  { value: "POLITE", label: "Polite Executive" },
  { value: "GOOD_PRICE", label: "Fair Price" },
  { value: "PROFESSIONAL", label: "Professional Service" },
  { value: "NEEDS_IMPROVEMENT", label: "Needs Improvement" },
];
const money = (value) => `\u20B9${(Number(value) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function PickupExperienceFeedback() {
  const { orderId } = useParams();
  const { order, live, loading, error, token } = usePickupTrackingData(orderId, { poll: false });
  const status = pickupStatus(order, live);
  const stage = pickupStage(status);
  const internalId = live?.order_id || order?.id || orderId;
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState([]);
  const [comment, setComment] = useState("");
  const [rated, setRated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  useEffect(() => {
    if (loading || !token || stage < 4 || !internalId) return undefined;
    let cancelled = false;
    getOrderRatingStatus(token, internalId).then((response) => {
      if (!cancelled) setRated(Boolean(response?.is_rated ?? response?.data?.is_rated));
    }).catch(() => {
      // Keep the form available; the submit endpoint remains authoritative.
    }).finally(() => { if (!cancelled) setChecking(false); });
    return () => { cancelled = true; };
  }, [loading, token, stage, internalId]);

  if (!loading && stage < 4) return <Navigate to={`/my-account/pickups/${internalId}/tracking`} replace />;

  const quote = live?.booking?.quote || order?.quote || {};
  const receiptItems = (quote.items || live?.booking?.items || live?.items || order?.orders || order?.items || []).filter((item) => item.is_selected !== false);
  const amount = Number(quote.total_amount || order?.quote_total_amount || order?.total_payout || 0);
  const reference = live?.order_number || order?.order_number || order?.order_no || `SCR-${internalId}`;
  const executive = live?.booking?.vendor?.name || live?.assigned_agent?.name || live?.executive?.name || "Your Scrapiz Executive";
  const phoneTail = String(live?.booking?.vendor?.phone || live?.assigned_agent?.phone || "").replace(/\D/g, "").slice(-4);

  const toggleTag = (value) => setTags((current) => current.includes(value) ? current.filter((tag) => tag !== value) : [...current, value]);
  const submit = async (event) => {
    event.preventDefault();
    if (rating < 1) { setFeedbackError("Choose a star rating before submitting."); return; }
    setSubmitting(true);
    setFeedbackError("");
    try {
      await submitOrderRating(token, { orderId: internalId, rating, tags, feedback: comment.trim() });
      setRated(true);
    } catch (submitError) {
      setFeedbackError(submitError.message || "We couldn't submit your feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return <main className="pickup-completion-page pickup-feedback-page">
    <div className="pickup-completion-mobile-top"><Link to={`/my-account/pickups/${internalId}/receipt`} aria-label="Back to receipt"><ArrowLeft size={18} /></Link><strong>Rate Your Pickup</strong><Link to="/marketplace" aria-label="Close feedback">×</Link></div>
    {(error || feedbackError) && <p className="pickup-completion-error" role="alert">{feedbackError || error}</p>}
    {loading || checking ? <div className="pickup-completion-loading">Loading your completed pickup…</div> : <div className="pickup-feedback-grid">
      <section className="pickup-feedback-receipt">
        <div className="pickup-receipt-success"><CheckCircle2 size={17} /><span>Pickup completed</span></div>
        <h1>Share your experience</h1>
        <p>Your feedback helps us keep Mumbai’s doorstep recycling reliable and rewarding.</p>
        <div className="pickup-feedback-executive"><img src={live?.booking?.vendor?.profile_image || live?.assigned_agent?.profile_image || teamPortrait} alt="Scrapiz collection executive" /><span><strong>{executive}</strong><small>Your Scrapiz Executive · Verified{phoneTail ? ` · •••• ${phoneTail}` : ""}</small></span></div>
        <div className="pickup-feedback-receipt-total"><span>Pickup payout</span><strong>{amount ? money(amount) : "Confirmed at collection"}</strong><small>Booking {reference}</small></div>
        <h2>Verified scrap materials</h2>
        {receiptItems.length ? <div className="pickup-feedback-items">{receiptItems.map((item, index) => <div key={`${item.product_id || item.product_name || index}-${index}`}><span>{item.product_name || item.product?.name || item.name || "Scrap material"}{Number(item.actual_weight_kg ?? item.quantity) > 0 ? ` (${item.actual_weight_kg ?? item.quantity} ${item.actual_weight_kg != null ? "kg" : item.unit || "pcs"})` : ""}</span>{Number(item.subtotal) > 0 && <b>{money(item.subtotal)}</b>}</div>)}</div> : <p className="pickup-feedback-no-items">Items and final weights were recorded by the collection team.</p>}
      </section>

      <section className="pickup-feedback-form-card">
        {rated ? <div className="pickup-feedback-thanks"><span><Check size={24} /></span><h2>Thank you for your feedback.</h2><p>Your rating has been saved for this pickup.</p><Link to={`/my-account/pickups/${internalId}/receipt`}>Back to receipt</Link></div> : <>
          <div className="pickup-feedback-title"><h1>Share your experience</h1><p>Your feedback helps us keep Mumbai’s doorstep recycling reliable and rewarding.</p></div>
          <div className="pickup-feedback-mobile-exec"><img src={live?.booking?.vendor?.profile_image || live?.assigned_agent?.profile_image || teamPortrait} alt="" /><span><strong>{executive}</strong><small>Scrapiz collection executive · Verified</small></span></div>
          <form onSubmit={submit}>
            <fieldset className="pickup-rating-fieldset"><legend>How was your pickup?</legend><div className="pickup-rating-stars" role="radiogroup" aria-label="Pickup rating">{[1, 2, 3, 4, 5].map((value) => <button type="button" role="radio" aria-checked={rating === value} aria-label={`${value} ${value === 1 ? "star" : "stars"}`} key={value} onClick={() => { setRating(value); setFeedbackError(""); }}><Star size={29} fill={rating >= value ? "currentColor" : "none"} strokeWidth={1.7} /></button>)}</div></fieldset>
            <fieldset className="pickup-feedback-tag-fieldset"><legend>What went well? <small>(Select all that apply)</small></legend><div className="pickup-feedback-tags">{TAGS.map((tag) => <button type="button" key={tag.value} className={tags.includes(tag.value) ? "is-selected" : ""} aria-pressed={tags.includes(tag.value)} onClick={() => toggleTag(tag.value)}>{tags.includes(tag.value) && <Check size={12} />}{tag.label}</button>)}</div></fieldset>
            <label className="pickup-feedback-comment">Tell us how your pickup went <span>(Optional)</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Share a few details about your pickup experience…" maxLength={1000} /></label>
            <button className="pickup-feedback-submit" type="submit" disabled={!rating || submitting}>{submitting ? "Submitting…" : "Submit Feedback"}</button>
          </form>
          <Link to={`/my-account/pickups/${internalId}/receipt`} className="pickup-feedback-back">← Back to payout receipt</Link>
        </>}
      </section>
    </div>}
    <BackToTopButton />
  </main>;
}

