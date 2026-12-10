import { usePickupStore } from "../store/pickupStore";

export const getPickupBasket = () => usePickupStore.getState().items;

export const savePickupBasket = (items) => usePickupStore.getState().setItems(items);

export const addPickupItem = (product, quantity = 1, option = null, { openBasket = true } = {}) => {
  const updated = usePickupStore.getState().addItem(product, quantity, option);
  if (openBasket) {
    usePickupStore.getState().setBasketOpen(true);
  }
  return updated;
};

export const updatePickupQuantity = (itemId, quantity) => usePickupStore.getState().updateQuantity(itemId, quantity);

export const removePickupItem = (itemId) => usePickupStore.getState().removeItem(itemId);

export const requestOpenPickupBasket = () => {
  usePickupStore.getState().setBasketOpen(true);
};
