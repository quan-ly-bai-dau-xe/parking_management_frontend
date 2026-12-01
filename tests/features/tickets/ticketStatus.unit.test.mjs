import test from "node:test";
import assert from "node:assert/strict";
import {
  getTicketStatus,
  isTicketActive,
  isTicketExpired,
  isTicketCancelled,
} from "../../../src/utils/ticket/ticketStatus.js";

test("ticket status is derived consistently from expiry", () => {
  const expired = { status: "ACTIVE", effective_to: "2020-01-01T00:00:00Z" };
  assert.equal(getTicketStatus(expired), "EXPIRED");
  assert.equal(isTicketExpired(expired), true);
  assert.equal(isTicketActive(expired), false);
});

test("cancelled and terminated tickets are not active", () => {
  assert.equal(isTicketCancelled({ status: "CANCELLED" }), true);
  assert.equal(isTicketCancelled({ status: "TERMINATED" }), true);
  assert.equal(isTicketActive({ status: "RENEWING", effective_to: "2999-01-01T00:00:00Z" }), true);
});
