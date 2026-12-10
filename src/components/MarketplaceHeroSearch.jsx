import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Loader2, Package, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/marketplace-hero-search.css";
import {
  getProductRoute,
  getProductSuggestionText,
  resolveProductImage,
  searchLocalMarketplace,
  searchMarketplaceProducts,
} from "../utils/algoliaMarketplaceSearch";

const DEBOUNCE_MS = 220;
const THROTTLE_MS = 450;
const MIN_QUERY_LENGTH = 2;
const MAX_SUGGESTIONS = 6;

export default function MarketplaceHeroSearch({ query, onQueryChange }) {
  const navigate = useNavigate();
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [hits, setHits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [fallback, setFallback] = useState(false);
  const [panelPosition, setPanelPosition] = useState(null);
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const activeRequestRef = useRef(null);
  const requestIdRef = useRef(0);
  const lastSearchAtRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (query.trim() !== debouncedQuery) {
      activeRequestRef.current?.abort();
      requestIdRef.current += 1;
      setHits([]);
      setLoading(false);
    }
  }, [debouncedQuery, query]);

  useEffect(() => {
    const normalized = debouncedQuery.trim();
    if (normalized.length < MIN_QUERY_LENGTH) {
      setHits([]);
      setLoading(false);
      setFallback(false);
      return undefined;
    }

    const controller = new AbortController();
    activeRequestRef.current = controller;
    const requestId = ++requestIdRef.current;
    const remainingThrottle = Math.max(0, THROTTLE_MS - (Date.now() - lastSearchAtRef.current));
    setOpen(true);
    setLoading(true);

    const timer = window.setTimeout(async () => {
      lastSearchAtRef.current = Date.now();
      try {
        const response = await searchMarketplaceProducts(normalized, 0, {
          signal: controller.signal,
          hitsPerPage: MAX_SUGGESTIONS,
        });
        if (requestId === requestIdRef.current) {
          setHits(response.hits || []);
          setFallback(response.source !== "algolia");
          setActiveIndex(-1);
        }
      } catch (error) {
        if (error.name === "AbortError") return;
        if (requestId === requestIdRef.current) {
          setHits(searchLocalMarketplace(normalized, 0, MAX_SUGGESTIONS).hits);
          setFallback(true);
        }
      } finally {
        if (activeRequestRef.current === controller) activeRequestRef.current = null;
        if (requestId === requestIdRef.current) setLoading(false);
      }
    }, remainingThrottle);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
      if (activeRequestRef.current === controller) activeRequestRef.current = null;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    if (!open) return undefined;
    const updatePosition = () => {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPanelPosition({ top: rect.bottom + 8, left: rect.left, width: rect.width });
    };
    const handlePointerDown = (event) => {
      if (!anchorRef.current?.contains(event.target) && !panelRef.current?.contains(event.target)) setOpen(false);
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  const selectHit = (hit) => {
    setOpen(false);
    navigate(getProductRoute(hit));
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown" && hits.length) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % hits.length);
    } else if (event.key === "ArrowUp" && hits.length) {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? hits.length - 1 : index - 1));
    } else if (event.key === "Enter" && activeIndex >= 0 && hits[activeIndex]) {
      event.preventDefault();
      selectHit(hits[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const canShowPanel = open && query.trim().length >= MIN_QUERY_LENGTH && panelPosition;

  return <>
    <div className="marketplace-hero-search-input-wrap" ref={anchorRef}>
      <Search className="marketplace-hero-search-icon" size={17} aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => { onQueryChange(event.target.value); setOpen(true); }}
        onFocus={() => { if (query.trim().length >= MIN_QUERY_LENGTH) setOpen(true); }}
        onKeyDown={handleKeyDown}
        placeholder="Search scrap (AC, washing machine, paper...)"
        aria-label="Search Scrapiz products"
        aria-autocomplete="list"
        aria-controls="marketplace-hero-search-suggestions"
        aria-expanded={Boolean(canShowPanel)}
        aria-activedescendant={activeIndex >= 0 ? `marketplace-hero-suggestion-${activeIndex}` : undefined}
      />
    </div>
    {canShowPanel && createPortal(
      <div
        className="marketplace-hero-search-suggestions"
        id="marketplace-hero-search-suggestions"
        ref={panelRef}
        role="listbox"
        aria-label="Matching products"
        style={{ top: panelPosition.top, left: panelPosition.left, width: panelPosition.width }}
      >
        {loading && <div className="marketplace-hero-search-status"><Loader2 size={16} className="marketplace-search-spinner" /> Searching products…</div>}
        {!loading && hits.length === 0 && <div className="marketplace-hero-search-status">No matching products found. Try another search.</div>}
        {hits.map((hit, index) => {
          const image = resolveProductImage(hit.imagePath);
          const keywords = getProductSuggestionText(hit);
          return <Link
            key={hit.objectID || `${hit.name}-${index}`}
            id={`marketplace-hero-suggestion-${index}`}
            to={getProductRoute(hit)}
            role="option"
            aria-selected={activeIndex === index}
            className={`marketplace-hero-search-suggestion${activeIndex === index ? " is-active" : ""}`}
            onClick={(event) => {
              event.preventDefault();
              selectHit(hit);
            }}
            onMouseEnter={() => setActiveIndex(index)}
          >
            <span className="marketplace-hero-suggestion-image">{image ? <img src={image} alt="" loading="lazy" /> : <Package size={20} aria-hidden="true" />}</span>
            <span className="marketplace-hero-suggestion-content">
              <strong>{hit.name}</strong>
              <small>{keywords || hit.categoryName || hit.productCategory || "Scrap pickup"}</small>
            </span>
            <span className="marketplace-hero-suggestion-price">{hit.priceLabel || "View details"}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>;
        })}
        {fallback && <div className="marketplace-hero-search-footer">Showing saved catalog results</div>}
      </div>,
      document.body,
    )}
  </>;
}
