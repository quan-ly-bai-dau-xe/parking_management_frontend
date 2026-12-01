import test from "node:test";
import assert from "node:assert/strict";
import {
  ACTIVE_CUSTOMER_SPOT_STATUSES,
  parseCustomerSlotCode,
  filterActiveCustomerSpots,
} from "#src/components/ParkingLotManagement/customerSpotHelpers.js";

// ---------------------------------------------------------------------------
// parseCustomerSlotCode: chuẩn hiển thị thực tế của slotCode giữa các trang
// ---------------------------------------------------------------------------

test("SPOT-01: Tách mã chuẩn 'KHU A · TẦNG B1 · SLOT A-01' thành floor/zone/label", () => {
  const parsed = parseCustomerSlotCode("KHU A · TẦNG B1 · SLOT A-01");
  assert.deepEqual(parsed, { floor: "B1", zone: "A", label: "A-01" });
});

test("SPOT-02: Chuỗi chỉ có label (không có tiền tố KHU/TẦNG) -> floor/zone rỗng, label giữ nguyên", () => {
  // Rủi ro thực tế: backend trả slotCode dạng "A-01" khi qua trang khác
  const parsed = parseCustomerSlotCode("A-01");
  assert.deepEqual(parsed, { floor: "", zone: "", label: "A-01" });
});

test("SPOT-03: Đầu vào rỗng/null -> trả object rỗng thay vì throw", () => {
  assert.deepEqual(parseCustomerSlotCode(""), { floor: "", zone: "", label: "" });
  assert.deepEqual(parseCustomerSlotCode(null), { floor: "", zone: "", label: "" });
});

test("SPOT-04: Chuẩn hóa chữ hoa/chữ thường lẫn lộn từ dữ liệu thật", () => {
  const parsed = parseCustomerSlotCode("khu a · tầng b1 · slot a-01");
  assert.equal(parsed.floor, "B1");
  assert.equal(parsed.zone, "A");
  assert.equal(parsed.label, "A-01");
});

// ---------------------------------------------------------------------------
// filterActiveCustomerSpots: đồng bộ trạng thái ô đỗ khách hàng giữa các trang
// ---------------------------------------------------------------------------

function makeLocalSlots(overrides = []) {
  // 3 ô: 1 đang đỗ, 1 đã bị quản lý đổi sang bảo trì, 1 trống
  const slots = [
    { label: "A-01", code: "A-01", status: "occupied" },
    { label: "A-02", code: "A-02", status: "maintenance" },
    { label: "A-03", code: "A-03", status: "available" },
  ];
  return slots.map((s) => overrides.find((o) => o.label === s.label) || s);
}

test("SPOT-05: Giữ spot khi ô đỗ còn trạng thái active (occupied/reserved)", () => {
  const spots = [{ slotCode: "KHU A · TẦNG B1 · SLOT A-01" }];
  const result = filterActiveCustomerSpots(spots, makeLocalSlots(), "B1", "A");
  assert.equal(result.length, 1);
});

test("SPOT-06: Loại spot khi quản lý đã chuyển ô đỗ sang maintenance/available", () => {
  const spots = [
    { slotCode: "KHU A · TẦNG B1 · SLOT A-01" }, // occupied -> giữ
    { slotCode: "KHU A · TẦNG B1 · SLOT A-02" }, // maintenance -> loại
    { slotCode: "KHU A · TẦNG B1 · SLOT A-03" }, // available -> loại
  ];
  const result = filterActiveCustomerSpots(spots, makeLocalSlots(), "B1", "A");
  assert.deepEqual(result.map((s) => s.slotCode), [
    "KHU A · TẦNG B1 · SLOT A-01",
  ]);
});

test("SPOT-07: Spot thuộc tầng/khu khác -> luôn giữ (không bị lọc theo tầng đang xem)", () => {
  const spots = [
    { slotCode: "KHU A · TẦNG B2 · SLOT A-01" }, // khác tầng B1 đang chọn
  ];
  const result = filterActiveCustomerSpots(spots, makeLocalSlots(), "B1", "A");
  assert.equal(result.length, 1);
});

test("SPOT-08: Floor/zone đã chọn không khớp case -> vẫn so sánh được nhờ normalize uppercase", () => {
  const spots = [{ slotCode: "KHU A · TẦNG B1 · SLOT A-01" }];
  const result = filterActiveCustomerSpots(spots, makeLocalSlots(), "b1", "a");
  assert.equal(result.length, 1);
});

test("spots rỗng hoặc localSlots rỗng -> trả spots nguyên vẹn", () => {
  const spots = [{ slotCode: "KHU A · TẦNG B1 · SLOT A-01" }];
  assert.deepEqual(filterActiveCustomerSpots([], makeLocalSlots(), "B1", "A"), []);
  assert.deepEqual(filterActiveCustomerSpots(spots, [], "B1", "A"), spots);
});

test("spot không tách được label -> loại khỏi danh sách (dữ liệu hỏng không hiển thị)", () => {
  const spots = [{ slotCode: "" }, { slotCode: null }];
  const result = filterActiveCustomerSpots(spots, makeLocalSlots(), "B1", "A");
  assert.equal(result.length, 0);
});
