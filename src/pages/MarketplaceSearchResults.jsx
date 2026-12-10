import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Package, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import {
  getProductRoute,
  getProductSuggestionText,
  MARKETPLACE_SEARCH_HITS_PER_PAGE,
  resolveProductImage,
  searchLocalMarketplace,
  searchMarketplaceProducts,
} from "../utils/algoliaMarketplaceSearch";

export default function MarketplaceSearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() || "";
  const page = Math.max(0, Number.parseInt(searchParams.get("page") || "0", 10) || 0);
  const [inputValue, setInputValue] = useState(query);
  const [data, setData] = useState({ hits: [], nbHits: 0, nbPages: 0 });
  const [loading, setLoading] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setInputValue(query), [query]);

  useEffect(() => {
    const controller = new AbortController();
    if (!query) {
      setData({ hits: [], nbHits: 0, nbPages: 0 });
      return () => controller.abort();
    }
    setLoading(true);
    setError("");
    searchMarketplaceProducts(query, page, { signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) {
          setData(response);
          setFallback(response.source !== "algolia");
        }
      })
      .catch((searchError) => {
        if (searchError.name === "AbortError") return;
        if (!controller.signal.aborted) {
          setData(searchLocalMarketplace(query, page));
          setFallback(true);
          setError("Showing saved catalog results while live search reconnects.");
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, query]);

  const submitSearch = (event) => {
    event.preventDefault();
    const nextQuery = inputValue.trim();
    setSearchParams(nextQuery ? { q: nextQuery } : {});
  };

  const changePage = (nextPage) => {
    setSearchParams({ q: query, page: String(nextPage) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return <main className="min-h-[70vh] bg-[#fbfcfa] px-4 pb-16 pt-28 sm:px-6 lg:pt-32">
    <div className="mx-auto max-w-7xl">
      <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm font-medium text-[#16623c] hover:underline"><ArrowLeft size={16} /> Back to marketplace</Link>
      <div className="mt-6 flex flex-col justify-between gap-5 border-b border-[#e7ece7] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.15em] text-[#26754c]">Marketplace search</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#1c2b22] sm:text-4xl">Find scrap products</h1>
          {query && <p className="mt-2 text-sm text-[#6d776f]">Results for <strong className="text-[#26372d]">“{query}”</strong></p>}
        </div>
        <form onSubmit={submitSearch} className="flex h-12 w-full max-w-xl items-center gap-3 rounded-xl border border-[#dfe6df] bg-white px-4 shadow-sm focus-within:border-[#35805b]">
          <Search size={18} className="shrink-0 text-[#718078]" />
          <input type="search" value={inputValue} onChange={(event) => setInputValue(event.target.value)} placeholder="Search products, categories, materials" aria-label="Search products" className="min-w-0 flex-1 bg-transparent text-sm text-[#26372d] outline-none placeholder:text-[#929b94]" />
          <button type="submit" className="rounded-lg bg-[#117444] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c6037]">Search</button>
        </form>
      </div>

      {fallback && <p className="mt-4 text-xs text-[#7b827c]">{error || "Showing catalog matches."}</p>}
      <div className="mt-6 flex min-h-8 items-center justify-between text-sm text-[#67736a]">
        <span>{loading ? "Searching…" : `${data.nbHits || 0} products`}</span>
        {loading && <Loader2 className="animate-spin text-[#26754c]" size={17} />}
      </div>

      {!loading && query && data.hits.length === 0 && <div className="mt-4 rounded-2xl border border-[#e4e9e4] bg-white px-6 py-14 text-center"><Package className="mx-auto text-[#71917c]" size={34} /><h2 className="mt-4 text-lg font-semibold text-[#25362b]">No products found</h2><p className="mt-1 text-sm text-[#737d76]">Try a different product name or material.</p></div>}
      {!query && <div className="mt-4 rounded-2xl border border-[#e4e9e4] bg-white px-6 py-14 text-center"><Search className="mx-auto text-[#71917c]" size={34} /><h2 className="mt-4 text-lg font-semibold text-[#25362b]">Search the Scrapiz catalog</h2><p className="mt-1 text-sm text-[#737d76]">Enter a product, category, or material above.</p></div>}

      {data.hits.length > 0 && <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.hits.map((hit) => {
          const image = resolveProductImage(hit.imagePath);
          const keywords = getProductSuggestionText(hit);
          return <Link key={hit.objectID} to={getProductRoute(hit)} className="group overflow-hidden rounded-2xl border border-[#e5eae5] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex h-48 items-center justify-center bg-[#f6f8f5] p-5">
              {image ? <img src={image} alt={hit.name || "Scrap product"} loading="lazy" className="h-full w-full object-contain transition-transform group-hover:scale-[1.03]" /> : <Package className="text-[#699079]" size={44} />}
            </div>
            <div className="p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#31805a]">{hit.categoryName || hit.productCategory || "Scrap"}</p>
              <h2 className="mt-1 text-base font-semibold text-[#25362b]">{hit.name}</h2>
              {keywords && <p className="mt-1 line-clamp-2 text-xs text-[#758078]">{keywords}</p>}
              <div className="mt-4 flex items-center justify-between border-t border-[#edf0ed] pt-3">
                <span className="text-sm font-semibold text-[#155f3b]">{hit.priceLabel || "Get a quote"}</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#17633e]">View product <ArrowRight size={14} /></span>
              </div>
            </div>
          </Link>;
        })}
      </div>}

      {data.nbPages > 1 && <nav aria-label="Search results pages" className="mt-8 flex items-center justify-center gap-4">
        <button type="button" onClick={() => changePage(page - 1)} disabled={page <= 0 || loading} className="rounded-lg border border-[#d9e2da] bg-white px-4 py-2 text-sm font-medium text-[#28553b] disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
        <span className="text-sm text-[#68746b]">Page {page + 1} of {data.nbPages}</span>
        <button type="button" onClick={() => changePage(page + 1)} disabled={page + 1 >= data.nbPages || loading} className="rounded-lg border border-[#d9e2da] bg-white px-4 py-2 text-sm font-medium text-[#28553b] disabled:cursor-not-allowed disabled:opacity-40">Next</button>
      </nav>}
      {data.nbPages > 1 && <p className="mt-2 text-center text-[11px] text-[#879087]">{MARKETPLACE_SEARCH_HITS_PER_PAGE} products per page</p>}
    </div>
  </main>;
}
