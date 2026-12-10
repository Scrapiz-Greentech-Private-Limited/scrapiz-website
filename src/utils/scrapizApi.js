const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? "/api" : "https://api.scrapiz.in/api")).replace(/\/$/, "");
const FRONTEND_APP_KEY = import.meta.env.VITE_FRONTEND_SECRET || import.meta.env.EXPO_PUBLIC_FRONTEND_SECRET || "Scrapiz#0nn$(tab!z";

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_PUBLIC_GOOGLE_WEB_CLIENT_ID || import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID || import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
// Google OAuth client secrets and Mapbox download tokens must stay on the server/build side.
// Browser geocoding and Mapbox GL use public browser-safe keys only.
export const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || import.meta.env.VITE_GOOGLE_MAPS_KEY || "";
export const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_PUBLIC_MAPBOX_TOKEN || import.meta.env.VITE_MAPBOX_TOKEN || "";
export const KRUTRIM_API_KEY = import.meta.env.VITE_KRUTRIM_API_KEY || "";

export async function scrapizApi(path, { method = "GET", body, token, tokenPrefix = "Bearer ", signal } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    method,
    signal,
    headers: {
      Accept: "application/json",
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      "x-auth-app": FRONTEND_APP_KEY,
      ...(token ? { Authorization: `${tokenPrefix}${token}` } : {}),
    },
    ...(body !== undefined ? { body: isFormData ? body : JSON.stringify(body) } : {}),
  });

  const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = payload?.error || payload?.detail || payload?.message;
    const message = Array.isArray(details) ? details.join(" ") : typeof details === "string" ? details : "Something went wrong. Please try again.";
    throw new Error(message);
  }
  return payload;
}

export const sendPhoneOtp = (phoneNumber) => scrapizApi("/authentication/phone/send-otp/", {
  method: "POST",
  body: { phone_number: phoneNumber },
});

export const verifyPhoneOtp = (phoneNumber, otp) => scrapizApi("/authentication/phone/verify/", {
  method: "POST",
  body: { phone_number: phoneNumber, otp },
});

export const completePhoneProfile = ({ firstName, lastName, email, phoneNumber }) => scrapizApi("/authentication/phone/complete-profile/", {
  method: "POST",
  body: {
    name: `${firstName.trim()} ${lastName.trim()}`.trim(),
    email: email.trim().toLowerCase(),
    phone_number: phoneNumber,
  },
});

export const signInWithGoogleToken = (idToken) => scrapizApi("/authentication/google-login/", {
  method: "POST",
  body: { id_token: idToken },
});

export const getCurrentProfile = (token) => scrapizApi("/authentication/user/", { token });
export const updateCurrentProfile = (token, profile) => scrapizApi("/authentication/user/", { method: "PATCH", token, body: profile });
export const getSavedAddresses = (token) => scrapizApi("/user/address/", { token });
export const createSavedAddress = (token, address) => scrapizApi("/user/address/", { method: "POST", token, body: address });
export const updateSavedAddress = (token, addressId, address) => scrapizApi(`/user/address/${addressId}/`, { method: "PUT", token, body: address });
export const deleteSavedAddress = (token, addressId) => scrapizApi(`/user/address/${addressId}/`, { method: "DELETE", token });
export const setDefaultSavedAddress = (token, addressId) => scrapizApi(`/user/address/${addressId}/set-default/`, { method: "POST", token, body: {} });
export const getCustomerOrders = (token) => scrapizApi("/inventory/ordernos/", { token });
export const getOrderTracking = (token, orderId) => scrapizApi(`/order/${orderId}/tracking/`, { token });
export const getOrderRatingStatus = (token, orderId) => scrapizApi(`/feedback/ratings/check/${orderId}/`, { token });
export const submitOrderRating = (token, { orderId, rating, tags, feedback }) => scrapizApi("/feedback/ratings/submit/", {
  method: "POST",
  token,
  body: { order_id: orderId, rating, tags, feedback },
});
export const getInventoryProducts = (token) => scrapizApi("/inventory/products/", { token });
// The current create-order view decodes Authorization as a raw JWT instead of
// using the shared Bearer-aware DRF authenticator. Send the token without a
// scheme for this endpoint until the server view is normalized.
export const createInventoryOrder = (token, body, images = []) => {
  const formData = new FormData();
  Object.entries(body || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    formData.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  });
  images.slice(0, 5).forEach((image) => formData.append("images", image));
  return scrapizApi("/inventory/create-order/", { method: "POST", token, tokenPrefix: "", body: formData });
};
export const getNotificationPreferences = (token) => scrapizApi("/user/notification-preferences/", { token });
export const updateNotificationPreferences = (token, preferences) => scrapizApi("/user/notification-preferences/", { method: "PUT", token, body: preferences });
export const getNotificationSettings = (token) => scrapizApi("/user/notification-settings/", { token });
export const updateNotificationSettings = (token, settings) => scrapizApi("/user/notification-settings/", { method: "PATCH", token, body: settings });
export const getCustomerUpiProfile = (token) => scrapizApi("/booking/upi-profile/", { token });
export const saveCustomerUpiProfile = (token, { upiVpa, upiName }) => scrapizApi("/booking/upi-profile/", {
  method: "POST",
  token,
  body: { default_upi_vpa: upiVpa, default_upi_name: upiName },
});
