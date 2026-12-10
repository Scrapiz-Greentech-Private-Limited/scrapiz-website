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
  Scale,
  Search,
  Zap,
} from "lucide-react";
import useScrollReveal from "../hooks/useScrollReveal";
import { addPickupItem, removePickupItem } from "../utils/pickupBasket";
import { usePickupStore } from "../store/pickupStore";

import vehicleBanner from "../assets/vehicle_banner.webp";
import carImage from "../assets/vehicle_car.webp";
import bikeImage from "../assets/vehicle_bike.webp";
import scooterImage from "../assets/vehicle_scooter.webp";
import lcvImage from "../assets/vehicle_lcv.webp";
import autoImage from "../assets/vehicle_auto.webp";
import busImage from "../assets/vehicle_bus.webp";
import tractorImage from "../assets/vehicle_tractor.webp";
import vanImage from "../assets/vehicle_van.webp";

const CATEGORIES = [
  "All Categories",
  "Cars",
  "Two Wheelers",
  "Commercial Vehicles",
  "Three Wheelers",
  "Agricultural Vehicles",
];

const PRICE_FILTERS = [
  { value: "all", label: "All Prices" },
  { value: "under-25000", label: "Under ₹25,000 / unit" },
  { value: "25000-100000", label: "₹25,000 - ₹1,00,000 / unit" },
  { value: "100000-plus", label: "₹1,00,000+ / unit" },
];

export const VEHICLE_PRODUCTS = [
  {
    id: "car-scrap",
    name: "Car Scrap",
    description: "Old, damaged or end-of-life cars (all brands).",
    category: "Cars",
    image: carImage,
    alt: "Silver compact car ready for vehicle scrapping",
    price: "₹15,000 - ₹35,000 / unit",
    minPrice: 15000,
    maxPrice: 35000,
  },
  {
    id: "bike-scrap",
    name: "Old Bike Scrap",
    description: "Old, non-working or end-of-life motorcycles.",
    category: "Two Wheelers",
    image: bikeImage,
    alt: "Black commuter motorcycle ready for vehicle scrapping",
    price: "₹2,000 - ₹2,500 / unit",
    minPrice: 2000,
    maxPrice: 2500,
  },
  {
    id: "scooter-scrap",
    name: "Scooter Scrap",
    description: "Old or damaged scooters (all brands).",
    category: "Two Wheelers",
    image: scooterImage,
    alt: "Pearl white scooter ready for vehicle scrapping",
    price: "₹2,000 / unit",
    minPrice: 2000,
    maxPrice: 2000,
  },
  {
    id: "light-commercial-vehicle",
    name: "Light Commercial Vehicle",
    description: "Pickups, mini trucks and small commercial vehicles.",
    category: "Commercial Vehicles",
    image: lcvImage,
    alt: "Compact white light commercial pickup truck",
    price: "₹25,000 - ₹60,000+ / unit",
    minPrice: 25000,
    maxPrice: 60000,
  },
  {
    id: "auto-scrap",
    name: "Auto Scrap",
    description: "Old, non-working or damaged auto rickshaws.",
    category: "Three Wheelers",
    image: autoImage,
    alt: "Green and yellow auto rickshaw ready for vehicle scrapping",
    price: "₹15,000 - ₹60,000+ / unit",
    minPrice: 15000,
    maxPrice: 60000,
  },
  {
    id: "bus-scrap",
    name: "Bus Scrap",
    description: "Old or end-of-life buses of all sizes.",
    category: "Commercial Vehicles",
    image: busImage,
    alt: "White city bus ready for vehicle scrapping",
    price: "₹1,80,000 - ₹5,40,000 / unit",
    minPrice: 180000,
    maxPrice: 540000,
  },
  {
    id: "tractor-scrap",
    name: "Tractor Scrap",
    description: "Old, unused or non-working tractors.",
    category: "Agricultural Vehicles",
    image: tractorImage,
    alt: "Red agricultural tractor ready for vehicle scrapping",
    price: "₹45,000 - ₹1,15,000 / unit",
    minPrice: 45000,
    maxPrice: 115000,
  },
  {
    id: "van-scrap",
    name: "Van Scrap",
    description: "Old or damaged passenger and cargo vans.",
    category: "Commercial Vehicles",
    image: vanImage,
    alt: "White cargo van ready for vehicle scrapping",
    price: "₹25,000 - ₹70,000 / unit",
    minPrice: 25000,
    maxPrice: 70000,
  },
];

const HOW_IT_WORKS = [
  { label: "Book a free pickup", Icon: CalendarDays },
  { label: "On-site digital weighing", Icon: Scale },
  { label: "Get instant payment", Icon: Zap },
];

