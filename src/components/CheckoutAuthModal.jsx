import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Loader2, MessageCircle, Pencil, Smartphone, Truck, X } from "lucide-react";
import { usePickupStore } from "../store/pickupStore";
import { completePhoneProfile, GOOGLE_CLIENT_ID, sendPhoneOtp, signInWithGoogleToken, verifyPhoneOtp } from "../utils/scrapizApi";
import "../styles/checkout-auth.css";

const OTP_LENGTH = 6;

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="checkout-auth-google-mark"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.9 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.3A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.8 27.8a12 12 0 0 1 0-7.6v-5.3H5.9a20 20 0 0 0 0 18.2l6.9-5.3Z"/><path fill="#EA4335" d="M24 11.9c3 0 5.6 1 7.7 3.1l5.8-5.8C34 5.8 29.5 4 24 4A20 20 0 0 0 5.9 14.9l6.9 5.3c1.6-4.8 6-8.3 11.2-8.3Z"/></svg>;
}

function PhoneHero({ otp = false }) {
  return <div className={`checkout-auth-illustration ${otp ? "is-otp" : ""}`} aria-hidden="true">
    <span className="checkout-auth-blob checkout-auth-blob-peach" /><span className="checkout-auth-blob checkout-auth-blob-green" />
    {otp ? <><Smartphone className="checkout-auth-illustration-phone" /><span className="checkout-auth-chat"><MessageCircle /><i /><i /><i /></span></> : <><Truck className="checkout-auth-illustration-truck" /><span className="checkout-auth-truck-letter">S<span>.</span></span></>}
    <i className="checkout-auth-spark checkout-auth-spark-one" /><i className="checkout-auth-spark checkout-auth-spark-two" /><i className="checkout-auth-spark checkout-auth-spark-three" />
  </div>;
}

