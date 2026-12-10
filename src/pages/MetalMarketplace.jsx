import { useMemo, useState } from "react";
import { Helmet } from "react-helmet";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays, Check, ChevronRight, Info, Plus, Scale, Search, Zap } from "lucide-react";
import useScrollReveal from "../hooks/useScrollReveal";
import { addPickupItem, removePickupItem } from "../utils/pickupBasket";
import { usePickupStore } from "../store/pickupStore";
import metalBanner from "../assets/metal_banner.webp";
import bareCopperWire from "../assets/bare_copper_wire.webp";
import copperWires from "../assets/copper_wires.webp";
import insulatedCable from "../assets/insulated_copper_cable.webp";
import windingCable from "../assets/copper_winding_cable.webp";
import brassFittings from "../assets/brass_fittings.webp";
import bronzeUtensils from "../assets/bronze_utensils.webp";
import aluminiumSections from "../assets/aluminium_sections.webp";
import aluminiumCans from "../assets/aluminium_cans.webp";
import ironScrap from "../assets/iron_scrap.webp";
import mildSteel from "../assets/mild_steel.webp";
import stainlessSteel from "../assets/stainless_steel.webp";
import castIron from "../assets/cast_iron.webp";
import tinScrap from "../assets/tin_scrap.webp";
import zincScrap from "../assets/zinc_scrap.webp";
import bronzeScrap from "../assets/bronze_scrap.webp";
import leadNickel from "../assets/lead_nickel.webp";

const GROUPS = ["All Categories", "Copper & Wires", "Brass & Bronze", "Aluminium", "Iron & Steel", "Other Metals"];
export const PRODUCTS = [
  { name: "Bare Copper Wire", description: "Clean, uncoated copper wire (>97% purity).", category: "Copper & Wires", image: bareCopperWire, price: "₹1,100 - ₹1,400 / kg", low: 1100, high: 1400 },
  { name: "Copper Wires", description: "Copper pipes and tubes (AC, plumbing, industrial).", category: "Copper & Wires", image: copperWires, price: "₹950 - ₹1,300 / kg", low: 950, high: 1300 },
  { name: "Insulated Copper Cable", description: "Copper cables with PVC/XLPE insulation (any size).", category: "Copper & Wires", image: insulatedCable, price: "₹310 – ₹380 / kg", low: 310, high: 380 },
  { name: "Copper Winding Cable", description: "Enameled copper wire from motors, transformers, etc.", category: "Copper & Wires", image: windingCable, price: "₹600 - ₹1,050 / kg", low: 600, high: 1050 },
  { name: "Brass Fittings", description: "Brass taps, valves, pipe fittings and other brass components.", category: "Brass & Bronze", image: brassFittings, price: "₹480 – ₹640 / kg", low: 480, high: 640 },
  { name: "Bronze Utensils", description: "Old or unused bronze bowls, vessels, plates and utensils.", category: "Brass & Bronze", image: bronzeUtensils, price: "₹500 - ₹900 / kg", low: 500, high: 900 },
  { name: "Aluminium Sections", description: "Aluminium frames, channels, extrusions and profiles.", category: "Aluminium", image: aluminiumSections, price: "₹180 – ₹245 / kg", low: 180, high: 245 },
  { name: "Aluminium Cans", description: "Used aluminium beverage cans (clean and dry).", category: "Aluminium", image: aluminiumCans, price: "₹43 - ₹95 / kg", low: 43, high: 95 },
  { name: "Iron Scrap", description: "Old iron materials (bars, angles, plates, pipes, machinery parts).", category: "Iron & Steel", image: ironScrap, price: "₹20 - ₹40 / kg", low: 20, high: 40 },
  { name: "Mild Steel", description: "Mild sheets, pipes, channels, structural and fabrication scrap.", category: "Iron & Steel", image: mildSteel, price: "₹24 - ₹38 / kg", low: 24, high: 38 },
  { name: "Stainless Steel", description: "Scrap from SS utensils, equipment and fabrication components.", category: "Iron & Steel", image: stainlessSteel, price: "₹55 – ₹130 / kg", low: 55, high: 130 },
  { name: "Cast Iron", description: "Cast iron parts (engines, machine bases, covers, etc.).", category: "Iron & Steel", image: castIron, price: "₹24 - ₹41 / kg", low: 24, high: 41 },
  { name: "Tin Scrap", description: "Tin solder, tin sheets and other tin-based scrap (not cans).", category: "Other Metals", image: tinScrap, price: "₹25 - ₹85 / kg", low: 25, high: 85 },
  { name: "Zinc Scrap", description: "Zinc sheets, die-cast parts and other zinc scrap.", category: "Other Metals", image: zincScrap, price: "₹170 - ₹275 / kg", low: 170, high: 275 },
  { name: "Bronze Scrap", description: "Bronze components, bushes, valves and industrial scrap.", category: "Brass & Bronze", image: bronzeScrap, price: "₹500 - ₹1,500 / kg", low: 500, high: 1500 },
  { name: "Lead Scrap", description: "Lead sheets, batteries and other lead scrap.", category: "Other Metals", image: leadNickel, price: "₹109 - ₹121 / kg", low: 109, high: 121 },
];
const STEPS = [
  { label: "Book a free pickup", Icon: CalendarDays },
  { label: "On-site digital weighing", Icon: Scale },
  { label: "Get instant payment", Icon: Zap },
];

