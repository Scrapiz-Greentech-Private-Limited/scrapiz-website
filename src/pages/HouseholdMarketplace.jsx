import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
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

import householdBanner from "../assets/household_banner.webp";
import newspaperImage from "../assets/newspaper_product_2.png";
import officePaperImage from "../assets/office_paper.webp";
import cardboardImage from "../assets/cardboard_scrap.webp";
import mixedPaperImage from "../assets/mixed_paper.webp";
import hardPlasticImage from "../assets/hard_plastic.webp";
import packagingPlasticImage from "../assets/packaging_plastic.webp";

const CATEGORIES = ["All Categories", "Paper", "Plastic"];
const PRICE_FILTERS = [
  { value: "all", label: "All Prices" },
  { value: "under-8", label: "Under ₹8 / kg" },
  { value: "8-15", label: "₹8 - ₹15 / kg" },
  { value: "15-plus", label: "₹15+ / kg" },
];

export const PRODUCTS = [
  {
    id: "newspaper",
    name: "Newspaper",
    description: "Old newspapers, magazines and periodicals.",
    category: "Paper",
    image: newspaperImage,
    alt: "A neatly tied stack of old newspapers ready for doorstep pickup",
    price: "₹8 – ₹18 / kg",
    minPrice: 8,
    maxPrice: 18,
    imagePosition: "center",
    imageZoom: 1,
    imageOrigin: "center",
  },
  {
    id: "office-paper",
    name: "Office Paper",
    description: "A4 sheets, notebooks, printouts (all paper types).",
    category: "Paper",
    image: officePaperImage,
    alt: "Sorted office paper and sheets ready for pickup",
    price: "₹6 – ₹15 / kg",
    minPrice: 6,
    maxPrice: 15,
    imagePosition: "center",
    imageZoom: 1,
    imageOrigin: "center",
  },
  {
    id: "cardboard",
    name: "Cardboard",
    description: "Corrugated boxes, cartons and packaging boards.",
    category: "Paper",
    image: cardboardImage,
    alt: "A stack of flattened corrugated cardboard sheets",
    price: "₹5 – ₹12 / kg",
    minPrice: 5,
    maxPrice: 12,
    imagePosition: "center",
    imageZoom: 1,
    imageOrigin: "center",
  },
  {
    id: "mixed-paper",
    name: "Mixed Paper",
    description: "Books, notebooks, envelopes and cartons (non-laminated).",
    category: "Paper",
    image: mixedPaperImage,
    alt: "Sorted books, notebooks, envelopes and mixed paper",
    price: "₹4 – ₹10 / kg",
    minPrice: 4,
    maxPrice: 10,
    imagePosition: "center",
    imageZoom: 1,
    imageOrigin: "center",
  },
  {
    id: "hard-plastic",
    name: "Hard Plastic",
    description: "Buckets, containers, chairs and other rigid plastics (HDPE/PP).",
    category: "Plastic",
    image: hardPlasticImage,
    alt: "Reusable rigid plastic containers ready for pickup",
    price: "₹10 – ₹20 / kg",
    minPrice: 10,
    maxPrice: 20,
    imagePosition: "center",
    imageZoom: 1,
    imageOrigin: "center",
  },
  {
    id: "packaging-plastic",
    name: "Packaging Plastic",
    description: "Food containers, takeaway boxes and packaging plastics.",
    category: "Plastic",
    image: packagingPlasticImage,
    alt: "Clear food containers and takeaway packaging ready for pickup",
    price: "₹8 – ₹16 / kg",
    minPrice: 8,
    maxPrice: 16,
    imagePosition: "center",
    imageZoom: 1,
    imageOrigin: "center",
  },
];

const HOW_IT_WORKS = [
  { label: "Book a free pickup", Icon: CalendarDays },
  { label: "On-site digital weighing", Icon: Scale },
  { label: "Get instant payment", Icon: Zap },
];

