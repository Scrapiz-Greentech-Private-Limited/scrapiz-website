import { ELECTRONICS_PRODUCTS } from "../pages/ElectronicsMarketplace";
import { PRODUCTS as HOUSEHOLD_PRODUCTS } from "../pages/HouseholdMarketplace";
import { VEHICLE_PRODUCTS } from "../pages/VehicleMarketplace";
import { PRODUCTS as METAL_PRODUCTS } from "../pages/MetalMarketplace";

export const PRODUCT_CATEGORIES = {
  household: { title: "Household Scrap", crumb: "Household Scrap", unit: "kg" },
  electronics: { title: "Electronic Scrap", crumb: "Electronic Scrap", unit: "piece" },
  vehicles: { title: "Vehicle Scrap", crumb: "Vehicle Scrapping", unit: "vehicle" },
  metals: { title: "Metal Scrap", crumb: "Metal Scrap", unit: "kg" },
};

export const slugifyProduct = (value = "") => value
  .toLowerCase()
  .replace(/&/g, "and")
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

const makeProduct = (category, product) => {
  const price = product.price ?? product.priceDisplay ?? product.options?.[0]?.priceDisplay ?? "Get Quote";
  const range = product.options?.[0] ?? product;
  const unitMatch = price.match(/\/\s*([^/]+)/);
  return {
    id: product.id ?? slugifyProduct(product.name),
    slug: slugifyProduct(product.id ?? product.name),
    name: product.name,
    description: product.description,
    category: product.category,
    routeCategory: category,
    categoryTitle: PRODUCT_CATEGORIES[category].title,
    breadcrumbCategory: PRODUCT_CATEGORIES[category].crumb,
    image: product.image,
    alt: product.alt ?? `${product.name} for Scrapiz doorstep pickup`,
    price,
    minPrice: range.minPrice ?? product.low ?? 0,
    maxPrice: range.maxPrice ?? product.high ?? 0,
    unit: category === "vehicles" ? "vehicle" : (unitMatch?.[1]?.trim().split(/\s+/)[0] || PRODUCT_CATEGORIES[category].unit),
    options: product.options ?? [],
  };
};

export const MARKETPLACE_PRODUCTS = [
  ...HOUSEHOLD_PRODUCTS.map((product) => makeProduct("household", product)),
  ...ELECTRONICS_PRODUCTS.map((product) => makeProduct("electronics", product)),
  ...VEHICLE_PRODUCTS.map((product) => makeProduct("vehicles", product)),
  ...METAL_PRODUCTS.map((product) => makeProduct("metals", product)),
];

export const getProduct = (category, slug) => MARKETPLACE_PRODUCTS.find(
  (product) => product.routeCategory === category && (product.slug === slug || product.id === slug),
);

export const getRecommendedProducts = (product, count = 4) => {
  const sameCategory = MARKETPLACE_PRODUCTS.filter(
    (item) => item.routeCategory === product.routeCategory && item.id !== product.id,
  );
  const otherCategories = MARKETPLACE_PRODUCTS.filter(
    (item) => item.routeCategory !== product.routeCategory && item.id !== product.id,
  );
  return [...sameCategory, ...otherCategories].slice(0, count);
};
