import { create } from "zustand";

const BASKET_STORAGE_KEY = "scrapiz-pickup-basket-v1";
const CHECKOUT_STORAGE_KEY = "scrapiz-pickup-checkout-v1";
const AUTH_STORAGE_KEY = "scrapiz-marketplace-auth-v1";

const readStorage = (key, fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep pickup scheduling usable when browser storage is unavailable.
  }
};

const announceBasket = (items) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("scrapiz:pickup-cart", { detail: items.length }));
  window.dispatchEvent(new CustomEvent("scrapiz:pickup-basket-updated", { detail: items }));
};

const savedAuth = readStorage(AUTH_STORAGE_KEY, {});

export const usePickupStore = create((set, get) => ({
  items: readStorage(BASKET_STORAGE_KEY, []),
  checkoutDraft: readStorage(CHECKOUT_STORAGE_KEY, {}),
  basketOpen: false,
  authToken: savedAuth.token || "",
  user: savedAuth.user || null,

  setItems: (itemsOrUpdater) => {
    const current = get().items;
    const items = typeof itemsOrUpdater === "function" ? itemsOrUpdater(current) : itemsOrUpdater;
    const safeItems = Array.isArray(items) ? items : [];
    writeStorage(BASKET_STORAGE_KEY, safeItems);
    set({ items: safeItems });
    announceBasket(safeItems);
    return safeItems;
  },

  addItem: (product, quantity = 1, option = null) => {
    const itemId = `${product.routeCategory}:${product.id}${option?.label ? `:${option.label}` : ""}`;
    return get().setItems((items) => {
      const existing = items.find((item) => item.itemId === itemId);
      return existing
        ? items.map((item) => item.itemId === itemId ? { ...item, quantity: item.quantity + quantity } : item)
        : [...items, {
            itemId,
            id: product.id,
            name: product.name,
            description: product.description || "",
            category: product.routeCategory,
            categoryTitle: product.categoryTitle,
            image: product.image,
            unit: product.unit,
            quantity,
            minPrice: option?.minPrice ?? product.minPrice ?? product.low ?? 0,
            maxPrice: option?.maxPrice ?? product.maxPrice ?? product.high ?? 0,
            rate: option?.priceDisplay ?? product.price ?? product.rate ?? product.priceDisplay ?? "Get Quote",
            optionLabel: option?.label ?? "",
          }];
    });
  },

  updateQuantity: (itemId, quantity) => get().setItems((items) => items
    .map((item) => item.itemId === itemId ? { ...item, quantity: Math.max(1, quantity) } : item)),
  removeItem: (itemId) => get().setItems((items) => items.filter((item) => item.itemId !== itemId)),
  setCheckoutDraft: (draftOrUpdater) => {
    const current = get().checkoutDraft;
    const draft = typeof draftOrUpdater === "function" ? draftOrUpdater(current) : draftOrUpdater;
    writeStorage(CHECKOUT_STORAGE_KEY, draft);
    set({ checkoutDraft: draft });
    return draft;
  },
  setBasketOpen: (basketOpen) => set({ basketOpen }),
  setAuthSession: (token, user) => {
    const auth = { token, user };
    writeStorage(AUTH_STORAGE_KEY, auth);
    set({ authToken: token, user });
  },
  updateAuthUser: (user) => {
    const auth = { token: get().authToken, user };
    writeStorage(AUTH_STORAGE_KEY, auth);
    set({ user });
  },
  clearAuthSession: () => {
    writeStorage(AUTH_STORAGE_KEY, {});
    set({ authToken: "", user: null });
  },
}));
