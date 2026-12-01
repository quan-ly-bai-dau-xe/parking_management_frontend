import test from "node:test";
import assert from "node:assert/strict";
import { normalizeSlot } from "#src/services/parkingLotService.js";

test("CRITICAL-1: Vé năm còn hạn đỗ 12 ngày 8 giờ KHÔNG bị đánh dấu quá giờ (kể cả khi rawSlot.is_overstay = true)", () => {
  const slot = normalizeSlot({
    id: 1,
    code: "C-04",
    status: "OCCUPIED",
    duration: "12 ngày 8 giờ",
    is_overstay: true,
    active_ticket: {
      id: 12,
      ticket_code: "VT0012",
      ticket_type: "Vé năm",
      status: "ACTIVE",
      effective_to: "2027-04-01T23:59:59Z",
    },
  });

  assert.equal(slot.isOverstay, false);
  assert.equal(slot.overstaySeverity, null);
});

test("CRITICAL-2: Vé định kỳ chỉ có trong open_session (không có active_ticket) vẫn KHÔNG bị tính quá giờ theo giờ", () => {
  const slot = normalizeSlot({
    id: 2,
    code: "C-05",
    status: "OCCUPIED",
    duration: "3 ngày 2 giờ",
    isOverstay: true,
    open_session: {
      id: 205,
      ticket_type_name: "Vé tháng",
      ticket_status: "ACTIVE",
      ticket_effective_to: "2027-01-15T23:59:59Z",
    },
    active_ticket: null,
  });

  assert.equal(slot.isOverstay, false);
  assert.equal(slot.overstaySeverity, null);
});

test("CRITICAL-3: Vé định kỳ đã hết hạn (effective_to < now hoặc status = EXPIRED) PHẢI cảnh báo quá hạn", () => {
  const slot = normalizeSlot({
    id: 3,
    code: "C-06",
    status: "OCCUPIED",
    duration: "5 giờ",
    active_ticket: {
      id: 15,
      ticket_code: "VT0015",
      ticket_type: "Vé tháng",
      status: "EXPIRED",
      effective_to: "2026-01-01T23:59:59Z",
    },
  });

  assert.equal(slot.isOverstay, true);
  assert.equal(slot.overstaySeverity, "WARNING");
});

test("CRITICAL-4: Vé vãng lai (không có vé định kỳ) đỗ > 48h / 2 ngày PHẢI cảnh báo quá giờ CRITICAL", () => {
  const slot = normalizeSlot({
    id: 4,
    code: "A-01",
    status: "OCCUPIED",
    duration: "2 ngày 4 giờ",
    active_ticket: null,
    open_session: {
      id: 301,
      license_plate: "43A-55555",
      ticket_type_name: null,
    },
  });

  assert.equal(slot.isOverstay, true);
  assert.equal(slot.overstaySeverity, "CRITICAL");
});
