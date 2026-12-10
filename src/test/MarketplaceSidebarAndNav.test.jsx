import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Navbar from "../components/Header";
import PickupBasket from "../components/PickupBasket";
import { addPickupItem } from "../utils/pickupBasket";
import { usePickupStore } from "../store/pickupStore";

beforeEach(() => {
  usePickupStore.getState().setItems([]);
  usePickupStore.getState().setBasketOpen(false);
});

describe("Marketplace navbar return link and auto-opening basket sidebar", () => {
  it("renders a Return to main website link to / on /marketplace", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace"]}>
        <Routes>
          <Route path="/marketplace" element={<Navbar />} />
          <Route path="/" element={<div>Main Website Home</div>} />
        </Routes>
      </MemoryRouter>
    );

    const backLinks = screen.getAllByRole("link", {
      name: /Return to main website/i,
    });
    expect(backLinks.length).toBeGreaterThanOrEqual(1);
    backLinks.forEach((link) => {
      expect(link).toHaveAttribute("href", "/");
    });

    fireEvent.click(backLinks[0]);
    expect(screen.getByText("Main Website Home")).toBeInTheDocument();
  });

  it("opens the PickupBasket sidebar automatically when a product is added and proceeds to Pickup Address or Checkout", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace/electronics"]}>
        <Routes>
          <Route path="/marketplace/electronics" element={<PickupBasket />} />
          <Route
            path="/marketplace/checkout/address"
            element={<div>Pickup Address Step</div>}
          />
          <Route
            path="/marketplace/checkout/review"
            element={<div>Checkout Review Step</div>}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    act(() => {
      addPickupItem({
        id: "laptop",
        name: "Laptop",
        routeCategory: "electronics",
        categoryTitle: "Electronic Scrap",
        unit: "piece",
        minPrice: 1500,
        maxPrice: 3000,
        price: "₹1,500 – ₹3,000 / piece",
        image: "/laptop.png",
      });
    });

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Laptop")).toBeInTheDocument();
    expect(screen.getByText("₹1,500 – ₹3,000")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Proceed to Pickup Address/i })
    );
    expect(screen.getByText("Pickup Address Step")).toBeInTheDocument();
  });

  it("also allows navigating to Review Basket & Checkout from the sidebar", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace"]}>
        <Routes>
          <Route path="/marketplace" element={<PickupBasket />} />
          <Route
            path="/marketplace/checkout/review"
            element={<div>Checkout Review Step</div>}
          />
        </Routes>
      </MemoryRouter>
    );

    act(() => {
      addPickupItem({
        id: "newspapers",
        name: "Newspapers",
        routeCategory: "household",
        categoryTitle: "Household Scrap",
        unit: "kg",
        minPrice: 12,
        maxPrice: 18,
        price: "₹12 – ₹18 / kg",
        image: "/paper.png",
      });
    });

    fireEvent.click(
      screen.getByRole("button", { name: /Review Basket & Checkout/i })
    );
    expect(screen.getByText("Checkout Review Step")).toBeInTheDocument();
  });
});
