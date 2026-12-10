import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Menu, ShoppingBasket, X } from "lucide-react";
import { usePickupStore } from "../store/pickupStore";
import CheckoutAuthModal from "./CheckoutAuthModal";
import "../styles/marketplace-navbar.css";
import "../styles/marketplace-navbar-layout-fix.css";

const MARKETPLACE_LINKS = [
  { label: "Electronic Scrap", to: "/marketplace/electronics" },
  { label: "Metal Scrap", to: "/marketplace/metals" },
  { label: "Household Scrap", to: "/marketplace/household" },
  { label: "Vehicle Scrapping", to: "/marketplace/vehicles" },
  { label: "Contact Us", to: "/contact" },
];

export default function Navbar() {
  const [show, setShow] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isMarketplacePage = location.pathname.startsWith("/marketplace");
  const basketCount = usePickupStore((state) => state.items.length);
  const authToken = usePickupStore((state) => state.authToken);
  const user = usePickupStore((state) => state.user);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setShow(currentScrollY <= lastScrollY || currentScrollY <= 80);
      setLastScrollY(currentScrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const openBasket = () => window.dispatchEvent(new CustomEvent("scrapiz:open-basket"));
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (!element) return;
    const top = element.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: "smooth" });
  };
  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    if (location.pathname === "/") scrollToSection(sectionId);
    else navigate("/", { state: { scrollTo: sectionId } });
  };
  const handleLogoClick = () => {
    setMobileMenuOpen(false);
    navigate(isMarketplacePage ? "/marketplace" : "/");
  };
  const handlePartnersClick = () => {
    setMobileMenuOpen(false);
    navigate("/scrapiz-partners");
  };

  useEffect(() => {
    if (location.pathname !== "/" || !location.state?.scrollTo) return undefined;
    const timer = window.setTimeout(() => scrollToSection(location.state.scrollTo), 300);
    return () => window.clearTimeout(timer);
  }, [location]);

  const fullName = user?.name || user?.full_name || [user?.first_name || user?.firstName, user?.last_name || user?.lastName].filter(Boolean).join(" ");
  const nameParts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  const initials = (nameParts.length > 1
    ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
    : (nameParts[0] || "SC").slice(0, 2)).toUpperCase();
  const profileImage = user?.profile_image || user?.profile_picture || user?.avatar_url || user?.avatar || user?.image_url;
  const accountControl = authToken ? (
    <button type="button" className="marketplace-account-avatar" aria-label={`Open profile${fullName ? ` for ${fullName}` : ""}`} onClick={() => navigate("/my-account/overview")}>
      {profileImage ? <img src={profileImage} alt="" /> : <span>{initials}</span>}
    </button>
  ) : <button type="button" className="marketplace-login-button" onClick={() => setAuthOpen(true)}>Login</button>;
  const linkClass = (to) => `marketplace-nav-link${location.pathname === to ? " is-active" : ""}`;

  const oldDesktopNav = <div className="bg-white shadow-lg rounded-full px-6 xl:px-12 py-3 flex items-center gap-8">
    <div className="flex gap-6 text-gray-700 text-base xl:text-lg font-medium">
      <button onClick={() => handleNavClick("services")} className="hover:text-green-600 transition">Services</button>
      <button onClick={() => handleNavClick("how-it-works")} className="hover:text-green-600 transition">How it works</button>
    </div>
    <button onClick={handleLogoClick} className="font-league text-3xl xl:text-4xl font-extrabold text-green-700 tracking-tight hover:scale-105 transition-transform">Scrapiz</button>
    <div className="flex gap-6 text-gray-700 text-base xl:text-lg font-medium">
      <button onClick={() => handleNavClick("faqs")} className="hover:text-green-600 transition">FAQs</button>
      <button onClick={handlePartnersClick} className="hover:text-green-600 transition">Partners</button>
      <button onClick={() => handleNavClick("contact-us")} className="hover:text-green-600 transition">Contact Us</button>
    </div>
  </div>;

  return <>
    <div className={isMarketplacePage
      ? `marketplace-desktop-header ${show ? "is-visible" : "is-hidden"}`
      : `hidden md:flex fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-in-out ${show ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-32"}`}>
      {isMarketplacePage ? <>
        <Link
          to="/"
          className="marketplace-nav-back"
          aria-label="Return to main website"
          title="Return to main website"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Main Site</span>
        </Link>
        <div className="marketplace-desktop-nav">
          <div className="marketplace-nav-group marketplace-nav-group-left"><Link to={MARKETPLACE_LINKS[0].to} className={linkClass(MARKETPLACE_LINKS[0].to)}>{MARKETPLACE_LINKS[0].label}</Link><Link to={MARKETPLACE_LINKS[1].to} className={linkClass(MARKETPLACE_LINKS[1].to)}>{MARKETPLACE_LINKS[1].label}</Link></div>
          <button onClick={handleLogoClick} className="marketplace-navbar-logo" aria-label="Scrapiz Marketplace">Scrapiz</button>
          <div className="marketplace-nav-group marketplace-nav-group-right">{MARKETPLACE_LINKS.slice(2).map(({ label, to }) => <Link key={to} to={to} className={linkClass(to)}>{label}</Link>)}</div>
        </div>
        <div className="marketplace-nav-actions"><button type="button" className="marketplace-basket-button" onClick={openBasket} aria-label={`View pickup basket, ${basketCount} items`}><ShoppingBasket size={16} /><span>Basket ({basketCount})</span></button>{accountControl}</div>
      </> : oldDesktopNav}
    </div>

    <div className={`mobile-site-header md:hidden fixed top-0 left-0 right-0 z-50 bg-white shadow-sm${isMarketplacePage ? " marketplace-mobile-header" : ""}`}>
      <div className={`flex justify-between items-center ${isMarketplacePage ? "marketplace-mobile-nav px-3 py-2" : "px-5 py-4"}`}>
        {isMarketplacePage ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="marketplace-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((previous) => !previous)}
              aria-label={mobileMenuOpen ? "Close marketplace menu" : "Open marketplace menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="marketplace-mobile-menu"
            >
              {mobileMenuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
            <button onClick={handleLogoClick} className="font-league font-extrabold text-green-700 tracking-tight hover:scale-105 transition-transform text-[21px]">Scrapiz</button>
          </div>
        ) : (
          <button onClick={handleLogoClick} className="font-league font-extrabold text-green-700 tracking-tight hover:scale-105 transition-transform text-3xl xl:text-4xl">Scrapiz</button>
        )}
        {isMarketplacePage ? <div className="marketplace-mobile-actions">
          <button type="button" className="marketplace-basket-button" onClick={openBasket} aria-label={`View pickup basket, ${basketCount} items`}><ShoppingBasket size={16} /><span>{basketCount}</span></button>
          {accountControl}
        </div> : <button onClick={() => setMobileMenuOpen((previous) => !previous)} aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}>
          <svg className="w-7 h-7 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">{mobileMenuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}</svg>
        </button>}
      </div>
      {isMarketplacePage ? <nav id="marketplace-mobile-menu" className={`marketplace-mobile-menu${mobileMenuOpen ? " is-open" : ""}`} aria-label="Marketplace categories" aria-hidden={!mobileMenuOpen} inert={!mobileMenuOpen}>
        {MARKETPLACE_LINKS.map(({ label, to }) => <Link key={to} to={to} className={linkClass(to)} onClick={() => setMobileMenuOpen(false)}>{label}</Link>)}
        <Link to="/" className="marketplace-mobile-menu-main" onClick={() => setMobileMenuOpen(false)}><ArrowLeft size={15} aria-hidden="true" />Back to main site</Link>
      </nav> : <div className={`transition-all duration-300 overflow-hidden bg-white ${mobileMenuOpen ? "max-h-96 border-t border-gray-200" : "max-h-0"}`}>
        <div className="flex flex-col px-5 py-4 gap-4">
          <button onClick={() => handleNavClick("services")} className="text-left text-gray-700 text-lg py-2 hover:text-green-600">Services</button>
          <button onClick={() => handleNavClick("how-it-works")} className="text-left text-gray-700 text-lg py-2 hover:text-green-600">How it works</button>
          <button onClick={() => handleNavClick("faqs")} className="text-left text-gray-700 text-lg py-2 hover:text-green-600">FAQs</button>
          <button onClick={handlePartnersClick} className="text-left text-gray-700 text-lg py-2 hover:text-green-600">Partners</button>
          <button onClick={() => handleNavClick("contact-us")} className="text-left text-gray-700 text-lg py-2 hover:text-green-600">Contact Us</button>
        </div>
      </div>}
    </div>
    <CheckoutAuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
  </>;
}

