import { useState, useEffect, useMemo, useCallback } from "react";
import { getAvailableSlotsForCheckIn } from "../services/parkingSessionService";

/**
 * Chuẩn hóa mã loại phương tiện ("EV" hoặc "CAR") từ object vehicle.
 */
export function resolveVehicleTypeCode(vehicle) {
  if (!vehicle) return "CAR";
  const typeStr = String(vehicle.vehicleTypeCode || vehicle.vehicleType || "").toUpperCase();
  return typeStr.includes("EV") || typeStr.includes("ĐIỆN") ? "EV" : "CAR";
}

function formatSlotLoadError(err) {
  if (err?.response?.status === 404 || err?.message?.includes("404")) {
    return "Backend chưa hỗ trợ API ô đỗ xe (/api/v1/parking/slots/). Không thể tải danh sách ô đỗ thực tế.";
  }
  return err?.message || "Không thể tải danh sách ô đỗ trống. Vui lòng thử lại.";
}

/**
 * Hook dùng chung để tải danh sách ô đỗ khả dụng (dùng cho Check-in & Đổi vị trí đỗ).
 */
export function useAvailableParkingSlots({
  enabled = true,
  vehicleTypeCode = "CAR",
  licensePlate = "",
  filterReserved = true,
} = {}) {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [slotError, setSlotError] = useState("");

  const filterKey = `${enabled}|${vehicleTypeCode}|${licensePlate}|${filterReserved}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    if (selectedSlotId !== null) {
      setSelectedSlotId(null);
    }
  }

  const refetchSlots = useCallback(async () => {
    if (!enabled) return [];
    setIsLoadingSlots(true);
    setSlotError("");
    try {
      const slots = await getAvailableSlotsForCheckIn({
        vehicleTypeCode,
        licensePlate: licensePlate || "",
        filterReserved,
      });
      const list = slots || [];
      setAvailableSlots(list);
      return list;
    } catch (err) {
      console.warn("Could not load available slots:", err);
      setSlotError(formatSlotLoadError(err));
      return [];
    } finally {
      setIsLoadingSlots(false);
    }
  }, [enabled, vehicleTypeCode, licensePlate, filterReserved]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled) {
          return refetchSlots();
        }
        return undefined;
      })
      .catch((err) => {
        console.warn("Failed to refetch available parking slots:", err);
      });
    return () => {
      cancelled = true;
    };
  }, [refetchSlots]);

  const selectedSlot = useMemo(
    () =>
      availableSlots.find(
        (s) =>
          selectedSlotId !== null &&
          selectedSlotId !== undefined &&
          (String(s.id) === String(selectedSlotId) ||
            String(s.code || "").toUpperCase() === String(selectedSlotId).toUpperCase())
      ) || null,
    [availableSlots, selectedSlotId]
  );

  return {
    availableSlots,
    selectedSlotId,
    setSelectedSlotId,
    selectedSlot,
    isLoadingSlots,
    slotError,
    setSlotError,
    refetchSlots,
  };
}
