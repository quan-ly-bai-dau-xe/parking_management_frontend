import test from "node:test";
import assert from "node:assert/strict";
import { resolveParkingTicketBadge } from "#src/utils/parking/parkingTicketCategory.js";

test("PASS: RESERVED slot với vé năm active hiển thị 'Đặt trước — Vé năm'", () => {
  const result = resolveParkingTicketBadge({
    selectedSlot: {
      status: "RESERVED",
      active_reservation: {
        id: 101,
        customer_name: "Bùi Thị Khánh Đoan",
        license_plate: "75V-56297",
      },
    },
    activeTicket: {
      id: 12,
      ticket_code: "VT0012",
      ticket_type: "Vé năm",
      status: "ACTIVE",
    },
    openSession: null,
  });

  assert.equal(result.text, "Đặt trước — Vé năm");
  assert.equal(result.reason, null);
});

test("FAIL-CASE: Slot trống/không có session và không có loại vé trả về LỖI kèm reason", () => {
  const result = resolveParkingTicketBadge({
    selectedSlot: {
      status: "OCCUPIED",
    },
    openSession: null,
    activeTicket: null,
  });

  assert.match(result.text, /LỖI/);
  assert.ok(result.reason);
});

test("BOUNDARY-1: RESERVED slot chưa có vé định kỳ vẫn hiển thị 'Đặt trước' hợp lệ (không báo lỗi)", () => {
  const result = resolveParkingTicketBadge({
    selectedSlot: {
      status: "RESERVED",
      active_reservation: {
        id: 103,
        customer_name: "Nguyễn Văn A",
        license_plate: "43A-99999",
        ticket_type: null,
      },
    },
    activeTicket: null,
    openSession: null,
  });

  assert.equal(result.text, "Đặt trước");
  assert.equal(result.reason, null);
});

test("BOUNDARY-2: Vé đã hết hạn (status: EXPIRED) được ưu tiên hiển thị hết hạn kể cả khi ô đang RESERVED", () => {
  const result = resolveParkingTicketBadge({
    selectedSlot: {
      status: "RESERVED",
      active_reservation: {
        id: 104,
        license_plate: "75V-56297",
      },
    },
    activeTicket: {
      id: 12,
      ticket_code: "VT0012",
      ticket_type: "Vé năm",
      status: "EXPIRED",
    },
    openSession: null,
  });

  assert.match(result.text, /Hết hạn — Vé năm/i);
  assert.equal(result.reason, null);
});
