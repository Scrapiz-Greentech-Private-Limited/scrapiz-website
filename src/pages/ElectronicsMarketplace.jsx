import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CalendarDays,
  ChevronRight,
  Info,
  Plus,
  Search,
  Scale,
  Zap,
} from "lucide-react";
import useScrollReveal from "../hooks/useScrollReveal";
import { addPickupItem, removePickupItem } from "../utils/pickupBasket";
import { usePickupStore } from "../store/pickupStore";

import ewasteBanner from "../assets/markertplace_ewaste_banner.png";
import electronicsMobileProducts from "../assets/electronics_mobile_products.webp";
import frontLoadWashingMachine from "../assets/front_load_washing_machine.png";
import microwaveOvenProduct from "../assets/microwava_oven_product.png";
import refrigeratorProduct from "../assets/refrigerator_product.png";
import splitAcImg from "../assets/Split_ac.png";
import windowAcImg from "../assets/window_ac.png";
import desktopCpuImg from "../assets/desktop_cpu.png";
import laptopProduct from "../assets/laptop_product.png";
import ceilingFanImg from "../assets/cieling_fan.png";
import inverterImg from "../assets/inverter.png";
import printerImg from "../assets/printer.png";
import motorsImg from "../assets/motors.png";

const CATEGORY_OPTIONS = [
  "All Categories",
  "Large Appliances",
  "Small Appliances",
  "Computers & IT",
  "Batteries & Power",
  "Motors & Industrial",
];

const PRICE_FILTERS = [
  { value: "all", label: "All Prices" },
  { value: "under-500", label: "Under ₹500" },
  { value: "500-3000", label: "₹500 – ₹3,000" },
  { value: "3000-plus", label: "₹3,000+" },
];

export const ELECTRONICS_PRODUCTS = [
  {
    id: "washing-machine-front-load",
    name: "Washing Machine (Front Load)",
    description: "Old or non-working front-load washing machines.",
    category: "Large Appliances",
    image: frontLoadWashingMachine,
    alt: "Front load washing machine scrap",
    priceDisplay: "₹500 – ₹1,000 / piece",
    minPrice: 500,
    maxPrice: 1000,
  },
  {
    id: "microwave-oven",
    name: "Microwave Oven",
    description: "All brands (working or non-working).",
    category: "Small Appliances",
    image: microwaveOvenProduct,
    alt: "Microwave oven e-waste scrap",
    priceDisplay: "₹20 – ₹22 / kg",
    minPrice: 20,
    maxPrice: 22,
  },
  {
    id: "refrigerator",
    name: "Refrigerator",
    description: "Single or double door, all conditions.",
    category: "Large Appliances",
    image: refrigeratorProduct,
    alt: "Refrigerator scrap",
    priceDisplay: "₹800 – ₹2,500 / piece",
    minPrice: 800,
    maxPrice: 2500,
  },
  {
    id: "split-ac",
    name: "Split AC",
    description: "Indoor + outdoor unit (working or non-working).",
    category: "Large Appliances",
    image: splitAcImg,
    alt: "Split AC indoor and outdoor units",
    options: [
      { label: "1 Ton", priceDisplay: "₹4,000 – ₹5,000 / set", minPrice: 4000, maxPrice: 5000 },
      { label: "1.5 Ton", priceDisplay: "₹5,000 – ₹6,000 / set", minPrice: 5000, maxPrice: 6000 },
      { label: "2 Ton", priceDisplay: "₹6,000 – ₹7,000 / set", minPrice: 6000, maxPrice: 7000 },
    ],
  },
  {
    id: "window-ac",
    name: "Window AC",
    description: "All brands (working or non-working).",
    category: "Large Appliances",
    image: windowAcImg,
    alt: "Window air conditioner scrap",
    options: [
      { label: "1 Ton", priceDisplay: "₹3,000 – ₹3,500 / piece", minPrice: 3000, maxPrice: 3500 },
    ],
  },
  {
    id: "computer",
    name: "Computer",
    description: "Old or outdated desktop CPUs (all brands).",
    category: "Computers & IT",
    image: desktopCpuImg,
    alt: "Desktop computer CPU tower scrap",
    priceDisplay: "₹500 – ₹1,000 / piece",
    minPrice: 500,
    maxPrice: 1000,
  },
  {
    id: "laptop",
    name: "Laptop",
    description: "Any brand, working or non-working.",
    category: "Computers & IT",
    image: laptopProduct,
    alt: "Used laptop e-waste scrap",
    priceDisplay: "₹1,500 – ₹3,000 / piece",
    minPrice: 1500,
    maxPrice: 3000,
  },
  {
    id: "ceiling-fan",
    name: "Ceiling Fan",
    description: "Old, unused or non-working fans (all brands).",
    category: "Small Appliances",
    image: ceilingFanImg,
    alt: "Ceiling fan scrap",
    priceDisplay: "₹200 – ₹300 / piece",
    minPrice: 200,
    maxPrice: 300,
  },
  {
    id: "battery-inverter",
    name: "Battery / Inverter",
    description: "Lead-acid batteries (inverter/UPS, all brands).",
    category: "Batteries & Power",
    image: inverterImg,
    alt: "Inverter tubular battery scrap",
    priceDisplay: "₹1,500 – ₹4,500 / piece",
    minPrice: 1500,
    maxPrice: 4500,
  },
  {
    id: "printer",
    name: "Printer",
    description: "Inkjet, laser, or office multi-function printers.",
    category: "Computers & IT",
    image: printerImg,
    alt: "Office and home printer e-waste",
    priceDisplay: "₹20 – ₹25 / kg",
    minPrice: 20,
    maxPrice: 25,
  },
  {
    id: "motors",
    name: "Motors",
    description: "Electric, water pump, and industrial copper-wound motors.",
    category: "Motors & Industrial",
    image: motorsImg,
    alt: "Electric and water pump motors scrap",
    priceDisplay: "₹45 – ₹75 / kg",
    minPrice: 45,
    maxPrice: 75,
  },
];

