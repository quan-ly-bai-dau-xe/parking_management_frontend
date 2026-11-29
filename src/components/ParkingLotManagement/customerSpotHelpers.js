/**
 * Trạng thái ô đỗ hợp lệ cho xe đang đỗ hoặc đã đặt chỗ của khách hàng.
 * Khi quản lý chuyển ô đỗ sang "maintenance" (bảo trì) hoặc "available" (trống),
 * ô đỗ sẽ không còn nằm trong danh sách xe đang đỗ/đã đặt.
 */
export const ACTIVE_CUSTOMER_SPOT_STATUSES = new Set([
  "occupied",
  "reserved",
  "booked",
  "parked",
]);

/**
 * Tách chuỗi mã vị trí (ví dụ: "KHU A · TẦNG B1 · SLOT A-01") thành floor, zone, label.
 */
export function parseCustomerSlotCode(rawCode) {
  const text = String(rawCode || "").trim().toUpperCase();
  if (!text) return { floor: "", zone: "", label: "" };

  const zoneMatch = text.match(/KHU\s+([A-Z0-9-]+)/i);
  const floorMatch = text.match(/TẦNG\s+([A-Z0-9-]+)/i);
  const slotMatch = text.match(/SLOT\s+([A-Z0-9-]+)$/i);
  const parts = text
    .split("·")
    .map((part) => part.trim())
    .filter(Boolean);

  const label = slotMatch
    ? slotMatch[1]
    : parts.length > 0
      ? parts[parts.length - 1]
      : text;

  return {
    floor: floorMatch ? floorMatch[1] : "",
    zone: zoneMatch ? zoneMatch[1] : "",
    label,
  };
}

/**
 * Lọc danh sách xe đang đỗ/đã đặt của khách hàng dựa trên trạng thái thực tế của ô đỗ.
 * Nếu ô đỗ thuộc tầng/khu đang hiển thị nhưng đã bị quản lý đổi sang bảo trì hoặc trống,
 * tự động loại bỏ khỏi danh sách để đồng bộ UI (banner, sơ đồ, danh sách "Xe bạn đã đặt").
 */
export function filterActiveCustomerSpots(
  spots,
  localSlots,
  selectedFloor,
  selectedZone
) {
  if (!Array.isArray(spots) || spots.length === 0) return [];
  if (!Array.isArray(localSlots) || localSlots.length === 0) return spots;

  const currentFloor = String(selectedFloor || "").trim().toUpperCase();
  const currentZone = String(selectedZone || "").trim().toUpperCase();

  return spots.filter((spot) => {
    const { floor, zone, label } = parseCustomerSlotCode(spot.slotCode);
    if (!label) return false;

    const isDifferentFloor = floor && currentFloor && floor !== currentFloor;
    const isDifferentZone = zone && currentZone && zone !== currentZone;
    if (isDifferentFloor || isDifferentZone) {
      return true;
    }

    const matchedSlot = localSlots.find((slot) => {
      const slotLabel = String(slot.label || slot.code || "")
        .trim()
        .toUpperCase();
      return slotLabel === label;
    });

    if (!matchedSlot) return true;

    const slotStatus = String(matchedSlot.status || "").trim().toLowerCase();
    return ACTIVE_CUSTOMER_SPOT_STATUSES.has(slotStatus);
  });
}
