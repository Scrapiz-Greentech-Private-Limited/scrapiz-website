import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("../utils/scrapizApi", () => ({
  GOOGLE_CLIENT_ID: "test-google-client-id",
  GOOGLE_MAPS_KEY: "test-google-maps-key",
  MAPBOX_ACCESS_TOKEN: "pk.test-mapbox-token",
  KRUTRIM_API_KEY: "",
}));

import PickupAddressMap from "../components/PickupAddressMap";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("PickupAddressMap provider fallback", () => {
  it("falls back to Mapbox geocoding when Google geocoding fails", async () => {
    const fetchMock = vi.spyOn(global, "fetch").mockImplementation(async (url) => {
      const target = String(url);
      if (target.includes("maps.googleapis.com")) {
        return {
          ok: false,
          json: async () => ({ status: "REQUEST_DENIED", results: [] }),
        };
      }
      if (target.includes("api.mapbox.com/geocoding/v5/mapbox.places")) {
        return {
          ok: true,
          json: async () => ({
            features: [
              {
                id: "place.1",
                place_name: "Bandra West, Mumbai, Maharashtra",
                center: [72.8295, 19.0586],
              },
            ],
          }),
        };
      }
      return { ok: false, json: async () => ({}) };
    });

    const onChange = vi.fn();
    render(<PickupAddressMap value={{}} onChange={onChange} />);

    const input = screen.getByLabelText("Search pickup address");
    fireEvent.change(input, { target: { value: "Bandra West" } });

    await waitFor(
      () => {
        expect(
          screen.getByText("Bandra West, Mumbai, Maharashtra")
        ).toBeInTheDocument();
      },
      { timeout: 2500 }
    );

    expect(
      fetchMock.mock.calls.some(([url]) =>
        String(url).includes("access_token=pk.test-mapbox-token")
      )
    ).toBe(true);

    fireEvent.click(screen.getByRole("option"));

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          lat: 19.0586,
          lng: 72.8295,
          fullAddress: "Bandra West, Mumbai, Maharashtra",
        })
      );
    });
  });
});