export default function CheckoutAuthModal({ isOpen, onClose, onAuthenticated }) {
  const setAuthSession = usePickupStore((state) => state.setAuthSession);
  const phoneInputs = useRef([]);
  const googleButton = useRef(null);
  const [step, setStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);

  const completeLogin = useCallback(async (response, phoneNumber = "") => {
    if (!response?.jwt || !response?.user) throw new Error("We couldn’t complete sign-in. Please try again.");
    const user = { ...response.user, ...(phoneNumber ? { phone_number: phoneNumber } : {}) };
    setAuthSession(response.jwt, user);
    await onAuthenticated?.({ token: response.jwt, user });
    onClose?.();
  }, [onAuthenticated, onClose, setAuthSession]);

  useEffect(() => {
    if (!resendSeconds) return undefined;
    const timer = window.setTimeout(() => setResendSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  useEffect(() => {
    if (!isOpen || !GOOGLE_CLIENT_ID || !googleButton.current) return undefined;
    let cancelled = false;
    const renderButton = () => {
      if (cancelled || !googleButton.current || !window.google?.accounts?.id) return;
      googleButton.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (credentialResponse) => {
          if (!credentialResponse?.credential) return;
          setBusy(true);
          setError("");
          try {
            const response = await signInWithGoogleToken(credentialResponse.credential);
            await completeLogin(response);
          } catch (authError) {
            setError(authError.message || "Google sign-in failed. Please try again.");
          } finally {
            setBusy(false);
          }
        },
      });
      window.google.accounts.id.renderButton(googleButton.current, { theme: "outline", size: "medium", text: "signin_with", shape: "rectangular", width: 440, logo_alignment: "center" });
    };

    if (window.google?.accounts?.id) {
      renderButton();
    } else {
      let script = document.querySelector("script[data-scrapiz-google-identity]");
      if (!script) {
        script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.dataset.scrapizGoogleIdentity = "true";
        document.head.appendChild(script);
      }
      script.addEventListener("load", renderButton);
      return () => {
        cancelled = true;
        script.removeEventListener("load", renderButton);
      };
    }
    return () => { cancelled = true; };
  }, [isOpen, completeLogin]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => { if (event.key === "Escape" && !busy) onClose?.(); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen, busy, onClose]);

  const sendCode = async (event) => {
    event.preventDefault();
    if (phone.length !== 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    const phoneNumber = `+91${phone}`;
    setBusy(true);
    setError("");
    try {
      await sendPhoneOtp(phoneNumber);
      setStep("otp");
      setOtp(Array(OTP_LENGTH).fill(""));
      setResendSeconds(120);
      window.setTimeout(() => phoneInputs.current[0]?.focus(), 120);
    } catch (sendError) {
      setError(sendError.message || "We could not send your OTP. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    const code = otp.join("");
    if (code.length !== OTP_LENGTH) {
      setError("Enter the 6-digit code sent to your phone.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await verifyPhoneOtp(`+91${phone}`, code);
      if (response.profile_required) {
        setStep("profile");
        setEmail("");
      } else {
        await completeLogin(response, `+91${phone}`);
      }
    } catch (verifyError) {
      setError(verifyError.message || "That code could not be verified. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    if (resendSeconds > 0 || busy) return;
    setBusy(true);
    setError("");
    try {
      await sendPhoneOtp(`+91${phone}`);
      setResendSeconds(120);
      setOtp(Array(OTP_LENGTH).fill(""));
    } catch (sendError) {
      setError(sendError.message || "Could not resend the code yet.");
    } finally {
      setBusy(false);
    }
  };

  const completeProfile = async (event) => {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setError("Enter your first name, last name, and email address.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await completePhoneProfile({ firstName, lastName, email, phoneNumber: `+91${phone}` });
      if (response.requires_link_confirmation) {
        throw new Error(`An account already uses ${response.existing_email}. Sign in with that account to continue.`);
      }
      await completeLogin(response, `+91${phone}`);
    } catch (profileError) {
      setError(profileError.message || "We could not create your account. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const updateOtp = (value, index) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setOtp((current) => current.map((item, itemIndex) => itemIndex === index ? digit : item));
    setError("");
    if (digit && index < OTP_LENGTH - 1) phoneInputs.current[index + 1]?.focus();
  };

  const pasteOtp = (event) => {
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
    if (!digits.length) return;
    event.preventDefault();
    setOtp(Array.from({ length: OTP_LENGTH }, (_, index) => digits[index] || ""));
    phoneInputs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
  };

  if (!isOpen) return null;

  const resendLabel = resendSeconds > 0
    ? `Resend in 0${Math.floor(resendSeconds / 60)}:${String(resendSeconds % 60).padStart(2, "0")}`
    : "Resend code";

  return <div className="checkout-auth-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) onClose?.(); }}>
    <section className="checkout-auth-drawer" role="dialog" aria-modal="true" aria-labelledby="checkout-auth-title">
      <button type="button" className="checkout-auth-close" onClick={onClose} aria-label="Close sign in" disabled={busy}><X size={29} strokeWidth={1.8} /></button>
      <div className="checkout-auth-status"><span>9:41</span><span><i /><i /><i /></span></div>
      <div className="checkout-auth-content">
        {step === "phone" && <>
          <PhoneHero />
          <h1 id="checkout-auth-title">Login</h1>
          <p className="checkout-auth-subtitle">or <strong>create an account</strong></p>
          <span className="checkout-auth-rule" />
          <form onSubmit={sendCode} className="checkout-auth-form">
            <label className="checkout-auth-phone-input"><span><b>IN</b> +91 <i /></span><input type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(event) => { setPhone(event.target.value.replace(/\D/g, "").slice(0, 10)); setError(""); }} placeholder="Phone number" aria-label="Phone number" autoFocus /></label>
            <button type="submit" className="checkout-auth-primary" disabled={busy}>{busy ? <Loader2 className="checkout-auth-spinner" size={20} /> : "Continue"}</button>
          </form>
          <div className="checkout-auth-or"><span />or<span /></div>
          {GOOGLE_CLIENT_ID ? <div className="checkout-auth-google-host" ref={googleButton} /> : <button type="button" className="checkout-auth-google" onClick={() => setError("Google sign-in is not configured for this website yet.")}><GoogleMark />Sign in with Google</button>}
          <p className="checkout-auth-terms">By continuing, you agree to our <a href="/terms-and-conditions" target="_blank" rel="noreferrer">Terms &amp; Conditions</a> and <a href="/privacy-policy" target="_blank" rel="noreferrer">Privacy Policy</a>.</p>
        </>}

        {step === "otp" && <>
          <PhoneHero otp />
          <h1 id="checkout-auth-title">Verify your number</h1>
          <p className="checkout-auth-otp-copy">Enter the 6-digit OTP sent to<br /><strong>+91 {phone.replace(/(\d{5})(\d{5})/, "$1 $2")}</strong><button type="button" aria-label="Edit phone number" onClick={() => { setStep("phone"); setOtp(Array(OTP_LENGTH).fill("")); setError(""); }}><Pencil size={16} /></button></p>
          <span className="checkout-auth-rule" />
          <form onSubmit={verifyCode} className="checkout-auth-form checkout-auth-otp-form">
            <div className="checkout-auth-otp-inputs" role="group" aria-label="6-digit verification code">{otp.map((digit, index) => <input key={index} ref={(node) => { phoneInputs.current[index] = node; }} value={digit} onChange={(event) => updateOtp(event.target.value, index)} onKeyDown={(event) => { if (event.key === "Backspace" && !otp[index] && index > 0) phoneInputs.current[index - 1]?.focus(); }} onPaste={pasteOtp} inputMode="numeric" autoComplete={index === 0 ? "one-time-code" : "off"} maxLength={1} aria-label={`OTP digit ${index + 1}`} />)}</div>
            <div className="checkout-auth-resend"><span>Didn’t receive the OTP?</span><button type="button" onClick={resendCode} disabled={resendSeconds > 0 || busy}>{busy && resendSeconds === 0 ? <Loader2 size={15} className="checkout-auth-spinner" /> : resendLabel}</button></div>
            <button type="submit" className="checkout-auth-primary" disabled={busy}>{busy ? <Loader2 className="checkout-auth-spinner" size={20} /> : "Verify & Continue"}</button>
          </form>
        </>}

        {step === "profile" && <>
          <PhoneHero />
          <h1 id="checkout-auth-title">Create your account</h1>
          <p className="checkout-auth-profile-copy">Your number is verified. Add your details to continue.</p>
          <span className="checkout-auth-rule" />
          <form onSubmit={completeProfile} className="checkout-auth-form checkout-auth-profile-form">
            <div className="checkout-auth-name-row"><input value={firstName} onChange={(event) => setFirstName(event.target.value)} autoComplete="given-name" placeholder="First name" aria-label="First name" required /><input value={lastName} onChange={(event) => setLastName(event.target.value)} autoComplete="family-name" placeholder="Last name" aria-label="Last name" required /></div>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="Email address" aria-label="Email address" required />
            <p className="checkout-auth-verified-phone"><Check size={15} /> +91 {phone}</p>
            <button type="submit" className="checkout-auth-primary" disabled={busy}>{busy ? <Loader2 className="checkout-auth-spinner" size={20} /> : "Continue"}</button>
          </form>
        </>}

        {error && <p className="checkout-auth-error" role="alert">{error}</p>}
        {busy && <span className="checkout-auth-sr-status" role="status">Signing you in</span>}
      </div>
    </section>
  </div>;
}
