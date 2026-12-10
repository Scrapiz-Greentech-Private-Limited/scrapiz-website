import catalog from "../../algolia-scrap-catalog.json";

const appId = import.meta.env.VITE_ALGOLIA_APP_ID;
const searchApiKey = import.meta.env.VITE_ALGOLIA_SEARCH_API_KEY;
export const marketplaceIndexName = import.meta.env.VITE_ALGOLIA_INDEX_NAME || "algolia-scrap-catalog";
export const isAlgoliaSearchConfigured = Boolean(appId && searchApiKey);
export const MARKETPLACE_SEARCH_HITS_PER_PAGE = 12;

const localRecords = catalog.records;
const productImageUrls = import.meta.glob("../assets/*", { eager: true, import: "default", query: "?url" });

export function resolveProductImage(imagePath = "") {
  if (/^(https?:|data:|blob:)/i.test(imagePath)) return imagePath;
  const filename = imagePath.split(/[\\/]/).pop();
  return productImageUrls[`../assets/${filename}`] || "";
}

function normalize(value = "") {
  return String(value).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim();
}

export function searchLocalMarketplace(query, page = 0, hitsPerPage = MARKETPLACE_SEARCH_HITS_PER_PAGE) {
  const normalized = normalize(query);
  const terms = normalized.split(/\s+/).filter(Boolean);
  const hits = localRecords.map((record) => {
    const haystack = normalize([
      record.name,
      record.description,
      record.categoryName,
      record.websiteCategoryName,
      record.productCategory,
      ...(record.searchKeywords || []),
    ].join(" "));
    const score = terms.reduce((total, term) => {
      const name = normalize(record.name);
      if (name === term) return total + 12;
      if (name.startsWith(term)) return total + 8;
      if (name.includes(term)) return total + 5;
      if (haystack.includes(term)) return total + 2;
      return total;
    }, 0);
    return { record, score };
  }).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.record.name.localeCompare(b.record.name))
    .map(({ record }) => record);
  const nbPages = Math.ceil(hits.length / hitsPerPage);
  return {
    hits: hits.slice(page * hitsPerPage, (page + 1) * hitsPerPage),
    page,
    hitsPerPage,
    nbHits: hits.length,
    nbPages,
    source: "catalog",
  };
}

export async function searchMarketplaceProducts(query, page = 0, { signal, hitsPerPage = MARKETPLACE_SEARCH_HITS_PER_PAGE } = {}) {
  if (!isAlgoliaSearchConfigured) return searchLocalMarketplace(query, page, hitsPerPage);

  const response = await fetch(`https://${appId}-dsn.algolia.net/1/indexes/${encodeURIComponent(marketplaceIndexName)}/query`, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      "X-Algolia-Application-Id": appId,
      "X-Algolia-API-Key": searchApiKey,
    },
    body: JSON.stringify({
      query,
      page,
      hitsPerPage,
      attributesToRetrieve: ["objectID", "name", "description", "route", "imagePath", "categoryName", "websiteCategoryName", "categorySlug", "productCategory", "priceLabel", "searchKeywords", "isActive"],
    }),
  });
  if (!response.ok) throw new Error(`Algolia search failed (${response.status})`);
  return { ...(await response.json()), source: "algolia" };
}

export function getProductRoute(hit = {}) {
  if (hit.route?.startsWith("/")) return hit.route;
  if (hit.categorySlug && hit.objectID) return `/marketplace/${hit.categorySlug}/${hit.objectID}`;
  return "/marketplace";
}

export function getProductSuggestionText(hit = {}) {
  return [hit.searchKeywords?.[1], hit.searchKeywords?.[0]].filter(Boolean).join(" · ");
}
