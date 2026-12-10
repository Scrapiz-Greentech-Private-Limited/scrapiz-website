import { usePickupStore } from "../store/pickupStore";

export const DEFAULT_PICKUP_ADDRESS = {
  label: "Home",
  building: "Flat 402, Sea Breeze Apartments, Carter Road",
  landmark: "Near Carter Road Promenade, next to CCD",
  locality: "Bandra West, Mumbai 400050",
  phone: "",
  floor: "4th Floor · Lift available",
  lat: 19.0586,
  lng: 72.8295,
  serviceable: true,
  district: "Mumbai",
  saveAsHome: true,
};

export const readCheckoutDraft = () => usePickupStore.getState().checkoutDraft;

export const writeCheckoutDraft = (draft) => usePickupStore.getState().setCheckoutDraft(draft);

export const money = (amount) => `₹${Math.round(Number(amount) || 0).toLocaleString("en-IN")}`;

export const getBasketEstimate = (items = []) => items.reduce((total, item) => ({
  min: total.min + (Number(item.minPrice) || 0) * (Number(item.quantity) || 1),
  max: total.max + (Number(item.maxPrice) || 0) * (Number(item.quantity) || 1),
  hasQuote: total.hasQuote || !(Number(item.minPrice) > 0),
}), { min: 0, max: 0, hasQuote: false });
