import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, MapPin, Minus, Plus, ShoppingBag, X } from "lucide-react";
import {
  removePickupItem,
  updatePickupQuantity,
} from "../utils/pickupBasket";
import { usePickupStore } from "../store/pickupStore";

const formatMoney = (value) => `₹${Math.round(value).toLocaleString("en-IN")}`;

export default function PickupBasket() {
  const navigate = useNavigate();
  const open = usePickupStore((state) => state.basketOpen);
  const setOpen = usePickupStore((state) => state.setBasketOpen);
  const items = usePickupStore((state) => state.items);

  useEffect(() => {
    const openBasket = () => setOpen(true);
    const closeOnEscape = (event) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("scrapiz:open-basket", openBasket);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("scrapiz:open-basket", openBasket);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [setOpen]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  const estimate = useMemo(() => items.reduce((total, item) => ({
    min: total.min + (Number(item.minPrice) || 0) * item.quantity,
    max: total.max + (Number(item.maxPrice) || 0) * item.quantity,
    hasQuote: total.hasQuote || !(Number(item.minPrice) > 0),
  }), { min: 0, max: 0, hasQuote: false }), [items]);

  const handleQuantity = (item, delta) => {
    updatePickupQuantity(item.itemId, item.quantity + delta);
  };

  const handleRemove = (itemId) => removePickupItem(itemId);

  const navigateTo = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="pickup-basket-overlay fixed inset-0 z-[100] flex justify-end bg-black/45 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <motion.aside
            aria-modal="true"
            role="dialog"
            aria-labelledby="pickup-basket-heading"
            className="flex h-full w-full max-w-[440px] flex-col border-l border-gray-100 bg-white shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
          >
            <header className="flex items-start justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF8E5] text-[#087A42]">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="pickup-basket-heading"
                    className="text-lg font-bold text-[#15251D] sm:text-xl"
                  >
                    Pickup Basket{" "}
                    <span className="ml-1 text-sm font-medium text-gray-500">
                      ({items.length} {items.length === 1 ? "item" : "items"})
                    </span>
                  </h2>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Mumbai &amp; Thane doorstep collection
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close pickup basket"
                className="rounded-full p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-6">
              {items.length === 0 ? (
                <div className="py-16 text-center text-sm text-gray-500">
                  Your pickup basket is empty. Choose an item to get started.
                </div>
              ) : (
                items.map((item) => (
                  <article
                    key={item.itemId}
                    className="flex items-center gap-3.5 border-b border-gray-100 py-4"
                  >
                    <div className="flex h-[64px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F4F6F3] p-1.5">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-[#17251D] sm:text-base">
                        {item.name}
                        {item.optionLabel ? ` · ${item.optionLabel}` : ""}
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {item.quantity} {item.unit} · {item.rate}
                      </p>
                      <div className="mt-2 inline-flex items-center rounded-lg border border-gray-200">
                        <button
                          type="button"
                          onClick={() => handleQuantity(item, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="p-1.5 text-gray-600 hover:bg-gray-50"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[38px] text-center text-xs font-semibold text-gray-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuantity(item, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="p-1.5 text-gray-600 hover:bg-gray-50"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.itemId)}
                      aria-label={`Remove ${item.name}`}
                      className="self-start rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </article>
                ))
              )}
            </div>

            <footer className="shrink-0 border-t border-gray-100 bg-white px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-6">
              <div className="rounded-xl border border-[#D4E5D3] bg-[#EDF6E9] px-4 py-3">
                <p className="text-[11px] font-semibold text-[#425C4A]">
                  Estimated earnings
                </p>
                <p className="mt-0.5 text-lg font-bold text-[#173B28]">
                  {estimate.hasQuote || !items.length
                    ? "Confirmed after inspection"
                    : `${formatMoney(estimate.min)} – ${formatMoney(estimate.max)}`}
                </p>
                <p className="mt-0.5 text-[10px] text-[#59675D]">
                  Final weighing and payment happen at your doorstep.
                </p>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={!items.length}
                  onClick={() => navigateTo("/marketplace/checkout/address")}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#087A42] to-[#04572F] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:from-[#076B39] hover:to-[#034A28] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  <span>Proceed to Pickup Address</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  disabled={!items.length}
                  onClick={() => navigateTo("/marketplace/checkout/review")}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#087A42]/35 bg-white px-5 py-2.5 text-sm font-semibold text-[#087A42] transition hover:bg-[#EAF8E5] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Review Basket &amp; Checkout</span>
                </button>
              </div>

              <p className="mt-2.5 text-center text-[10px] text-gray-500">
                Free pickup · No hidden charges · Instant digital payment
              </p>
            </footer>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