export default function HouseholdMarketplace() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [priceFilter, setPriceFilter] = useState("all");
  const allBasketItems = usePickupStore((state) => state.items);
  const pickupItems = allBasketItems.filter((item) => item.category === "household");
  const pickupCart = pickupItems.map((item) => item.optionLabel ? `${item.name} (${item.optionLabel})` : item.name);
  useScrollReveal(pickupCart);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      if (selectedCategory !== "All Categories" && product.category !== selectedCategory) {
        return false;
      }
      if (query && !`${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query)) {
        return false;
      }
      if (priceFilter === "under-8" && product.minPrice >= 8) return false;
      if (priceFilter === "8-15" && (product.maxPrice < 8 || product.minPrice > 15)) return false;
      if (priceFilter === "15-plus" && product.maxPrice < 15) return false;
      return true;
    });
  }, [searchQuery, selectedCategory, priceFilter]);

  const togglePickupItem = (product) => {
    const existing = pickupItems.find((item) => item.id === product.id);
    if (existing) removePickupItem(existing.itemId);
    else addPickupItem({ ...product, routeCategory: "household", categoryTitle: "Household Scrap", unit: "kg" });
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All Categories");
    setPriceFilter("all");
  };

  return (
    <>
      <Helmet>
        <title>Household Scrap Rates | Scrapiz Marketplace Mumbai</title>
        <meta
          name="description"
          content="Sell newspapers, office paper, cardboard, mixed paper and household plastics in Mumbai with free doorstep pickup and instant payment."
        />
        <link rel="canonical" href="https://www.scrapiz.in/marketplace/household" />
      </Helmet>

      <div className="household-marketplace-page overflow-x-hidden bg-white text-gray-900">
        <div className="border-b border-gray-100 bg-white pt-14 md:pt-24">
          <nav
            aria-label="Breadcrumb"
            className="marketplace-breadcrumb mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-2 text-xs text-gray-500 sm:px-6 sm:py-3 sm:text-sm"
          >
            <Link to="/" className="transition-colors hover:text-[#0B7A3B]">Home</Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400" aria-hidden="true" />
            <Link to="/marketplace" className="transition-colors hover:text-[#0B7A3B]">Marketplace</Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400" aria-hidden="true" />
            <span className="font-semibold text-gray-900">Household Scrap</span>
          </nav>
        </div>

        <section aria-label="Household Scrap Banner" className="w-full pt-2 sm:pt-4 scroll-reveal">
          <div className="household-hero relative isolate w-full overflow-hidden">
            <img
              src={householdBanner}
              alt="Bright living room with sorted newspaper, cardboard and clean household plastic sorted for pickup"
              width={2172}
              height={724}
              className="household-hero-image block h-auto w-full"
              loading="eager"
            />
            <div className="household-hero-copy absolute left-[5.2%] top-1/2 z-10 w-[35%] max-w-[570px] -translate-y-1/2">
              <span className="inline-flex rounded-full bg-[#DDEFE0] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.045em] text-[#123D27] sm:text-xs">
                Household Scrap
              </span>
              <h1 className="mt-3 max-w-[560px] text-[clamp(2rem,4.1vw,3.5rem)] font-extrabold leading-[0.99] tracking-[-0.045em] text-[#064B2C]">
                Turn everyday waste into something better.
              </h1>
              <p className="mt-3 max-w-[470px] text-sm leading-[1.48] text-[#17251D] sm:mt-4 sm:text-base lg:text-[17px]">
                Schedule a doorstep pickup for paper, cardboard, plastic and other household items. Declutter your home, earn value, and help keep Mumbai cleaner.
              </p>
              <button
                type="button"
                onClick={() => navigate("/marketplace/checkout/review")}
                className="mt-4 inline-flex min-h-[48px] items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#087A42] to-[#04572F] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(4,87,47,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#076B39] hover:to-[#034A28] hover:shadow-[0_12px_24px_rgba(4,87,47,0.28)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0B7A3B]/25 sm:text-base"
              >
                <span>Schedule a Free Pickup</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8">
          <div className="marketplace-filter-panel flex flex-col items-stretch gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 transition-colors focus-within:border-[#0B7A3B] focus-within:bg-white">
              <Search className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search items (e.g., newspapers, cardboard, plastic...)"
                aria-label="Search household scrap items"
                className="w-full min-w-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />
            </div>

            <div className="marketplace-filter-options grid grid-cols-1 items-center gap-3 sm:grid-cols-2 lg:flex">
              <div className="flex flex-col sm:min-w-[190px]">
                <label htmlFor="household-category-filter" className="sr-only">Category</label>
                <select
                  id="household-category-filter"
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  className="cursor-pointer rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:border-[#0B7A3B] focus:outline-none"
                >
                  {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                </select>
              </div>
              <div className="flex flex-col sm:min-w-[170px]">
                <label htmlFor="household-price-filter" className="sr-only">Price Range</label>
                <select
                  id="household-price-filter"
                  aria-label="Filter by price"
                  value={priceFilter}
                  onChange={(event) => setPriceFilter(event.target.value)}
                  className="cursor-pointer rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:border-[#0B7A3B] focus:outline-none"
                >
                  {PRICE_FILTERS.map((filter) => <option key={filter.value} value={filter.value}>{filter.label}</option>)}
                </select>
              </div>
            </div>

            <div className="marketplace-price-note inline-flex shrink-0 items-center gap-2 rounded-xl border border-green-200/70 bg-[#EAF7EC] px-3.5 py-2.5 text-xs font-medium text-[#1B4332]">
              <Info className="h-4 w-4 shrink-0 text-[#0B7A3B]" aria-hidden="true" />
              <span>Prices are indicative and may vary by condition.</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 scroll-reveal">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
              <p className="text-base font-semibold text-gray-800">No matching household scrap items found.</p>
              <p className="mt-1 text-sm text-gray-500">Try another search or clear your filters.</p>
              <button type="button" onClick={clearFilters} className="mt-4 rounded-xl bg-[#0B7A3B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#096330]">Reset Filters</button>
            </div>
          ) : (
            <div className="marketplace-product-grid grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {filteredProducts.map((product) => {
                const isAdded = pickupCart.includes(product.name);
                return (
                  <article key={product.id} className="marketplace-product-card scroll-reveal group flex flex-col justify-between rounded-2xl border border-gray-200/90 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md">
                    <div>
                      <Link to={`/marketplace/household/${product.id}`} aria-label={`View ${product.name} pickup details`} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A3B]">
                      <div className="marketplace-product-image flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#F7F8F7] p-4">
                        <img
                          src={product.image}
                          alt={product.alt}
                          style={{ objectPosition: product.imagePosition, transform: `scale(${product.imageZoom})`, transformOrigin: product.imageOrigin }}
                          className="h-full w-full object-cover transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                      <h2 className="mt-4 text-base font-bold leading-snug text-gray-900 transition-colors hover:text-[#0B7A3B] sm:text-lg">{product.name}</h2>
                      </Link>
                      <p className="mt-1 min-h-[2.5rem] text-xs leading-relaxed text-gray-500 sm:text-sm">{product.description}</p>
                    </div>
                    <div className="mt-4 border-t border-gray-100 pt-3">
                      <p className="text-sm font-bold text-[#064B2C] sm:text-base">{product.price}</p>
                      <button
                        type="button"
                        onClick={() => togglePickupItem(product)}
                        aria-pressed={isAdded}
                        className={`mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${isAdded ? "border-[#0B7A3B] bg-[#0B7A3B] text-white shadow-sm" : "border-[#0B7A3B]/40 bg-white text-[#0B7A3B] hover:border-[#0B7A3B] hover:bg-[#EAF7EC]"}`}
                      >
                        {isAdded ? <><Check className="h-4 w-4" aria-hidden="true" /><span>Added to Pickup</span></> : <><Plus className="h-4 w-4" aria-hidden="true" /><span>Add to Pickup</span></>}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {pickupCart.length > 0 && (
            <div id="pickup-basket" className="mobile-pickup-bar mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl bg-[#0B7A3B] p-4 text-white shadow-lg sm:flex-row sm:px-6 sm:py-4">
              <div className="text-center sm:text-left">
                <p className="text-sm font-bold sm:text-base">{pickupCart.length} {pickupCart.length === 1 ? "item" : "items"} selected for pickup</p>
                <p className="mt-0.5 text-xs text-green-100">{pickupCart.join(" · ")}</p>
              </div>
              <button type="button" onClick={() => navigate("/marketplace/checkout/review")} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0B7A3B] shadow-sm transition-colors hover:bg-green-50">
                <span>View Basket</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>

        <section aria-labelledby="household-how-heading" className="marketplace-process-band bg-[#EEF8EF] scroll-reveal">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between md:py-8">
            <h2 id="household-how-heading" className="max-w-xs text-xl font-extrabold leading-tight text-[#123D27] sm:text-2xl">
              How Scrapiz Handles Household Items
            </h2>
            <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:max-w-[760px]">
              {HOW_IT_WORKS.map(({ label, Icon }, index) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#087A42] text-white sm:h-12 sm:w-12">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </span>
                  <span className="max-w-[150px] text-sm font-semibold leading-snug text-gray-900 sm:text-base">{label}</span>
                  {index < HOW_IT_WORKS.length - 1 && <ArrowRight className="ml-1 hidden h-5 w-5 shrink-0 text-[#426D55] md:block" aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

    </>
  );
}

