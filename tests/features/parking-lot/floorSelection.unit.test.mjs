import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_FLOOR_CODE,
  DEFAULT_ZONE_CODE,
  getAvailableFloorCodes,
  resolveActiveFloor,
  deriveFloorZoneOptions,
  ensureValidSelection,
} from "#src/utils/parking/floorSelection.js";

// ---------------------------------------------------------------------------
// getAvailableFloorCodes
// ---------------------------------------------------------------------------

test("FLOOR-01: Ưu tiên mã tầng từ structure khi có dữ liệu, bỏ qua overview floors", () => {
  const structure = [
    { code: "B1", name: "Tầng B1" },
    { code: "B2", name: "Tầng B2" },
  ];
  const floors = [{ floor_code: "F1" }, { floor_code: "F2" }];

  assert.deepEqual(getAvailableFloorCodes(structure, floors), ["B1", "B2"]);
});

test("FLOOR-02: Fallback sang overview floors khi structure rỗng (structure chưa tải được)", () => {
  const floors = [{ floor_code: "B1" }, { floor_code: "B3" }];

  assert.deepEqual(getAvailableFloorCodes([], floors), ["B1", "B3"]);
  assert.deepEqual(getAvailableFloorCodes(null, floors), ["B1", "B3"]);
});

test("FLOOR-03: Loại bỏ entry thiếu code/floor_code thay vì để undefined lọt vào UI", () => {
  const structure = [{ name: "Tầng B1" }, { code: "B2" }, null];
  const floors = [{ floor_code: "B1" }, {}, null];

  assert.deepEqual(getAvailableFloorCodes(structure, floors), ["B2"]);
  assert.deepEqual(getAvailableFloorCodes([], floors), ["B1"]);
});

// ---------------------------------------------------------------------------
// resolveActiveFloor
// ---------------------------------------------------------------------------

test("FLOOR-04: Tầng đã chọn hợp lệ -> giữ nguyên lựa chọn của người dùng", () => {
  assert.equal(resolveActiveFloor("B2", ["B1", "B2", "B3"]), "B2");
});

test("FLOOR-05: Tầng đã chọn bị xóa khỏi cấu trúc -> tự động fallback về tầng đầu tiên", () => {
  // Rủi ro thực tế: quản trị xóa tầng B2 khỏi cấu trúc bãi trong lúc user đang xem B2
  assert.equal(resolveActiveFloor("B2", ["B1", "B3"]), "B1");
});

test("FLOOR-06: Chưa chọn tầng lần nào -> mặc định hiển thị tầng đầu tiên", () => {
  assert.equal(resolveActiveFloor(null, ["B1", "B2"]), "B1");
  assert.equal(resolveActiveFloor("", ["B1", "B2"]), "B1");
});

test("FLOOR-07: Không có tầng nào khả dụng -> trả về null thay vì 'undefined' string", () => {
  assert.equal(resolveActiveFloor("B1", []), null);
  assert.equal(resolveActiveFloor(null, []), null);
});

// ---------------------------------------------------------------------------
// deriveFloorZoneOptions
// ---------------------------------------------------------------------------

test("FLOOR-08: Trích floorOptions/zoneOptions chuẩn từ structureList phẳng", () => {
  const structureList = [
    { type: "Tầng", code: "B1", name: "Tầng B1" },
    { type: "Khu", code: "A", name: "Khu A" },
    { type: "Khu", code: "B", name: "Khu B" },
    { type: "Tầng", code: "B2", name: "Tầng B2" },
    { type: "Khu", code: "A", name: "Khu A" }, // trùng lặp cần dedupe
  ];

  const { floorOptions, zoneOptions } = deriveFloorZoneOptions(structureList);

  assert.deepEqual(floorOptions, [
    { value: "B1", label: "Tầng B1" },
    { value: "B2", label: "Tầng B2" },
  ]);
  assert.deepEqual(zoneOptions, [
    { value: "A", label: "Khu A" },
    { value: "B", label: "Khu B" },
  ]);
});

test("FLOOR-09: Structure rỗng -> fallback options mặc định B1/Khu A (không làm sập UI trắng)", () => {
  const { floorOptions, zoneOptions } = deriveFloorZoneOptions([]);

  assert.deepEqual(floorOptions, [
    { value: DEFAULT_FLOOR_CODE, label: `Tầng ${DEFAULT_FLOOR_CODE}` },
  ]);
  assert.deepEqual(zoneOptions, [
    { value: DEFAULT_ZONE_CODE, label: `Khu ${DEFAULT_ZONE_CODE}` },
  ]);
});

test("FLOOR-10: Node thiếu code -> suy ra value từ name bằng cách bỏ tiền tố 'Tầng '/'Khu '", () => {
  const { floorOptions, zoneOptions } = deriveFloorZoneOptions([
    { type: "Tầng", name: "Tầng F1" },
    { type: "Khu", name: "Khu VIP" },
  ]);

  assert.deepEqual(floorOptions, [{ value: "F1", label: "Tầng F1" }]);
  assert.deepEqual(zoneOptions, [{ value: "VIP", label: "Khu VIP" }]);
});

// ---------------------------------------------------------------------------
// ensureValidSelection
// ---------------------------------------------------------------------------

test("FLOOR-11: Lựa chọn còn tồn tại trong options -> giữ nguyên (không re-render thừa)", () => {
  const options = [{ value: "B1" }, { value: "B2" }];
  assert.equal(ensureValidSelection(options, "B2"), "B2");
});

test("FLOOR-12: Lựa chọn không còn tồn tại -> trả về options đầu tiên để caller setSelected", () => {
  const options = [{ value: "B1" }, { value: "B3" }];
  assert.equal(ensureValidSelection(options, "B2"), "B1");
});

test("FLOOR-13: Options rỗng -> trả về null để caller không setSelected(undefined)", () => {
  assert.equal(ensureValidSelection([], "B1"), null);
  assert.equal(ensureValidSelection(undefined, "B1"), null);
});
