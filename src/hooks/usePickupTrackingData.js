import { useCallback, useEffect, useState } from "react";
import { usePickupStore } from "../store/pickupStore";
import { getCustomerOrders, getOrderTracking } from "../utils/scrapizApi";

const unwrap = (value) => value?.data?.data ?? value?.data ?? value?.order ?? value;
const orderList = (value) => {
  const data = unwrap(value);
  if (Array.isArray(data)) return data;
  return data?.results || data?.orders || data?.items || [];
};

export const pickupStatus = (order, live) => {
  const statuses = [
    live?.booking?.status,
    live?.order_status,
    live?.lead?.status,
    live?.status?.name,
    live?.status,
    order?.status?.name,
    order?.status,
  ].filter(Boolean).map((value) => String(value).toLowerCase().replace(/[ -]+/g, "_"));
  return statuses.find((value) => /paid|complete|completed|collected/.test(value)) || statuses[0] || "scheduled";
};

export const pickupStage = (statusValue) => {
  const status = String(statusValue || "").toLowerCase().replace(/[ -]+/g, "_");
  if (/paid|complete|completed|collected/.test(status)) return 4;
  if (/weigh|doorstep|arrived|inspection|in_progress|ready/.test(status)) return 3;
  if (/way|en_route|transit|arriving/.test(status)) return 2;
  if (/assign|accepted|executive|confirmed|vendor_assigned/.test(status)) return 1;
  return 0;
};

export const pickupItems = (order, live) => live?.booking?.items || live?.items || order?.orders || order?.items || order?.order_items || [];

export default function usePickupTrackingData(orderId, { poll = true } = {}) {
  const token = usePickupStore((state) => state.authToken);
  const [order, setOrder] = useState(null);
  const [live, setLive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!token) {
      setError("Sign in to view your pickup.");
      setLoading(false);
      return;
    }
    setError("");
    try {
      const response = await getCustomerOrders(token);
      const listedOrder = orderList(response).find((entry) =>
        String(entry.id) === String(orderId)
        || String(entry.order_id) === String(orderId)
        || String(entry.order_number) === String(orderId)
        || String(entry.order_no) === String(orderId)
      );
      const internalId = listedOrder?.id || listedOrder?.order_id || (/^\d+$/.test(String(orderId)) ? orderId : null);
      if (!internalId) {
        setOrder(listedOrder || null);
        setLive(null);
        setError("We couldn't find this pickup in your account.");
        return;
      }

      setOrder(listedOrder || { id: internalId });
      try {
        const trackingResponse = await getOrderTracking(token, internalId);
        setLive(unwrap(trackingResponse));
      } catch (trackingError) {
        setLive(null);
        if (!listedOrder) throw trackingError;
      }
    } catch (requestError) {
      setError(requestError.message || "Pickup details are temporarily unavailable.");
    } finally {
      setLoading(false);
    }
  }, [token, orderId]);

  useEffect(() => {
    refresh();
    if (!poll) return undefined;
    const timer = window.setInterval(refresh, 20000);
    return () => window.clearInterval(timer);
  }, [poll, refresh]);

  return { order, live, loading, error, refresh, token };
}
