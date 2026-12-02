/**
 * Pure helpers xử lý lựa chọn tầng đỗ dùng chung giữa các trang
 * (homepage - Sơ đồ tổng quan, ParkingLotManagement - Quản lý bãi xe).
 *
 * Mục đích: chuẩn hóa 1-place logic chọn tầng hiện tại từ cấu trúc bãi xe
 * (structure) và tổng quan tầng (overview floors), tránh mỗi trang tự
 * suy diễn floor code theo kiểu riêng.
 */

/** Fallback khi cấu trúc bãi chưa tải được (chưa từng có tầng nào). */
export const DEFAULT_FLOOR_CODE = "B1";
export const DEFAULT_ZONE_CODE = "A";

/**
 * Lấy danh sách mã tầng khả dụng, ưu tiên cấu trúc bãi (structure),
 * fallback sang tổng quan tầng từ dashboard overview.
 * @param {Array<Object>} structure - Danh sách tầng từ getParkingStructure()
 * @param {Array<Object>} floors - Danh sách tầng từ overview (floor_code)
 * @returns {string[]} Mã tầng, ví dụ ["B1", "B2", "B3"]
 */
export function getAvailableFloorCodes(structure, floors) {
  const structureCodes = (Array.isArray(structure) ? structure : [])
    .map((f) => f?.code)
    .filter(Boolean);

  if (structureCodes.length > 0) return structureCodes;

  return (Array.isArray(floors) ? floors : [])
    .map((f) => f?.floor_code)
    .filter(Boolean);
}

/**
 * Giải mã tầng đang active:
 * - floor được chọn hợp lệ -> dùng nguyên giá trị;
 * - floor không tồn tại trong danh sách (ví dụ bị xóa khỏi cấu trúc) -> fallback tầng đầu tiên.
 * @param {string} selectedFloorCode - Tầng người dùng đang chọn
 * @param {string[]} availableFloorCodes - Danh sách mã tầng khả dụng
 * @returns {string|null} Mã tầng đang active
 */
export function resolveActiveFloor(selectedFloorCode, availableFloorCodes) {
  const codes = Array.isArray(availableFloorCodes) ? availableFloorCodes : [];
  const selected = String(selectedFloorCode || "").trim();
  if (selected && codes.includes(selected)) return selected;
  return codes[0] || null;
}

/**
 * Trích options tầng/khu từ structureList (phẳng hóa: type "Tầng"/"Khu").
 * Giữ nguyên fallback mặc định khi cấu trúc rỗng, tương ứng UI hiện tại.
 * @param {Array<Object>} structureList - Danh sách node cấu trúc bãi xe
 * @returns {{ floorOptions: Array<{value: string, label: string}>, zoneOptions: Array<{value: string, label: string}> }}
 */
export function deriveFloorZoneOptions(structureList) {
  const items = Array.isArray(structureList) ? structureList : [];

  const floorItems = items.filter((item) => item?.type === "Tầng");
  const floorOptions =
    floorItems.length > 0
      ? floorItems.map((f) => ({
          value: f.code || String(f.name || "").replace(/^Tầng\s*/i, ""),
          label: f.name,
        }))
      : [{ value: DEFAULT_FLOOR_CODE, label: `Tầng ${DEFAULT_FLOOR_CODE}` }];

  const zoneItems = items.filter((item) => item?.type === "Khu");
  const seen = new Set();
  const zoneOptions = zoneItems.reduce((acc, z) => {
    const value =
      z.code || String(z.name || "").replace(/^Khu\s*/i, "");
    if (value && !seen.has(value)) {
      seen.add(value);
      acc.push({ value, label: z.name });
    }
    return acc;
  }, []);
  if (zoneOptions.length === 0) {
    zoneOptions.push({ value: DEFAULT_ZONE_CODE, label: `Khu ${DEFAULT_ZONE_CODE}` });
  }

  return { floorOptions, zoneOptions };
}

/**
 * Tự động chuyển tầng/khu đang chọn về giá trị hợp lệ đầu tiên
 * nếu giá trị hiện tại không còn tồn tại trong options (bị xóa khỏi cấu trúc bãi).
 * @param {Array<{value: string}>} options - floorOptions hoặc zoneOptions
 * @param {string} selected - Giá trị đang chọn
 * @returns {string|null} Giá trị hợp lệ (đổi nếu cần), hoặc null nếu options rỗng
 */
export function ensureValidSelection(options, selected) {
  const list = Array.isArray(options) ? options : [];
  if (list.length === 0) return null;
  if (list.some((o) => o?.value === selected)) return selected;
  return list[0].value;
}