export default function VehicleMarketplace() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [priceFilter, setPriceFilter] = useState("all");
  const allBasketItems = usePickupStore((state) => state.items);
  const pickupItems = allBasketItems.filter((item) => item.category === "vehicles");
  const pickupCart = pickupItems.map((item) => item.name);
  useScrollReveal(pickupCart);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return VEHICLE_PRODUCTS.filter((product) => {
      if (selectedCategory !== "All Categories" && product.category !== selectedCategory) {
        return false;
      }
      if (query && !`${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query)) {
        return false;
      }
      if (priceFilter === "under-25000" && product.maxPrice > 25000) return false;
      if (priceFilter === "25000-100000" && (product.maxPrice < 25000 || product.minPrice > 100000)) return false;
      if (priceFilter === "100000-plus" && product.maxPrice < 100000) return false;
      return true;
    });
  }, [searchQuery, selectedCategory, priceFilter]);

  const togglePickupItem = (product) => {
    const existing = pickupItems.find((item) => item.id === product.id);
    if (existing) removePickupItem(existing.itemId);
    else addPickupItem({ ...product, routeCategory: "vehicles", categoryTitle: "Vehicle Scrap", unit: "vehicle" });
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All Categories");
    setPriceFilter("all");
  };

  return (
    <>
      <Helmet>
        <title>Vehicle Scrapping Rates | Scrapiz Marketplace Mumbai</title>
        <meta
          name="description"
          content="Scrap cars, bikes, scooters, commercial vehicles, auto rickshaws, buses, tractors and vans in Mumbai with free pickup and fair value."
        />
        <link rel="canonical" href="https://www.scrapiz.in/marketplace/vehicles" />
      </Helmet>

      <div className="vehicle-marketplace-page overflow-x-hidden bg-white text-gray-900">
        <div className="border-b border-gray-100 bg-white pt-14 md:pt-24">
          <nav
            aria-label="Breadcrumb"
            className="marketplace-breadcrumb mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-2 text-xs text-gray-500 sm:px-6 sm:py-3 sm:text-sm"
          >
            <Link to="/" className="transition-colors hover:text-[#0B7A3B]">Home</Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400" aria-hidden="true" />
            <Link to="/marketplace" className="transition-colors hover:text-[#0B7A3B]">Marketplace</Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-gray-400" aria-hidden="true" />
            <span className="font-semibold text-gray-900">Vehicle Scrapping</span>
          </nav>
        </div>

        <section aria-label="Vehicle Scrapping Banner" className="w-full pt-2 sm:pt-4 scroll-reveal">
          <div className="vehicle-hero relative isolate w-full overflow-hidden">
            <img
              src={vehicleBanner}
              alt="A car, motorcycle and scooter parked outside a home, with open space for vehicle scrapping information"
              width={2172}
              height={724}
              className="vehicle-hero-image block h-auto w-full"
              loading="eager"
            />
            <div className="vehicle-hero-copy absolute left-[5.2%] top-1/2 z-10 w-[37%] max-w-[620px] -translate-y-1/2">
              <span className="inline-flex rounded-full bg-[#DDEFE0] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.045em] text-[#123D27] sm:text-xs">
                Vehicle Scrapping
              </span>
              <h1 className="mt-3 max-w-[600px] text-[clamp(2rem,4.1vw,3.5rem)] font-extrabold leading-[0.99] tracking-[-0.045em] text-[#064B2C]">
                Give your old vehicle a cleaner, greener life.
              </h1>
              <p className="mt-3 max-w-[420px] text-sm leading-[1.48] text-[#17251D] sm:mt-4 sm:text-base lg:text-[17px]">
                Arrange doorstep pickup for end-of-life cars, bikes, scooters and commercial vehicles. Get a fair value, careful handling and instant payment.
              </p>
              <button
                type="button"
                onClick={() => navigate("/marketplace/checkout/review")}
                className="mt-4 inline-flex min-h-[48px] items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#087A42] to-[#04572F] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(4,87,47,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#076B39] hover:to-[#034A28] hover:shadow-[0_12px_24px_rgba(4,87,47,0.28)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0B7A3B]/25 sm:text-base"
              >
                <span>Schedule Pickup</span>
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
                placeholder="Search vehicles (e.g., car, bike, scooter, truck...)"
                aria-label="Search vehicle scrap items"
                className="w-full min-w-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
              />
            </div>

            <div className="marketplace-filter-options grid grid-cols-1 items-center gap-3 sm:grid-cols-2 lg:flex">
              <div className="flex flex-col sm:min-w-[190px]">
                <label htmlFor="vehicle-category-filter" className="sr-only">Category</label>
                <select
                  id="vehicle-category-filter"
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  className="cursor-pointer rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:border-[#0B7A3B] focus:outline-none"
                >
                  {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                </select>
              </div>
              <div className="flex flex-col sm:min-w-[190px]">
                <label htmlFor="vehicle-price-filter" className="sr-only">Price Range</label>
                <select
                  id="vehicle-price-filter"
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
              <span>Prices are indicative and may vary by vehicle condition.</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 scroll-reveal">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
              <p className="text-base font-semibold text-gray-800">No matching vehicle scrap items found.</p>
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
                      <Link to={`/marketplace/vehicles/${product.id}`} aria-label={`View ${product.name} pickup details`} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A3B]">
                      <div className="marketplace-product-image flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#F7F8F7]">
                        <img src={product.image} alt={product.alt} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]" loading="lazy" />
                      </div>
                      <h2 className="mt-4 text-base font-bold leading-snug text-gray-900 sm:text-lg">{product.name}</h2>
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
                <p className="text-sm font-bold sm:text-base">{pickupCart.length} {pickupCart.length === 1 ? "vehicle" : "vehicles"} selected for pickup</p>
                <p className="mt-0.5 text-xs text-green-100">{pickupCart.join(" · ")}</p>
              </div>
              <button type="button" onClick={() => navigate("/marketplace/checkout/review")} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0B7A3B] shadow-sm transition-colors hover:bg-green-50">
                <span>View Basket</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>

        <section aria-labelledby="vehicle-how-heading" className="marketplace-process-band bg-[#EEF8EF] scroll-reveal">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between md:py-8">
            <h2 id="vehicle-how-heading" className="max-w-xs text-xl font-extrabold leading-tight text-[#123D27] sm:text-2xl">
              How Scrapiz Vehicle Scrapping Works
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