export default function ElectronicsMarketplace() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [priceFilter, setPriceFilter] = useState("all");
  const [selectedTonnages, setSelectedTonnages] = useState({
    "split-ac": "1 Ton",
    "window-ac": "1 Ton",
  });
  const allBasketItems = usePickupStore((state) => state.items);
  const electronicsItems = allBasketItems.filter((item) => item.category === "electronics");
  const pickupCart = electronicsItems.map((item) => item.optionLabel ? `${item.name} (${item.optionLabel})` : item.name);
  useScrollReveal(pickupCart);

  const getProductPricing = (product) => {
    if (!product.options) {
      return {
        priceDisplay: product.priceDisplay,
        minPrice: product.minPrice,
        maxPrice: product.maxPrice,
        activeOption: null,
      };
    }
    const chosenLabel =
      selectedTonnages[product.id] || product.options[0].label;
    const option =
      product.options.find((opt) => opt.label === chosenLabel) ||
      product.options[0];
    return {
      priceDisplay: option.priceDisplay,
      minPrice: option.minPrice,
      maxPrice: option.maxPrice,
      activeOption: option.label,
    };
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ELECTRONICS_PRODUCTS.filter((product) => {
      if (
        selectedCategory !== "All Categories" &&
        product.category !== selectedCategory
      ) {
        return false;
      }

      if (q) {
        const matchesText =
          product.name.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      const { minPrice, maxPrice } = getProductPricing(product);
      if (priceFilter === "under-500" && maxPrice >= 500) return false;
      if (priceFilter === "500-3000" && (maxPrice < 500 || minPrice > 3000)) {
        return false;
      }
      if (priceFilter === "3000-plus" && maxPrice < 3000) return false;

      return true;
    });
  }, [searchQuery, selectedCategory, priceFilter, selectedTonnages]);

  const getItemCartLabel = (product) => {
    const { activeOption } = getProductPricing(product);
    return activeOption ? `${product.name} (${activeOption})` : product.name;
  };

  const togglePickupItem = (product) => {
    const existing = electronicsItems.find((item) => item.id === product.id && (item.optionLabel || "") === (getProductPricing(product).activeOption || ""));
    if (existing) removePickupItem(existing.itemId);
    else {
      const pricing = getProductPricing(product);
      const option = product.options?.find((item) => item.label === pricing.activeOption) || null;
      addPickupItem({ ...product, routeCategory: "electronics", categoryTitle: "Electronic Scrap", unit: "piece", price: pricing.priceDisplay, minPrice: pricing.minPrice, maxPrice: pricing.maxPrice }, 1, option);
    }
  };

  const handleOptionSelect = (product, optionLabel) => {
    const oldOption = getProductPricing(product).activeOption || "";
    setSelectedTonnages((prev) => ({
      ...prev,
      [product.id]: optionLabel,
    }));
    const existing = electronicsItems.find((item) => item.id === product.id && (item.optionLabel || "") === oldOption);
    if (existing) {
      removePickupItem(existing.itemId);
      const option = product.options?.find((item) => item.label === optionLabel) || null;
      const pricing = option || getProductPricing(product);
      addPickupItem({ ...product, routeCategory: "electronics", categoryTitle: "Electronic Scrap", unit: "piece", price: pricing.priceDisplay, minPrice: pricing.minPrice, maxPrice: pricing.maxPrice }, existing.quantity, option, { openBasket: false });
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All Categories");
    setPriceFilter("all");
  };

  return (
    <>
      <Helmet>
        <title>
          Electronic Scrap &amp; E-Waste Rates | Scrapiz Marketplace Mumbai
        </title>
        <meta
          name="description"
          content="Sell old electronics, washing machines, refrigerators, Split AC, Window AC, laptops, computers, batteries, printers, and motors in Mumbai with free doorstep pickup and instant payment."
        />
        <link
          rel="canonical"
          href="https://www.scrapiz.in/marketplace/electronics"
        />
      </Helmet>

      <div className="electronics-marketplace-page bg-white text-gray-900 overflow-x-hidden">
        {/* ================= BREADCRUMB ================= */}
        <div className="border-b border-gray-100 bg-white pt-14 md:pt-24">
          <nav
            aria-label="Breadcrumb"
            className="marketplace-breadcrumb mx-auto max-w-7xl px-4 sm:px-6 py-2 sm:py-3 flex items-center gap-1.5 text-xs sm:text-sm text-gray-500"
          >
            <Link
              to="/"
              className="inline-flex items-center hover:text-[#0B7A3B] transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden="true" />
            <Link
              to="/marketplace"
              className="inline-flex items-center hover:text-[#0B7A3B] transition-colors"
            >
              Marketplace
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400 shrink-0" aria-hidden="true" />
            <span className="inline-flex items-center font-semibold text-gray-900">
              Electronic Scrap
            </span>
          </nav>
        </div>

        {/* ================= 1. FULL-WIDTH ELONGATED HERO BANNER ================= */}
        <section aria-label="Electronic Scrap Banner" className="w-full pt-2 sm:pt-4 scroll-reveal">
          <div className="electronics-mobile-hero md:hidden">
            <span className="electronics-mobile-badge">Electronic Scrap</span>
            <h1>Give old technology a new life.</h1>
            <p>Doorstep pickup for unused electronics and appliances. Fair prices, instant payment and careful weighing.</p>
            <div className="electronics-mobile-product-frame">
              <img src={electronicsMobileProducts} alt="Sorted computers, home appliances and electronics ready for pickup" />
            </div>
          </div>
          <div className="hidden w-full overflow-hidden md:block">
            <img
              src={ewasteBanner}
              alt="Electronics and home appliances available for doorstep pickup"
              width={2172}
              height={724}
              className="w-full h-auto block"
              loading="eager"
            />
          </div>
        </section>

        {/* ================= 2. SEARCH, CATEGORY SELECT & PRICE FILTER BAR ================= */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-3 sm:pt-8">
          <div className="marketplace-filter-panel rounded-2xl border border-gray-200 bg-white p-3 sm:p-4 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            {/* Search Box */}
            <div className="flex flex-1 min-w-0 items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 focus-within:border-[#0B7A3B] focus-within:bg-white transition-colors">
              <Search
                className="w-4 h-4 text-gray-400 shrink-0"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search items (e.g., washing machine, AC, laptop, motor...)"
                aria-label="Search electronics scrap items"
                className="w-full min-w-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />
            </div>

            {/* Category Selectbox + Price Filter */}
            <div className="marketplace-filter-options grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-3">
              <div className="flex flex-col sm:min-w-[190px]">
                <label
                  htmlFor="category-filter"
                  className="sr-only"
                >
                  Category
                </label>
                <select
                  id="category-filter"
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:border-[#0B7A3B] focus:outline-none cursor-pointer"
                >
                  {CATEGORY_OPTIONS.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col sm:min-w-[170px]">
                <label
                  htmlFor="price-filter"
                  className="sr-only"
                >
                  Price Range
                </label>
                <select
                  id="price-filter"
                  aria-label="Filter by price"
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:border-[#0B7A3B] focus:outline-none cursor-pointer"
                >
                  {PRICE_FILTERS.map((pf) => (
                    <option key={pf.value} value={pf.value}>
                      {pf.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Indicative Price Info Pill */}
            <div className="marketplace-price-note inline-flex items-center gap-2 rounded-xl bg-[#EAF7EC] border border-green-200/70 px-3.5 py-2.5 text-xs font-medium text-[#1B4332] shrink-0">
              <Info className="w-4 h-4 text-[#0B7A3B] shrink-0" aria-hidden="true" />
              <span>Prices are indicative and may vary by condition.</span>
            </div>
          </div>
        </section>

        {/* ================= 3. PRODUCTS GRID (4 PER ROW ON DESKTOP) ================= */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-10 scroll-reveal">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 py-14 px-6 text-center">
              <p className="text-base font-semibold text-gray-800">
                No matching electronics scrap items found.
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Try clearing your filters or searching another appliance.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#0B7A3B] hover:bg-[#096330] px-5 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="marketplace-product-grid grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {filteredProducts.map((product) => {
                const { priceDisplay, activeOption } =
                  getProductPricing(product);
                const cartLabel = getItemCartLabel(product);
                const isAdded = pickupCart.includes(cartLabel);

                return (
                  <div
                    key={product.id}
                    className="marketplace-product-card scroll-reveal group rounded-2xl border border-gray-200/90 bg-white p-4 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      {/* Clean Product Image Container */}
                      <Link to={`/marketplace/electronics/${product.id}`} aria-label={`View ${product.name} pickup details`} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A3B]">
                      <div className="marketplace-product-image aspect-[4/3] w-full rounded-xl bg-[#F7F8F7] p-4 flex items-center justify-center overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.alt}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>

                      {/* Title + Short Description */}
                      <h2 className="mt-4 text-base sm:text-lg font-bold text-gray-900 leading-snug">
                        {product.name}
                      </h2>
                      </Link>
                      <p className="mt-1 text-xs sm:text-sm text-gray-500 leading-relaxed min-h-[2.5rem]">
                        {product.description}
                      </p>

                      {/* Tonnage Options (Split AC: 1 Ton / 1.5 Ton / 2 Ton; Window AC: 1 Ton) */}
                      {product.options && (
                        <div
                          className="mt-2.5 flex flex-wrap gap-1.5"
                          role="group"
                          aria-label={`${product.name} tonnage options`}
                        >
                          {product.options.map((opt) => {
                            const isSelected = activeOption === opt.label;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() =>
                                  handleOptionSelect(product, opt.label)
                                }
                                aria-pressed={isSelected}
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                                  isSelected
                                    ? "bg-[#0B7A3B] text-white border-[#0B7A3B]"
                                    : "bg-gray-50 text-gray-700 border-gray-200 hover:border-[#0B7A3B]/60"
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Price + Add to Pickup Button */}
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <p className="text-sm sm:text-base font-bold text-gray-900">
                        {priceDisplay}
                      </p>

                      <button
                        type="button"
                        onClick={() => togglePickupItem(product)}
                        className={`mt-3 w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                          isAdded
                            ? "bg-[#0B7A3B] text-white border-[#0B7A3B] shadow-sm"
                            : "bg-white text-[#0B7A3B] border-[#0B7A3B]/40 hover:bg-[#EAF7EC] hover:border-[#0B7A3B]"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>Added to Pickup</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" aria-hidden="true" />
                            <span>Add to Pickup</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Selected Items Action Bar */}
          {pickupCart.length > 0 && (
            <div id="pickup-basket" className="mobile-pickup-bar mt-8 rounded-2xl bg-[#0B7A3B] text-white p-4 sm:px-6 sm:py-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-center sm:text-left">
                <p className="text-sm sm:text-base font-bold">
                  {pickupCart.length}{" "}
                  {pickupCart.length === 1 ? "item" : "items"} selected for
                  pickup
                </p>
                <p className="text-xs text-green-100 mt-0.5">
                  {pickupCart.join(" • ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("/marketplace/checkout/review")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-[#0B7A3B] hover:bg-green-50 px-5 py-2.5 text-sm font-bold shadow-sm transition-colors shrink-0"
              >
                <span>View Basket</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
        <section aria-labelledby="electronics-how-heading" className="marketplace-process-band bg-[#EEF8EF] scroll-reveal">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between md:py-7">
            <h2 id="electronics-how-heading" className="max-w-xs text-xl font-extrabold leading-tight text-[#123D27] sm:text-2xl">How Scrapiz Electronics Pickup Works</h2>
            <div className="marketplace-process-steps flex flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:max-w-[760px]">
              {[["Book a free pickup", CalendarDays], ["On-site digital weighing", Scale], ["Get instant payment", Zap]].map(([label, Icon], index) => (
                <div key={label} className="marketplace-process-step flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#087A42] text-white sm:h-12 sm:w-12"><Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" /></span>
                  <span className="max-w-[150px] text-sm font-semibold leading-snug text-gray-900 sm:text-base">{label}</span>
                  {index < 2 && <ArrowRight className="ml-1 hidden h-5 w-5 shrink-0 text-[#426D55] md:block" aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

    </>
  );
}
