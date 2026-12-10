import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import MarketplaceBanner from "../components/MarketplaceBanner";
import Home from "../pages/Home";

beforeEach(() => {
  global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

describe("MarketplaceBanner", () => {
  it("renders the full elongated marketplace banner image and Explore Marketplace button", () => {
    render(
      <MemoryRouter>
        <MarketplaceBanner />
      </MemoryRouter>
    );

    const bannerImg = screen.getByAltText(/Sell on Scrapiz Marketplace/i);
    expect(bannerImg).toBeInTheDocument();
    expect(bannerImg).toHaveAttribute("width", "2172");
    expect(bannerImg).toHaveAttribute("height", "724");

    const ctaButtons = screen.getAllByRole("button", {
      name: /Explore Marketplace/i,
    });
    expect(ctaButtons.length).toBeGreaterThanOrEqual(1);
  });

  it("navigates to /marketplace when Explore Marketplace is clicked", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<MarketplaceBanner />} />
          <Route path="/marketplace" element={<div>Marketplace Destination</div>} />
        </Routes>
      </MemoryRouter>
    );

    const [ctaButton] = screen.getAllByRole("button", {
      name: /Explore Marketplace/i,
    });
    fireEvent.click(ctaButton);

    expect(screen.getByText("Marketplace Destination")).toBeInTheDocument();
  });
});

describe("Home page section ordering", () => {
  it("places MarketplaceBanner below Hero and before SnapSection", async () => {
    const { container } = render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    await screen.findByLabelText("Scrapiz Marketplace", {}, { timeout: 5000 });
    await screen.findByText(/in a Snap!/i, {}, { timeout: 5000 });

    const hero = container.querySelector(".hero-section");
    const marketplace = screen.getByLabelText("Scrapiz Marketplace");
    const snap = container.querySelector(".snap-section-box").closest("section");

    expect(hero).toBeTruthy();
    expect(marketplace).toBeTruthy();
    expect(snap).toBeTruthy();

    expect(
      hero.compareDocumentPosition(marketplace) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      marketplace.compareDocumentPosition(snap) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });
});
