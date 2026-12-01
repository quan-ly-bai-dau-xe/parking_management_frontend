import test from "node:test";
import assert from "node:assert/strict";
import { ticketService } from "#src/services/ticketService.js";
import { axiosInstance } from "#src/services/apiClient.js";

const LIST_TICKET_FIXTURE = { id: 10, code: "VT0010", ticket_type: "Vé tháng", customer_code: "KH0001", customer_name: "Nguyễn Văn A", license_plate: "43A-123.45", slot_location: "Tầng B1 - A-01", price: 500000, status: "ACTIVE", status_display: "Đang hoạt động", row_version: 2 };

test("ticket service propagates HTTP and network errors", async (t) => {
  for (const error of [Object.assign(new Error("Internal Server Error"), { response: { status: 500 } }), Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" })]) {
    await t.test(error.code || "HTTP 500", async () => {
      const originalRequest = axiosInstance.request;
      let capturedUrl;
      axiosInstance.request = async (config) => { capturedUrl = config.url; throw error; };
      try { await assert.rejects(() => ticketService.getTickets(), error); assert.equal(capturedUrl, "/api/v1/tickets/"); }
      finally { axiosInstance.request = originalRequest; }
    });
  }
});

test("ticket service maps ticket-type and paginated ticket responses", async () => {
  const originalRequest = axiosInstance.request;
  axiosInstance.request = async (config) => {
    if (config.url === "/api/v1/ticket-types/") return { data: [{ id: 1, code: "DAILY", name: "Vé ngày", default_price: 750000 }] };
    if (config.url === "/api/v1/tickets/") return { data: { count: 1, results: [LIST_TICKET_FIXTURE] } };
    throw new Error(`Unexpected URL: ${config.url}`);
  };
  try {
    const types = await ticketService.getTicketTypes();
    const page = await ticketService.getTickets();
    assert.ok(types[0].code);
    assert.ok(types[0].name);
    assert.ok(Number.isFinite(Number(types[0].default_price)));
    assert.ok(Number(types[0].default_price) >= 0);
    assert.equal(page.count, 1);
    assert.equal(page.results[0].ticketCode, "VT0010");
    assert.equal(page.results[0].rawPrice, LIST_TICKET_FIXTURE.price);
    assert.match(page.results[0].price, /^\d+(\.\d{3})*đ$/);
    assert.ok(Number(page.results[0].rawPrice) >= 0);
  } finally { axiosInstance.request = originalRequest; }
});
