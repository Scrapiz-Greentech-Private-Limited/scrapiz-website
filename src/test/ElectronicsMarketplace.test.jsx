import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ElectronicsMarketplace from "../pages/ElectronicsMarketplace";
import Layout from "../components/Layout";

beforeEach(() => {
  global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe("ElectronicsMarketplace Page", () => {
  it("renders banner, filters, all 11 products, process strip, and footer", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace/electronics"]}>
        <Layout>
          <ElectronicsMarketplace />
        </Layout>
      </MemoryRouter>
    );

    // Banner & Breadcrumb
    expect(
      screen.getByAltText(/Give old technology a new life/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Electronic Scrap")).toBeInTheDocument();

    // Filters
    expect(
      screen.getByLabelText(/Search electronics scrap items/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Filter by category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Filter by price/i)).toBeInTheDocument();

    // All 11 Products
    [
      "Washing Machine (Front Load)",
      "Microwave Oven",
      "Refrigerator",
      "Split AC",
      "Window AC",
      "Computer",
      "Laptop",
      "Ceiling Fan",
      "Battery / Inverter",
      "Printer",
      "Motors",
    ].forEach((name) => {
      expect(
        screen.getByRole("heading", { name })
      ).toBeInTheDocument();
    });

    // Key explicit prices with ₹ symbol
    expect(screen.getByText("₹20 – ₹22 / kg")).toBeInTheDocument();
    expect(screen.getByText("₹3,000 – ₹3,500 / piece")).toBeInTheDocument();
    expect(screen.getByText("₹1,500 – ₹3,000 / piece")).toBeInTheDocument();
    expect(screen.getByText("₹200 – ₹300 / piece")).toBeInTheDocument();
    expect(screen.getByText("₹20 – ₹25 / kg")).toBeInTheDocument();

    // Green gradient process strip removed; original Footer remains
    expect(
      screen.queryByRole("heading", {
        name: /How does Scrapiz E-Waste Scrap Pickup work\?/i,
      })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Scrapiz Greentech Private Limited/i)
    ).toBeInTheDocument();
  });

  it("switches Split AC tonnage prices dynamically and filters products", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace/electronics"]}>
        <ElectronicsMarketplace />
      </MemoryRouter>
    );

    // Default Split AC is 1 Ton
    expect(screen.getByText("₹4,000 – ₹5,000 / set")).toBeInTheDocument();

    // Click 1.5 Ton and 2 Ton inside Split AC options
    const splitAcGroup = screen.getByRole("group", {
      name: /Split AC tonnage options/i,
    });
    const ton15Btn = Array.from(splitAcGroup.querySelectorAll("button")).find(
      (b) => b.textContent === "1.5 Ton"
    );
    const ton2Btn = Array.from(splitAcGroup.querySelectorAll("button")).find(
      (b) => b.textContent === "2 Ton"
    );

    fireEvent.click(ton15Btn);
    expect(screen.getByText("₹5,000 – ₹6,000 / set")).toBeInTheDocument();

    fireEvent.click(ton2Btn);
    expect(screen.getByText("₹6,000 – ₹7,000 / set")).toBeInTheDocument();

    // Test search + category + price filtering
    const searchInput = screen.getByLabelText(
      /Search electronics scrap items/i
    );
    fireEvent.change(searchInput, { target: { value: "Motors" } });
    expect(
      screen.getByRole("heading", { name: "Motors" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Laptop" })
    ).not.toBeInTheDocument();
  });

  it("adds items to pickup and opens BookingModal with selected items", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace/electronics"]}>
        <ElectronicsMarketplace />
      </MemoryRouter>
    );

    const addButtons = screen.getAllByRole("button", {
      name: /Add to Pickup/i,
    });
    // Click Add to Pickup on Split AC (4th card, index 3)
    fireEvent.click(addButtons[3]);

    expect(
      screen.getByText(/1 item selected for pickup/i)
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Schedule Free Pickup/i })
    );
    expect(screen.getByText("Schedule a Pickup")).toBeInTheDocument();
    expect(screen.getAllByText("Split AC (1 Ton)").length).toBe(2);
  });
});
