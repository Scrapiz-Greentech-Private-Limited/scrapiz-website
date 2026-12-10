import { useCallback, useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  MapPinOff,
  Plus,
  Smartphone,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import useScrollReveal from "../hooks/useScrollReveal";
import { HighlightText } from "../components/ui/HighlightText";
import { checkServiceabilityByCoords } from "../utils/locationService";
import { addPickupItem, removePickupItem } from "../utils/pickupBasket";
import { usePickupStore } from "../store/pickupStore";
import MarketplaceHeroSearch from "../components/MarketplaceHeroSearch";

import marketplaceBanner1 from "../assets/marketplace_banner_1.png";
import leafImage from "../assets/leaf_image.png";
import personWithScrap from "../assets/person_with_scrap.png";
import aplianceBackground from "../assets/apliance_background.png";
import marketplaceBanner2 from "../assets/marketplace_banner_2.png";
import marketplaceCardHousehold from "../assets/marketplace_card_household.webp";
import marketplaceCardAppliance from "../assets/marketplace_card_appliance.webp";
import marketplaceCardVehicle from "../assets/marketplace_card_vehicle.webp";
import marketplaceCardMetal from "../assets/marketplace_card_metal.webp";

import paperProduct from "../assets/paper_product.png";
import plasticProduct from "../assets/plastic_product.png";
import metalProduct from "../assets/metal_product.png";
import electronicProduct from "../assets/electronic_product.png";
import vehicleProduct from "../assets/vehicle_product.png";

import washingMachineProduct from "../assets/washing_machine_product.png";
import microwaveProduct from "../assets/microwave_product.png";
import splitAcProduct from "../assets/split_ac_product.png";
import newspaperProduct2 from "../assets/newspaper_product_2.png";

import services1 from "../assets/services_1.png";
import services2 from "../assets/services_2.png";
import services3 from "../assets/services_3.png";
import services4 from "../assets/services_4.png";

import digitalScale from "../assets/digital_scale.png";
import payoutSent from "../assets/payout_sent.png";
import teamPortrait from "../assets/team_portrait.png";
import appropriateProcessing from "../assets/appropriate_processing.png";

import googlePlay from "../assets/google.png";
import appStore from "../assets/apple.png";

const TOP_APPLICATIONS = [
  {
    title: "Household Scrap",
    subtitle: "Paper, cardboard, bottles & everyday pickup",
    image: marketplaceCardHousehold,
    alt: "Household pickup items including tied newspapers, cardboard and clean containers",
    href: "/marketplace/household",
    imageScaleClass: "scale-100 group-hover:scale-[1.04]",
  },
  {
    title: "Appliance Pickup",
    subtitle: "Old ACs, fridges, washing machines & more",
    image: marketplaceCardAppliance,
    alt: "Home appliances including washing machine, refrigerator, AC, and microwave",
    href: "/marketplace/electronics",
    imageScaleClass: "scale-100 group-hover:scale-[1.04]",
  },
  {
    title: "Vehicle Scrapping",
    subtitle: "End-of-life cars, scooters & bikes",
    image: marketplaceCardVehicle,
    alt: "Used scooter, motorcycle, and car for vehicle scrapping",
    href: "/marketplace/vehicles",
    imageScaleClass: "scale-100 group-hover:scale-[1.04]",
  },
  {
    title: "Metal Scrap",
    subtitle: "Copper, brass, aluminium & iron",
    image: marketplaceCardMetal,
    alt: "Copper wires, steel utensils, iron bars, and metal scrap",
    href: "/marketplace/metals",
    imageScaleClass: "scale-100 group-hover:scale-[1.04]",
  },
];

const SELL_CATEGORIES = [
  {
    title: "Paper",
    image: paperProduct,
    alt: "Bundled newspapers, books, and cardboard boxes",
    keywords: ["paper", "newspaper", "books", "cardboard"],
    href: "/marketplace/household",
  },
  {
    title: "Plastic",
    image: plasticProduct,
    alt: "Clean plastic bottles and containers",
    keywords: ["plastic", "bottles", "containers"],
    href: "/marketplace/household",
  },
  {
    title: "Metal",
    image: metalProduct,
    alt: "Copper, brass, aluminium, and iron scrap metals",
    keywords: ["metal", "iron", "copper", "aluminium", "steel", "brass"],
    href: "/marketplace/metals",
  },
  {
    title: "Electronics",
    image: electronicProduct,
    alt: "Laptops, monitors, and electronic devices",
    keywords: ["electronics", "laptop", "ewaste", "tv", "computer"],
    href: "/marketplace/electronics",
  },
  {
    title: "Vehicles",
    image: vehicleProduct,
    alt: "End-of-life vehicle scrapping",
    keywords: ["vehicle", "vehicles", "car", "bike", "scooter"],
    href: "/marketplace/vehicles",
  },
];

const POPULAR_ITEMS = [
  {
    title: "Washing Machine",
    id: "popular-washing-machine",
    routeCategory: "electronics",
    categoryTitle: "Electronic Scrap",
    unit: "piece",
    minPrice: 800,
    maxPrice: 2500,
    rate: "₹800 – ₹2,500 / pc",
    image: washingMachineProduct,
    alt: "Front-load washing machine",
    keywords: ["washing", "machine", "appliance", "laundry"],
  },
  {
    title: "Microwave",
    id: "popular-microwave",
    routeCategory: "electronics",
    categoryTitle: "Electronic Scrap",
    unit: "piece",
    minPrice: 200,
    maxPrice: 700,
    rate: "₹200 – ₹700 / pc",
    image: microwaveProduct,
    alt: "Microwave oven",
    keywords: ["microwave", "oven", "appliance", "electronics"],
  },
  {
    title: "Split AC",
    id: "popular-split-ac",
    routeCategory: "electronics",
    categoryTitle: "Electronic Scrap",
    unit: "piece",
    minPrice: 1500,
    maxPrice: 4000,
    rate: "₹1,500 – ₹4,000 / pc",
    image: splitAcProduct,
    alt: "Split air conditioner unit",
    keywords: ["ac", "split ac", "air conditioner", "cooling", "appliance"],
  },
  {
    title: "Newspapers",
    id: "popular-newspapers",
    routeCategory: "household",
    categoryTitle: "Household Scrap",
    unit: "kg",
    minPrice: 12,
    maxPrice: 18,
    rate: "₹12 – ₹18 / kg",
    image: newspaperProduct2,
    alt: "Stacked newspapers tied for pickup",
    keywords: ["newspaper", "newspapers", "paper", "raddi"],
  },
];

const NEIGHBOURHOOD_MAIN = {
  src: services1,
  description:
    "Uniformed Scrapiz staff load bundled newspapers and cardboard onto a branded truck outside a Mumbai home for hassle-free doorstep pickup.",
};

const NEIGHBOURHOOD_SIDE_IMAGES = [
  {
    src: services2,
    description:
      "Scrapiz crew clears a gutted building during redevelopment, salvaging materials and demolition debris for efficient, responsible site scrap removal.",
    imageClass: "object-[center_35%]",
  },
  {
    src: services3,
    description:
      "Scrapiz technicians sort and dismantle heavy machinery and engine parts, recovering valuable metal for industrial pickup and responsible processing.",
    imageClass: "object-[center_65%] scale-[1.08]",
  },
  {
    src: services4,
    description:
      "A friendly Scrapiz agent chats with local customers beside a truck of sorted paper and metal, reflecting trusted, transparent service.",
    imageClass: "object-[center_22%]",
  },
];

const DOORSTEP_FEATURES = [
  {
    title: "Transparent Digital Weighing",
    image: digitalScale,
    alt: "Digital weighing scale measuring bundled newspapers accurately",
    description:
      "Every item is weighed right in front of you on calibrated digital scales so you always receive fair, transparent value.",
  },
  {
    title: "Instant Digital Payout",
    image: payoutSent,
    alt: "Instant digital payment confirmation on smartphone",
    description:
      "Get paid instantly via UPI or direct bank transfer at your doorstep the moment your pickup is weighed.",
  },
  {
    title: "Verified Team",
    image: teamPortrait,
    alt: "Uniformed and verified Scrapiz pickup team members",
    description:
      "Trained, background-verified, and uniformed Scrapiz professionals dedicated to safe, punctual doorstep collection.",
  },
  {
    title: "Appropriate Processing",
    image: appropriateProcessing,
    alt: "Sorted materials at an authorized Scrapiz processing facility",
    description:
      "Collected materials are responsibly sorted and routed through authorized processing and refurbishment partners.",
  },
];

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const basketItems = usePickupStore((state) => state.items);
  const landingCart = basketItems.map((item) => item.name);
  useScrollReveal(landingCart);
  useEffect(() => {
    const track = document.querySelector(".marketplace-app-track");
    const mobile = window.matchMedia("(max-width: 767px)");
    if (!track || !mobile.matches) return;

    let pausedUntil = 0;
    const pause = () => { pausedUntil = Date.now() + 6000; };
    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("pointerdown", pause);
    const timer = window.setInterval(() => {
      if (Date.now() < pausedUntil) return;
      const firstCard = track.firstElementChild;
      if (!firstCard) return;
      const nextOffset = firstCard.getBoundingClientRect().width + 9;
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 12) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: nextOffset, behavior: "smooth" });
      }
    }, 3600);
    return () => {
      window.clearInterval(timer);
      track.removeEventListener("touchstart", pause);
      track.removeEventListener("pointerdown", pause);
    };
  }, []);
  const [locationState, setLocationState] = useState({
    status: "idle", // idle | checking | serviceable | unavailable | denied | unsupported
    district: null,
    detectedPlace: null,
  });
  const [outOfAreaModalOpen, setOutOfAreaModalOpen] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyError, setNotifyError] = useState("");
  const [notifySubmittedEmail, setNotifySubmittedEmail] = useState("");
  const navigate = useNavigate();

  const requestLocationCheck = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationState({
        status: "unsupported",
        district: null,
        detectedPlace: null,
      });
      return;
    }

    setLocationState((prev) => ({ ...prev, status: "checking" }));

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const result = await checkServiceabilityByCoords(latitude, longitude);
        if (result.serviceable) {
          setLocationState({
            status: "serviceable",
            district: result.district,
            detectedPlace: result.detectedPlace,
          });
          setOutOfAreaModalOpen(false);
        } else {
          setLocationState({
            status: "unavailable",
            district: null,
            detectedPlace: result.detectedPlace,
          });
          setOutOfAreaModalOpen(true);
        }
      },
      () => {
        setLocationState({
          status: "denied",
          district: null,
          detectedPlace: null,
        });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, []);

  useEffect(() => {
    requestLocationCheck();
  }, [requestLocationCheck]);

  useEffect(() => {
    if (!outOfAreaModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOutOfAreaModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [outOfAreaModalOpen]);

  const handleNotifySubmit = (e) => {
    e.preventDefault();
    const trimmed = notifyEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNotifyError("Please enter a valid email address.");
      return;
    }
    setNotifyError("");
    setNotifySubmittedEmail(trimmed);
    setNotifyEmail("");
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) navigate(`/marketplace/search?q=${encodeURIComponent(query)}`);
    else navigate("/marketplace/checkout/review");
  };

  const togglePopularItem = (item) => {
    const existing = basketItems.find((basketItem) => basketItem.id === item.id);
    if (existing) removePickupItem(existing.itemId);
    else addPickupItem({ ...item, name: item.title, image: item.image, price: item.rate });
  };

  return (
    <>
      <Helmet>
        <title>Scrapiz Marketplace | Old Things, New Beginnings | Mumbai</title>
        <meta
          name="description"
          content="Convert your unused items into a better value for a cleaner tomorrow. Sell paper, plastic, metal, electronics, appliances, and vehicles in Mumbai with doorstep pickup and instant digital payout."
        />
        <link rel="canonical" href="https://www.scrapiz.in/marketplace" />
        <meta
          property="og:title"
          content="Scrapiz Marketplace | Old Things, New Beginnings"
        />
        <meta
          property="og:description"
          content="Convert your unused items into a better value for a cleaner tomorrow with Scrapiz Mumbai."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.scrapiz.in/marketplace" />
      </Helmet>

      <div className="marketplace-landing-page bg-white text-gray-900 overflow-x-hidden">
        {/* ================= 1. HERO BANNER + OVERLAPPING APPLICATION CARDS ================= */}
        <section className="relative">
          <div className="marketplace-main-hero relative overflow-hidden bg-[#0A6A39] pt-24 pb-20 sm:pt-28 sm:pb-24 md:pt-32 md:pb-28 lg:min-h-[480px] flex items-center">
            <img
              src={marketplaceBanner1}
              alt="Scrapiz team member with neatly packed scrap and household appliances"
              width={2172}
              height={724}
              className="marketplace-desktop-hero-image absolute inset-0 h-full w-full object-cover object-center opacity-35 sm:opacity-55 lg:opacity-95"
              loading="eager"
            />
            {/* Mobile-only layered hero artwork (top-left leaf + bottom-left/right cutouts) */}
            <img
              src={leafImage}
              alt=""
              aria-hidden="true"
              className="marketplace-mobile-hero-leaf md:hidden pointer-events-none select-none"
              loading="eager"
            />
            {/* Soft radial green scrim in center so headline and search bar remain crisp */}
            <div
              className="marketplace-hero-scrim absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,90,46,0.82)_0%,rgba(8,90,46,0.45)_55%,rgba(8,90,46,0.18)_100%)]"
              aria-hidden="true"
            />

            <div className="relative z-10 mx-auto w-full max-w-4xl px-4 sm:px-6 text-center">
              <h1 className="marketplace-hero-title text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-white leading-[1.12] drop-shadow-sm">
                <span className="relative inline-block">
                  Old Things,
                  <svg
                    className="marketplace-hero-burst md:hidden pointer-events-none"
                    viewBox="0 0 28 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 10L8 3M11 13L20 9M13 18L22 19"
                      stroke="rgba(255,255,255,0.85)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <br />
                <span className="relative inline-block">
                  New{" "}
                  <span className="relative inline-block">
                    Beginnings.
                    <svg
                      className="marketplace-hero-underline md:hidden pointer-events-none"
                      viewBox="0 0 180 14"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 9.5C54 4 122 3.5 176 7.5"
                        stroke="rgba(148, 240, 152, 0.58)"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              <p className="marketplace-hero-subtitle mx-auto mt-3 sm:mt-4 max-w-2xl text-sm sm:text-base md:text-lg text-white/95 font-normal">
                Convert your unused items into a better value for a cleaner
                tomorrow.
              </p>

              {/* Search + Location + Book Pickup Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="marketplace-hero-search-form mx-auto mt-6 sm:mt-8 w-full max-w-2xl rounded-2xl bg-white p-2 shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="marketplace-hero-search-field flex flex-1 min-w-0 items-center px-3 py-1.5">
                  <MarketplaceHeroSearch query={searchQuery} onQueryChange={setSearchQuery} />
                </div>

                <div className="flex items-center justify-between sm:justify-start gap-2 border-t sm:border-t-0 sm:border-l border-gray-200 pt-2 sm:pt-0 sm:pl-3">
                  <button
                    type="button"
                    onClick={requestLocationCheck}
                    title="Check service availability in Mumbai or Thane"
                    className="inline-flex items-center gap-1.5 px-2 text-xs sm:text-sm font-medium text-gray-700 hover:text-[#0B7A3B] transition-colors whitespace-nowrap"
                  >
                    {locationState.status === "checking" ? (
                      <Loader2
                        className="w-4 h-4 text-[#0B7A3B] shrink-0 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <MapPin
                        className="w-4 h-4 text-[#0B7A3B] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {locationState.status === "checking"
                        ? "Checking..."
                        : locationState.status === "serviceable"
                        ? locationState.district
                        : locationState.status === "unavailable"
                        ? "Outside Area"
                        : "Mumbai & Thane"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/marketplace/checkout/review")}
                    className="marketplace-book-pickup-btn inline-flex items-center justify-center rounded-xl bg-[#0B7A3B] hover:bg-[#096330] px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shadow-sm"
                  >
                    Book Pickup
                  </button>
                </div>
              </form>
            </div>

            <img
              src={personWithScrap}
              alt=""
              aria-hidden="true"
              className="marketplace-mobile-hero-person md:hidden pointer-events-none select-none"
              loading="eager"
            />
            <img
              src={aplianceBackground}
              alt=""
              aria-hidden="true"
              className="marketplace-mobile-hero-appliances md:hidden pointer-events-none select-none"
              loading="eager"
            />
          </div>

          {/* 4 Overlapping Application Cards */}
          <div className="marketplace-app-carousel relative z-20 mx-auto max-w-7xl px-4 sm:px-6 -mt-10 sm:-mt-12 md:-mt-14 scroll-reveal">
            <div className="marketplace-app-track grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {TOP_APPLICATIONS.map((card) => (
                <button
                  key={card.title}
                  type="button"
                  onClick={() =>
                    card.href ? navigate(card.href) : scrollToSection(card.targetId)
                  }
                  className="marketplace-app-card group relative overflow-hidden rounded-2xl bg-white pl-4 pr-2 py-4 sm:pl-5 sm:pr-2.5 sm:py-5 text-left shadow-lg border border-gray-100 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex items-stretch justify-between gap-2 h-[190px] sm:h-[205px] lg:h-[215px]"
                >
                  <div className="relative z-20 flex w-[48%] shrink-0 flex-col justify-between py-0.5">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
                        {card.title}
                      </h2>
                      <p className="mt-2 text-[13px] sm:text-sm text-gray-600 leading-snug">
                        {card.subtitle}
                      </p>
                    </div>

                    <div className="inline-flex items-center text-gray-700 group-hover:text-[#0B7A3B] transition-colors">
                      <ArrowRight
                        className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  {/* Full-height right-aligned image column (non-overlapping) */}
                  <div className="marketplace-app-image relative z-10 flex h-full w-[52%] shrink-0 items-center justify-center self-center overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.alt}
                      className={`h-full w-full object-contain object-center transition-transform duration-300 ${card.imageScaleClass}`}
                      loading="eager"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 2. WHAT WOULD YOU LIKE TO SELL? ================= */}
        <section
          id="sell-categories"
          className="marketplace-categories-section mx-auto max-w-7xl px-4 sm:px-6 pt-16 sm:pt-20 pb-8 scroll-reveal"
        >
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#EAF8E5] px-3.5 py-1 text-[11px] font-bold tracking-widest text-[#0B7A3B] uppercase">
              Categories
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">
              What would you like to sell?
            </h2>
          </div>

          <div className="mobile-category-carousel mt-8 sm:mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {SELL_CATEGORIES.map((cat) => (
              <button
                key={cat.title}
                type="button"
                onClick={() =>
                  cat.href ? navigate(cat.href) : navigate("/marketplace/checkout/review")
                }
                className="group rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden text-left flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-[#F7F8F7] p-3 flex items-center justify-center overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.alt}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="px-4 py-3 flex items-center justify-between bg-white">
                  <span className="text-sm sm:text-base font-semibold text-gray-900">
                    {cat.title}
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-gray-500 group-hover:text-[#0B7A3B] transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ================= 3. POPULAR ITEMS ================= */}
        <section
          id="popular-items"
          className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-16 scroll-reveal"
        >
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            Popular Items
          </h2>

          <div className="mobile-popular-grid mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {POPULAR_ITEMS.map((item) => (
              <div
                key={item.title}
                className="group rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] w-full bg-[#F7F8F7] p-4 flex items-center justify-center overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-[#0B7A3B]">
                      {item.rate}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => togglePopularItem(item)}
                    className="mt-4 pt-3 border-t border-gray-100 w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-[#0B7A3B] transition-colors"
                    aria-pressed={landingCart.includes(item.title)}
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{landingCart.includes(item.title) ? "Added to Pickup" : "Add to Pickup"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= 4. MID BANNER: MAKE ROOM FOR BETTER ================= */}
        <section className="w-full pb-16 sm:pb-20 scroll-reveal">
          <div className="marketplace-room-banner relative w-full overflow-hidden min-h-[340px] sm:min-h-[400px] md:min-h-[440px] lg:min-h-[480px] flex items-center justify-center text-center px-6 py-16">
            {/* Background Image (low z-index) */}
            <img
              src={marketplaceBanner2}
              alt="Clean modern living space after clearing out unused appliances"
              width={2172}
              height={724}
              className="absolute inset-0 z-0 h-full w-full object-cover object-center"
              loading="lazy"
            />
            {/* Black fade overlay (low z-index above image) */}
            <div
              className="absolute inset-0 z-10 bg-black/50"
              aria-hidden="true"
            />

            {/* Foreground text & Schedule Pickup CTA (higher z-index) */}
            <div className="relative z-20 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-5xl md:text-[52px] font-bold text-white tracking-tight leading-tight drop-shadow-sm">
                Make Room for Better.
              </h2>
              <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-white/95 leading-relaxed">
                Clear out unused items, free up your space, and turn clutter
                into instant value with Mumbai&apos;s trusted pickup team.
              </p>
              <button
                type="button"
                onClick={() => navigate("/marketplace/checkout/review")}
                className="group mt-6 sm:mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B7A3B] hover:bg-[#096330] px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-md hover:shadow-lg transition-all"
              >
                <span>Schedule Pickup</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </section>

        {/* ================= 5. IN YOUR NEIGHBOURHOOD, FOR OUR PLANET ================= */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16 sm:pb-20 scroll-reveal">
          <div className="grid grid-cols-1 lg:grid-cols-[1.65fr_1fr] gap-5 sm:gap-6 items-stretch lg:h-[620px]">
            {/* Left: Section Title + Main Big Image + Description */}
            <div className="flex flex-col justify-between min-h-0 h-full">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-4 shrink-0 flex flex-col items-start gap-1.5">
                <HighlightText
                  text="In your neighbourhood,"
                  className="bg-gradient-to-r from-green-300/80 via-green-200/85 to-emerald-100/90 px-2.5 py-0.5 rounded-md"
                  inView
                />
                <HighlightText
                  text="for our planet"
                  delay={250}
                  className="bg-gradient-to-r from-green-300/80 via-green-200/85 to-emerald-100/90 px-2.5 py-0.5 rounded-md"
                  inView
                />
              </h2>

              <div className="overflow-hidden rounded-2xl shadow-md flex-1 min-h-[240px]">
                <img
                  src={NEIGHBOURHOOD_MAIN.src}
                  alt={NEIGHBOURHOOD_MAIN.description}
                  width={1536}
                  height={1024}
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                />
              </div>

              <p className="mt-3 text-sm sm:text-[15px] font-bold text-gray-800 leading-snug shrink-0">
                {NEIGHBOURHOOD_MAIN.description}
              </p>
            </div>

            {/* Right: 3 Small Stacked Image Containers with Bold Descriptions, matching start & height */}
            <div className="mobile-neighborhood-cards grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 lg:grid-rows-3 gap-4 h-full min-h-0">
              {NEIGHBOURHOOD_SIDE_IMAGES.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col min-h-0 h-full"
                >
                  <div className="overflow-hidden rounded-2xl shadow-sm bg-gray-100 h-36 sm:h-32 lg:h-auto lg:flex-1 min-h-0">
                    <img
                      src={item.src}
                      alt={item.description}
                      width={450}
                      height={443}
                      className={`h-full w-full object-cover ${item.imageClass}`}
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-2 text-xs sm:text-[13px] font-bold text-gray-800 leading-snug shrink-0">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 6. FROM YOUR DOORSTEP TO A BETTER TOMORROW ================= */}
        <section className="mobile-doorstep-section bg-gradient-to-b from-[#EAF7EC] via-[#E1F4E5] to-[#F3FAF4] py-16 sm:py-20 scroll-reveal">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h2 className="text-center text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
              From your doorstep
              <br />
              to a better tomorrow
            </h2>

            <div className="mobile-doorstep-carousel mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {DOORSTEP_FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-3xl bg-white shadow-md border border-green-100/80 overflow-hidden flex flex-col min-h-[380px] lg:min-h-[420px] hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="h-52 sm:h-56 lg:h-60 w-full overflow-hidden bg-gray-50 shrink-0">
                    <img
                      src={feature.image}
                      alt={feature.alt}
                      width={1536}
                      height={1024}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-5 sm:p-6 flex flex-col flex-1">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* App Download Bar (Google Play & App Store) */}
            <div className="mt-10 mx-auto max-w-3xl rounded-2xl bg-white px-5 py-4 sm:px-7 sm:py-5 shadow-sm border border-green-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B7A3B] text-white">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm sm:text-base font-bold text-gray-900">
                    Track pickups on the Scrapiz App
                  </p>
                  <p className="text-xs text-gray-500">
                    Real-time rate updates, instant payouts, and easy scheduling.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <a
                  href="https://play.google.com/store/apps/details?id=com.scrapiz.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex hover:scale-105 transition-transform duration-200"
                >
                  <img
                    src={googlePlay}
                    alt="Get it on Google Play"
                    className="h-11 sm:h-12 w-auto object-contain"
                    loading="lazy"
                  />
                </a>
                <a
                  href="https://apps.apple.com/in/app/scrapiz-sell-scrap-online/id6756441850"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex hover:scale-105 transition-transform duration-200"
                >
                  <img
                    src={appStore}
                    alt="Download on the App Store"
                    className="h-11 sm:h-12 w-auto object-contain"
                    loading="lazy"
                  />
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>

      {landingCart.length > 0 && (
        <div id="pickup-basket" className="mobile-pickup-bar marketplace-landing-basket">
          <p>{landingCart.length} {landingCart.length === 1 ? "item" : "items"} selected for pickup</p>
          <button type="button" onClick={() => navigate("/marketplace/checkout/review")}>View Basket <ArrowRight className="h-4 w-4" /></button>
        </div>
      )}

      {/* Big Out-of-Area Toast Modal with Email Subscription */}
      <AnimatePresence>
        {outOfAreaModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOutOfAreaModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="out-of-area-title"
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-gray-100"
            >
              <button
                type="button"
                onClick={() => setOutOfAreaModalOpen(false)}
                aria-label="Close service area notice"
                className="absolute top-4 right-4 rounded-full p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1 text-xs font-semibold text-amber-800">
                <MapPinOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {locationState.detectedPlace
                    ? `Detected: ${locationState.detectedPlace}`
                    : "Outside Service Zone"}
                </span>
              </div>

              <h3
                id="out-of-area-title"
                className="mt-4 text-2xl sm:text-3xl font-bold text-gray-900 leading-tight"
              >
                Sorry, we are not available in your area
              </h3>

              <p className="mt-2.5 text-sm sm:text-base text-gray-600 leading-relaxed">
                Scrapiz Marketplace doorstep pickup currently operates in{" "}
                <strong className="text-gray-900">Mumbai</strong> and{" "}
                <strong className="text-gray-900">Thane</strong> districts.
              </p>

              <div className="mt-6 rounded-2xl bg-[#F4FBF5] border border-green-100 p-4 sm:p-5">
                <p className="text-sm sm:text-base font-semibold text-gray-900">
                  Subscribe us to let you know when we will be at your place.
                </p>

                {notifySubmittedEmail ? (
                  <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-white border border-green-200 px-4 py-3 text-sm text-[#1B4332]">
                    <CheckCircle2
                      className="w-5 h-5 text-[#0B7A3B] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      Subscribed <strong>{notifySubmittedEmail}</strong>!
                      We&apos;ll notify you as soon as Scrapiz arrives in your
                      area.
                    </span>
                  </div>
                ) : (
                  <form
                    onSubmit={handleNotifySubmit}
                    noValidate
                    className="mt-3 flex flex-col sm:flex-row gap-2.5"
                  >
                    <div className="relative flex-1 min-w-0">
                      <Mail
                        className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="email"
                        value={notifyEmail}
                        onChange={(e) => {
                          setNotifyEmail(e.target.value);
                          if (notifyError) setNotifyError("");
                        }}
                        placeholder="Enter your email address"
                        aria-label="Email address for launch updates"
                        className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#0B7A3B] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#0B7A3B] hover:bg-[#096330] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors shrink-0"
                    >
                      Notify Me
                    </button>
                  </form>
                )}

                {notifyError && (
                  <p className="mt-2 text-xs font-medium text-red-600">
                    {notifyError}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={requestLocationCheck}
                  className="text-xs sm:text-sm font-semibold text-[#0B7A3B] hover:underline"
                >
                  Re-check my location
                </button>
                <button
                  type="button"
                  onClick={() => setOutOfAreaModalOpen(false)}
                  className="rounded-xl border border-gray-200 bg-white hover:bg-gray-50 px-4 py-2 text-xs sm:text-sm font-semibold text-gray-700 transition-colors"
                >
                  Continue Browsing
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
