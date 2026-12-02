import test, { after } from "node:test";
import assert from "node:assert/strict";
import { normalizeTicket } from "#src/services/ticketService.js";
import { formatCurrencyVND } from "#src/constants/paymentConstants.js";
import { createVisualAuditor } from "../../helpers/testVisualReporter.mjs";

const auditor = createVisualAuditor("Ticket Service Pure Helpers", { after });
const LIST_TICKET_FIXTURE = { id: 10, code: "VT0010", ticket_type: "Vé tháng", ticket_type_code: "MONTHLY", customer_code: "KH0001", customer_name: "Nguyễn Văn A", license_plate: "43A-123.45", slot_location: "Tầng B1 - A-01", price: 500000, status: "ACTIVE", status_display: "Đang hoạt động", row_version: 2 };
const DETAIL_TICKET_FIXTURE = { ...LIST_TICKET_FIXTURE, ticket_type: { id: 2, code: "MONTHLY", name: "Vé tháng" } };

test("formatCurrencyVND handles supported and invalid inputs", async (t) => {
  for (const [input, expected] of [[500000, "500.000đ"], ["1200000", "1.200.000đ"], [null, "0đ"], ["500.000đ", "0đ"]]) {
    await t.test(`${String(input)} -> ${expected}`, () => auditor.verify("formatCurrencyVND", input, formatCurrencyVND(input), expected));
  }
});

test("normalizeTicket normalizes status values", () => {
  for (const [input, expected] of [["ACTIVE", "active"], ["EXPIRED", "expired"], ["RENEWING", "renewing"], ["TERMINATED", "cancelled"], [null, "active"]]) assert.equal(normalizeTicket({ status: input }).status, expected);
});

test("normalizeTicket derives expired status from effective_to", () => {
  const ticket = normalizeTicket({
    status: "ACTIVE",
    effective_to: "2020-01-01T00:00:00Z",
    status_display: "Đang hoạt động",
  });
  assert.equal(ticket.status, "expired");
  assert.equal(ticket.statusText, "Đã hết hạn");
});

test("normalizeTicket supports list and detail ticket shapes", () => {
  const listTicket = normalizeTicket(LIST_TICKET_FIXTURE);
  const detailTicket = normalizeTicket(DETAIL_TICKET_FIXTURE);
  assert.equal(listTicket.ticketType, "Vé tháng");
  assert.equal(listTicket.ticketCode, "VT0010");
  assert.equal(listTicket.rawPrice, LIST_TICKET_FIXTURE.price);
  assert.match(listTicket.price, /^\d+(\.\d{3})*đ$/);
  assert.equal(listTicket.row_version, 2);
  assert.equal(listTicket.statusText, "Đang hoạt động");
  assert.equal(detailTicket.ticketType, "Vé tháng");
  assert.equal(detailTicket.ticketTypeCode, "MONTHLY");
});
