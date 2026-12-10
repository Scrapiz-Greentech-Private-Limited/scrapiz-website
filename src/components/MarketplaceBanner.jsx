import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  ShoppingBag,
  Smartphone,
  X,
} from "lucide-react";
import marketplaceBanner from "../assets/scrapiz_marketplace_banner.png";

// Dedicated marketplace route
const MARKETPLACE_URL = "/marketplace";

const WHATSAPP_MARKETPLACE_URL = `https://wa.me/918828700630?text=${encodeURIComponent(
  "Hi Scrapiz! I'd like to explore Scrapiz Marketplace and get more value for my items."
)}`;

const MARKETPLACE_HIGHLIGHTS = [
  "Get higher returns than standard scrap rates for working items",
  "Sell appliances, electronics, laptops, and furniture effortlessly",
  "Fast evaluation and convenient doorstep pickup across Mumbai",
];

export default function MarketplaceBanner() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const handleExploreClick = () => {
    if (MARKETPLACE_URL) {
      navigate(MARKETPLACE_URL);
      return;
    }
    setIsModalOpen(true);
  };

  const handleDownloadAppClick = () => {
    setIsModalOpen(false);
    const contactSection = document.getElementById("contact-us");
    if (contactSection) {
      const top =
        contactSection.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <section
      aria-label="Scrapiz Marketplace"
      className="px-2 sm:px-3 md:px-4 mt-6 sm:mt-8 md:mt-12"
    >
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        viewport={{ once: true, amount: 0.2 }}
        className="relative w-full"
      >
        {/* Complete whole elongated banner image */}
        <div className="relative w-full">
          <img
            src={marketplaceBanner}
            alt="Sell on Scrapiz Marketplace — Get More Value Than Others"
            width={2172}
            height={724}
            className="w-full h-auto block select-none"
            loading="eager"
          />

          {/* Mobile-only compact action aligned cleanly in the left safe zone without overlapping the right artwork */}
          <div className="marketplace-banner-mobile-action sm:hidden absolute left-[6.45%] top-[47%] bottom-[11%] z-10 flex w-[32%] items-center">
            <button
              type="button"
              onClick={handleExploreClick}
              className="marketplace-banner-mobile-btn group inline-flex w-fit max-w-full flex-none items-center justify-center whitespace-nowrap rounded-md bg-[#0B7A3B] font-semibold text-white shadow-sm transition-colors hover:bg-[#096330] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-1"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="marketplace-banner-mobile-arrow transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>

          {/* Left-side overlay aligned to the banner's safe zone (tablet & desktop) */}
          <div
            className="hidden sm:flex flex-col justify-center items-start
                       absolute left-[6.45%] top-[46%] bottom-[11%] w-[32.5%] items-start
                       gap-1.5 md:gap-2.5 lg:gap-3.5"
          >
            <p
              className="hidden md:block text-[#1b3a26]/85 font-medium leading-snug
                         md:text-[11px] lg:text-[14px] xl:text-[17px] 2xl:text-[19px]
                         max-w-[34ch]"
            >
              Sell working appliances, electronics &amp; furniture directly for
              better value.
            </p>

            <button
              type="button"
              onClick={handleExploreClick}
              className="group inline-flex w-fit max-w-max flex-none items-center justify-center gap-1.5 whitespace-nowrap lg:gap-2
                         bg-[#0B7A3B] hover:bg-[#096330] active:scale-[0.98]
                         text-white font-semibold tracking-tight
                         rounded-lg lg:rounded-xl
                         px-3 py-1.5 sm:text-xs
                         md:px-4 md:py-2 md:text-xs
                         lg:px-5 lg:py-2.5 lg:text-sm
                         xl:px-6 xl:py-3 xl:text-base
                         shadow-sm hover:shadow-md
                         transition-all duration-200
                         focus-visible:outline-none focus-visible:ring-2
                         focus-visible:ring-green-700 focus-visible:ring-offset-2"
            >
              <span>Explore Marketplace</span>
              <ArrowRight
                className="w-3.5 h-3.5 lg:w-4 lg:h-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

      </motion.div>

      {/* Marketplace Action Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="marketplace-modal-title"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-green-100"
            >
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close marketplace dialog"
                className="absolute top-4 right-4 rounded-full p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF8E5] px-3 py-1 text-xs font-semibold text-[#0B7A3B]">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Scrapiz Marketplace</span>
              </div>

              <h3
                id="marketplace-modal-title"
                className="mt-3 text-2xl font-bold text-gray-900 leading-tight"
              >
                Get More Value Than Others
              </h3>

              <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                Have reusable appliances, electronics, or furniture? List them
                through Scrapiz Marketplace for better returns than standard
                scrap pricing.
              </p>

              <ul className="mt-4 space-y-2.5">
                {MARKETPLACE_HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-gray-700"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0B7A3B] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={WHATSAPP_MARKETPLACE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2
                             rounded-xl bg-[#0B7A3B] hover:bg-[#096330]
                             px-5 py-3 text-sm font-semibold text-white
                             shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Sell on Marketplace via WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleDownloadAppClick}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2
                             rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100
                             px-5 py-3 text-sm font-semibold text-gray-800
                             transition-colors"
                >
                  <Smartphone className="w-4 h-4 text-[#0B7A3B]" />
                  <span>Download the Scrapiz App</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