export default function MetalMarketplace() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [price, setPrice] = useState("all");
  const allBasketItems = usePickupStore((state) => state.items);
  const metalItems = allBasketItems.filter((item) => item.category === "metals");
  const cart = metalItems.map((item) => item.name);
  useScrollReveal(cart);
  const filtered = useMemo(() => PRODUCTS.filter((p) => {
    const q = query.trim().toLowerCase();
    if (category !== "All Categories" && p.category !== category) return false;
    if (q && !`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(q)) return false;
    if (price === "under-100" && (!p.high || p.high >= 100)) return false;
    if (price === "100-500" && (!p.high || p.high < 100 || p.low > 500)) return false;
    if (price === "over-500" && p.high < 500) return false;
    return true;
  }), [query, category, price]);
  const toggle = (product) => {
    const id = product.id || product.name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const existing = metalItems.find((item) => item.id === id || item.name === product.name);
    if (existing) removePickupItem(existing.itemId);
    else addPickupItem({ ...product, id, routeCategory: "metals", categoryTitle: "Metal Scrap", unit: "kg" });
  };

  return <>
    <Helmet>
      <title>Metal Scrap Rates | Scrapiz Marketplace Mumbai</title>
      <meta name="description" content="Sell copper, brass, bronze, aluminium, iron and steel scrap in Mumbai with fair rates, free pickup and instant payment." />
      <link rel="canonical" href="https://www.scrapiz.in/marketplace/metals" />
    </Helmet>
    <main className="metal-marketplace-page overflow-x-hidden bg-white text-gray-900">
      <div className="border-b border-gray-100 bg-white pt-14 md:pt-24">
        <nav aria-label="Breadcrumb" className="marketplace-breadcrumb mx-auto flex max-w-7xl items-center gap-1.5 px-4 py-2 text-xs text-gray-500 sm:px-6 sm:py-3 sm:text-sm">
          <Link to="/" className="hover:text-[#0B7A3B]">Home</Link><ChevronRight className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
          <Link to="/marketplace" className="hover:text-[#0B7A3B]">Marketplace</Link><ChevronRight className="h-3.5 w-3.5 text-gray-400" aria-hidden="true" />
          <span className="font-semibold text-gray-900">Metal Scrap</span>
        </nav>
      </div>
      <section aria-label="Metal Scrap Banner" className="w-full pt-2 sm:pt-4 scroll-reveal">
        <div className="metal-hero relative isolate mx-auto w-full max-w-[1440px] overflow-hidden">
          <img src={metalBanner} alt="Copper wire and sorted metal scrap inside a clean metal sorting workshop" width="2172" height="724" className="metal-hero-image block h-auto w-full" loading="eager" />
          <div className="metal-hero-copy absolute left-[5.2%] top-1/2 z-10 w-[37%] max-w-[620px] -translate-y-1/2">
            <span className="inline-flex rounded-full bg-[#DDEFE0] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.045em] text-[#123D27] sm:text-xs">Metal Scrap</span>
            <h1 className="mt-3 max-w-[600px] text-[clamp(2rem,4.1vw,3.5rem)] font-extrabold leading-[0.99] tracking-[-0.045em] text-[#064B2C]">Give old metal a new life.</h1>
            <p className="mt-3 max-w-[420px] text-sm leading-[1.48] text-[#17251D] sm:mt-4 sm:text-base lg:text-[17px]">Get fair prices and convenient doorstep pickup for copper, brass, aluminium and other metals. We handle every pickup responsibly and keep Mumbai cleaner.</p>
            <button type="button" onClick={() => navigate("/marketplace/checkout/review")} className="mt-4 inline-flex min-h-[48px] items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#087A42] to-[#04572F] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(4,87,47,0.22)] transition-all hover:-translate-y-0.5 hover:from-[#076B39] hover:to-[#034A28] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0B7A3B]/25 sm:text-base">
              <span>Schedule Pickup</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="marketplace-filter-panel flex flex-col items-stretch gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5 focus-within:border-[#0B7A3B] focus-within:bg-white">
            <Search className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search metal scrap (e.g., copper, brass, aluminium...)" aria-label="Search metal scrap items" className="w-full min-w-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none" />
          </div>
          <div className="marketplace-filter-options grid grid-cols-2 items-center gap-3 lg:flex">
            <select aria-label="Filter by metal category" value={category} onChange={(e) => setCategory(e.target.value)} className="cursor-pointer rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:border-[#0B7A3B] focus:outline-none">{GROUPS.map((item) => <option key={item}>{item}</option>)}</select>
            <select aria-label="Filter by price" value={price} onChange={(e) => setPrice(e.target.value)} className="cursor-pointer rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:border-[#0B7A3B] focus:outline-none">
              <option value="all">All Prices</option><option value="under-100">Under ₹100 / kg</option><option value="100-500">₹100 – ₹500 / kg</option><option value="over-500">₹500+ / kg</option>
            </select>
          </div>
          <div className="marketplace-price-note inline-flex shrink-0 items-center gap-2 rounded-xl border border-green-200/70 bg-[#EAF7EC] px-3.5 py-2.5 text-xs font-medium text-[#1B4332]"><Info className="h-4 w-4 shrink-0 text-[#0B7A3B]" aria-hidden="true" /><span>Rates are indicative and may vary by grade.</span></div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 scroll-reveal">
        {filtered.length ? <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-4">
          {filtered.map((product) => { const added = cart.includes(product.name); return <article key={product.name} className="marketplace-product-card scroll-reveal group flex min-w-0 flex-col justify-between rounded-xl border border-gray-200/90 bg-white p-2.5 shadow-sm transition hover:shadow-md sm:rounded-2xl sm:p-3">
            <div>
              <Link to={`/marketplace/metals/${product.name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} aria-label={`View ${product.name} pickup details`} className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7A3B]">
              <div className="flex aspect-[1.65/1] w-full items-center justify-center overflow-hidden rounded-lg bg-[#F8F9F8] sm:rounded-xl">
                <img src={product.image} alt={product.name} className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.035]" loading="lazy" />
              </div>
              <h2 className="mt-2 text-[13px] font-bold leading-snug text-gray-900 sm:mt-3 sm:text-base">{product.name}</h2>
              </Link>
              <p className="mt-1 min-h-[2.35rem] text-[11px] leading-[1.35] text-gray-600 sm:min-h-[2.7rem] sm:text-xs">{product.description}</p>
            </div>
            <div className="mt-2 border-t border-gray-100 pt-2">
              <p className="text-xs font-extrabold text-[#064B2C] sm:text-sm">{product.price}</p>
              <button type="button" onClick={() => toggle(product)} aria-pressed={added} className={`mt-2 inline-flex min-h-[32px] w-full items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition sm:min-h-[36px] sm:rounded-xl sm:text-xs ${added ? "border-[#0B7A3B] bg-[#0B7A3B] text-white" : "border-[#0B7A3B]/50 bg-white text-[#0B7A3B] hover:bg-[#EAF7EC]"}`}>
                {added ? <><Check className="h-3.5 w-3.5" /><span>Added to Pickup</span></> : <><Plus className="h-3.5 w-3.5" /><span>Add to Pickup</span></>}
              </button>
            </div>
          </article>; })}
        </div> : <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center"><p className="font-semibold text-gray-800">No matching metal scrap found.</p><button type="button" onClick={() => { setQuery(""); setCategory("All Categories"); setPrice("all"); }} className="mt-4 rounded-xl bg-[#0B7A3B] px-5 py-2.5 text-sm font-semibold text-white">Reset Filters</button></div>}
        {cart.length > 0 && <div id="pickup-basket" className="mobile-pickup-bar mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl bg-[#0B7A3B] p-4 text-white sm:flex-row"><p className="text-sm font-bold">{cart.length} {cart.length === 1 ? "item" : "items"} selected for pickup</p><button type="button" onClick={() => navigate("/marketplace/checkout/review")} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0B7A3B]"><span>View Basket</span><ArrowRight className="h-4 w-4" /></button></div>}
      </section>
      <section aria-labelledby="metal-how-heading" className="marketplace-process-band bg-[#EEF8EF] scroll-reveal">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between md:py-7">
          <h2 id="metal-how-heading" className="max-w-xs text-xl font-extrabold leading-tight text-[#123D27] sm:text-2xl">How Scrapiz Metal Pickup Works</h2>
          <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between md:max-w-[760px]">
            {STEPS.map(({ label, Icon }, i) => <div key={label} className="flex items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#087A42] text-white sm:h-12 sm:w-12"><Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" /></span><span className="max-w-[150px] text-sm font-semibold leading-snug text-gray-900 sm:text-base">{label}</span>{i < STEPS.length - 1 && <ArrowRight className="ml-1 hidden h-5 w-5 shrink-0 text-[#426D55] md:block" aria-hidden="true" />}</div>)}
          </div>
        </div>
      </section>
    </main>
  </>;
}

