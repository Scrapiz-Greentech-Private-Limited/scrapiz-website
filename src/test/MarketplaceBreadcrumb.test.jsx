import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, beforeAll } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ElectronicsMarketplace from "../pages/ElectronicsMarketplace";
import HouseholdMarketplace from "../pages/HouseholdMarketplace";
import MarketplaceProductDetail from "../pages/MarketplaceProductDetail";
import MetalMarketplace from "../pages/MetalMarketplace";
import VehicleMarketplace from "../pages/VehicleMarketplace";
import { MARKETPLACE_PRODUCTS } from "../data/marketplaceProducts";

const categoryRoutes = [
  ["/marketplace/household", HouseholdMarketplace],
  ["/marketplace/electronics", ElectronicsMarketplace],
  ["/marketplace/vehicles", VehicleMarketplace],
  ["/marketplace/metals", MetalMarketplace],
];

beforeAll(() => {
  const css = readFileSync(resolve(process.cwd(), "src/index.css"), "utf8");
  const ruleStart = css.lastIndexOf("/* Keep marketplace breadcrumbs on a single row at every breakpoint. */");
  const style = document.createElement("style");
  style.textContent = css.slice(ruleStart);
  document.head.append(style);
});

function renderRoute(path, routePath, Page) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={routePath} element={<Page />} />
      </Routes>
    </MemoryRouter>,
  );
}

function expectSingleRowBreadcrumb() {
  const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
  expect(breadcrumb).toHaveClass("marketplace-breadcrumb");
  for (const width of [320, 375, 430, 768, 1024, 1440]) {
    window.innerWidth = width;
    window.dispatchEvent(new Event("resize"));
    const style = window.getComputedStyle(breadcrumb);
    expect(style.display).toBe("flex");
    expect(style.flexWrap).toBe("nowrap");
    Array.from(breadcrumb.children).forEach((child) => {
      expect(window.getComputedStyle(child).flexShrink).toBe("0");
    });
  }
  return breadcrumb;
}

describe("Marketplace breadcrumb single-row layout", () => {
  it.each(categoryRoutes)("keeps category breadcrumb on one row: %s", (path, Page) => {
    renderRoute(path, path, Page);
    expectSingleRowBreadcrumb();
  });

  it("keeps the product detail breadcrumb on one row for every product category", () => {
    for (const product of MARKETPLACE_PRODUCTS) {
      const path = `/marketplace/${product.routeCategory}/${product.slug}`;
      const routePath = "/marketplace/:category/:productSlug";
      const { unmount } = renderRoute(path, routePath, MarketplaceProductDetail);
      const breadcrumb = expectSingleRowBreadcrumb();
      expect(breadcrumb.querySelectorAll("a")[1]).toHaveAttribute("href", "/marketplace");
      expect(breadcrumb.lastElementChild).toHaveTextContent(product.name);
      expect(breadcrumb.lastElementChild).toHaveAttribute("aria-current", "page");
      unmount();
    }
  }, 30000);
});
