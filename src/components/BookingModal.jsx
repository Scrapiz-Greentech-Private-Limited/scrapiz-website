import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Compatibility shim for any older caller: pickup requests now use the
// four-step marketplace checkout instead of the legacy contact form.
export default function BookingModal({ isOpen }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) navigate("/marketplace/checkout/review");
  }, [isOpen, navigate]);

  return null;
}
