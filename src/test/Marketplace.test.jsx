import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Marketplace from "../pages/Marketplace";
import Layout from "../components/Layout";
import {
  checkServiceabilityByCoords,
  detectServiceableDistrictFromCoords,
  detectServiceableDistrictFromNames,
} from "../utils/locationService";

let originalGeolocation;

beforeEach(() => {
  originalGeolocation = navigator.geolocation;
  global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: originalGeolocation,
  });
  vi.restoreAllMocks();
});

describe("Marketplace Page", () => {
  it("renders all requested sections, copy, and product cards with Layout navbar & footer", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace"]}>
        <Layout>
          <Marketplace />
        </Layout>
      </MemoryRouter>
    );

    // Hero
    expect(
      screen.getByRole("heading", { name: /Old Things,\s*New Beginnings\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Convert your unused items into a better value for a cleaner tomorrow\./i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Search your scrap materials/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Mumbai & Thane")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Book Pickup/i })
    ).toBeInTheDocument();

    // 4 Application cards
    expect(screen.getByText("Household Scrap")).toBeInTheDocument();
    expect(
      screen.getByText("Newspapers, bottles, cardboard, and more")
    ).toBeInTheDocument();
    expect(screen.getByText("Appliance Recycling")).toBeInTheDocument();
    expect(screen.getByText("Vehicle Scrapping")).toBeInTheDocument();
    expect(screen.getByText("Metal Scrap")).toBeInTheDocument();
    expect(
      screen.getByAltText(/Used scooter, motorcycle, and car for vehicle scrapping/i)
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(/Copper wires, steel utensils, iron bars, and metal scrap/i)
    ).toBeInTheDocument();

    // Skipped mid-marketplace promo banner
    expect(
      screen.queryByText(/Buy from Scrapiz Marketplace/i)
    ).not.toBeInTheDocument();

    // "What would you like to sell?" (no "recycling" word)
    expect(
      screen.getByRole("heading", { name: /What would you like to sell\?/i })
    ).toBeInTheDocument();
    ["Paper", "Plastic", "Metal", "Electronics", "Vehicles"].forEach((cat) => {
      expect(screen.getByText(cat)).toBeInTheDocument();
    });

    // "Popular Items" (no "recyclable" word)
    expect(
      screen.getByRole("heading", { name: /^Popular Items$/i })
    ).toBeInTheDocument();
    ["Washing Machine", "Microwave", "Split AC", "Newspapers"].forEach(
      (item) => {
        expect(screen.getByText(item)).toBeInTheDocument();
      }
    );

    // Mid Banner
    expect(
      screen.getByRole("heading", { name: /Make Room for Better\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Schedule Pickup/i })
    ).toBeInTheDocument();

    // Neighbourhood section & 4 image descriptions + alt attributes
    expect(
      screen.getByRole("heading", {
        name: /In your neighbourhood,\s*for our planet/i,
      })
    ).toBeInTheDocument();
    [
      "Uniformed Scrapiz staff load bundled newspapers and cardboard onto a branded truck outside a Mumbai home for hassle-free doorstep pickup.",
      "Scrapiz crew clears a gutted building during redevelopment, salvaging materials and demolition debris for efficient, responsible site scrap removal.",
      "Scrapiz technicians sort and dismantle heavy machinery and engine parts, recovering valuable metal for industrial scrap collection and responsible recycling.",
      "A friendly Scrapiz agent chats with local customers beside a truck of sorted paper and metal, reflecting trusted, transparent service.",
    ].forEach((desc) => {
      expect(screen.getByText(desc)).toBeInTheDocument();
      expect(screen.getByAltText(desc)).toBeInTheDocument();
    });

    // Doorstep to a better tomorrow section + 4 cards + store links
    expect(
      screen.getByRole("heading", {
        name: /From your doorstep\s*to a better tomorrow/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Transparent Digital Weighing")
    ).toBeInTheDocument();
    expect(screen.getByText("Instant Digital Payout")).toBeInTheDocument();
    expect(screen.getByText("Verified Team")).toBeInTheDocument();
    expect(screen.getByText("Appropriate Processing")).toBeInTheDocument();
    expect(screen.getByAltText("Get it on Google Play")).toBeInTheDocument();
    expect(screen.getByAltText("Download on the App Store")).toBeInTheDocument();

    // Original Footer
    expect(
      screen.getByText(/Scrapiz Greentech Private Limited/i)
    ).toBeInTheDocument();
  });

  it("navigates to /marketplace/electronics when Appliance Recycling is clicked", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace"]}>
        <Routes>
          <Route path="/marketplace" element={<Marketplace />} />
          <Route
            path="/marketplace/electronics"
            element={<div>Electronics Destination</div>}
          />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Appliance Recycling/i })
    );
    expect(screen.getByText("Electronics Destination")).toBeInTheDocument();
  });

  it("requests location permission on mount and shows no green banner for Mumbai / Thane", async () => {
    const getCurrentPosition = vi.fn((success) => {
      success({ coords: { latitude: 19.2183, longitude: 72.9781 } });
    });
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });

    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        city: "Thane",
        localityInfo: { administrative: [{ name: "Thane" }] },
      }),
    });

    render(
      <MemoryRouter initialEntries={["/marketplace"]}>
        <Marketplace />
      </MemoryRouter>
    );

    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.getByText("Thane")).toBeInTheDocument();
    });
    expect(
      screen.queryByText(/Service available in/i)
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens big out-of-area toast modal with email subscription when outside Mumbai & Thane", async () => {
    const getCurrentPosition = vi.fn((success) => {
      success({ coords: { latitude: 18.5204, longitude: 73.8567 } });
    });
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });

    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        city: "Pune",
        localityInfo: { administrative: [{ name: "Pune" }] },
      }),
    });

    render(
      <MemoryRouter initialEntries={["/marketplace"]}>
        <Marketplace />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
    expect(
      screen.getByText(/Sorry, we are not available in your area/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Detected: Pune/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /Subscribe us to let you know when we will be at your place\./i
      )
    ).toBeInTheDocument();

    const emailInput = screen.getByLabelText(/Email address for launch updates/i);
    fireEvent.change(emailInput, { target: { value: "user@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /Notify Me/i }));

    expect(
      screen.getByText(/We'll notify you as soon as Scrapiz arrives in your area\./i)
    ).toBeInTheDocument();
  });

  it("allows retrying geolocation from the search bar when permission is denied", () => {
    const getCurrentPosition = vi.fn((_success, error) => {
      error({ code: 1, message: "User denied Geolocation" });
    });
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(
      <MemoryRouter initialEntries={["/marketplace"]}>
        <Marketplace />
      </MemoryRouter>
    );

    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /Mumbai & Thane/i }));
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
  });

  it("opens BookingModal when Schedule Pickup is clicked", () => {
    render(
      <MemoryRouter initialEntries={["/marketplace"]}>
        <Marketplace />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: /Schedule Pickup/i }));
    expect(screen.getByText("Schedule a Pickup")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Book on WhatsApp/i })
    ).toBeInTheDocument();
  });
});

describe("locationService Mumbai & Thane helpers", () => {
  it("recognizes Mumbai and Thane districts and rejects other cities", async () => {
    expect(detectServiceableDistrictFromNames(["Mumbai Suburban"])).toBe("Mumbai");
    expect(detectServiceableDistrictFromNames(["Thane"])).toBe("Thane");
    expect(detectServiceableDistrictFromNames(["Pune"])).toBeNull();

    expect(detectServiceableDistrictFromCoords(19.076, 72.8777)).toBe("Mumbai");
    expect(detectServiceableDistrictFromCoords(19.2183, 73.12)).toBe("Thane");
    expect(detectServiceableDistrictFromCoords(28.6139, 77.209)).toBeNull();

    const fallbackRes = await checkServiceabilityByCoords(
      19.076,
      72.8777,
      async () => {
        throw new Error("offline");
      }
    );
    expect(fallbackRes).toEqual({
      serviceable: true,
      district: "Mumbai",
      detectedPlace: "Mumbai",
    });
  });
});
