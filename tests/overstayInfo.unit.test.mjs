import test from "node:test";
import assert from "node:assert/strict";
import {
  getHourlyOverstayInfo,
  getPeriodicOverstayInfo,
  isPeriodicParkingTicket,
  isSlotOverstay,
} from "../src/utils/parking/overstayInfo.js";
import { resolveParkingTicketBadge } from "../src/utils/parking/parkingTicketCategory.js";

test("overstay info uses CRITICAL severity as the source of 48h label", () => {
  assert.deepEqual(
    getHourlyOverstayInfo({ plate: "29A-888.99", duration: "25h", overstaySeverity: "CRITICAL" }),
    {
      plate: "29A-888.99",
      duration: "25h",
      isOverstay: false,
      isCritical: true,
      severityLabel: "Quá hạn 48h",
    }
  );
});

test("overstay info recognizes 48h in duration and falls back safely", () => {
  assert.equal(getHourlyOverstayInfo({ licensePlate: "30B-123.45", duration: ">48h" }).severityLabel, "Quá hạn 48h");
  assert.deepEqual(getHourlyOverstayInfo({ duration: "30h" }), {
    plate: "Chưa rõ biển số",
    duration: "30h",
    isOverstay: false,
    isCritical: false,
    severityLabel: "Quá hạn 24h",
  });
});

test("periodic overstay is based on ticket expiry, not parking duration", () => {
  const activeTicket = {
    ticket_type_name: "Vé tháng",
    status: "ACTIVE",
    effective_to: "2099-12-31T23:59:59.000Z",
  };

  assert.equal(
    getPeriodicOverstayInfo({
      plate: "30B-123.45",
      duration: ">48h",
      isOverstay: true,
      active_ticket: activeTicket,
      open_session: { ticket_type_name: "Vé tháng" },
    }).isOverstay,
    false
  );

  assert.deepEqual(
    getPeriodicOverstayInfo({
      plate: "30B-123.45",
      active_ticket: {
        ...activeTicket,
        effective_to: "2020-01-01T00:00:00.000Z",
      },
      open_session: { ticket_type_name: "Vé tháng" },
    }),
    {
      plate: "30B-123.45",
      effectiveTo: "2020-01-01T00:00:00.000Z",
      isExpired: true,
      isOverstay: true,
      isCritical: true,
      severityLabel: "Vé định kỳ hết hạn",
    }
  );
});

test("periodic overstay requires open session and handles EXPIRED status and null slot", () => {
  assert.deepEqual(getPeriodicOverstayInfo(null), {
    plate: "Chưa rõ biển số",
    effectiveTo: null,
    isExpired: false,
    isOverstay: false,
    isCritical: false,
    severityLabel: "",
  });

  // Expired ticket without open session -> isExpired true, isOverstay false
  assert.deepEqual(
    getPeriodicOverstayInfo({
      licensePlate: "51G-999.99",
      activeTicket: {
        ticket_type: "MONTHLY",
        status: "EXPIRED",
        ticket_effective_to: "2025-01-01T00:00:00.000Z",
      },
    }),
    {
      plate: "51G-999.99",
      effectiveTo: "2025-01-01T00:00:00.000Z",
      isExpired: true,
      isOverstay: false,
      isCritical: false,
      severityLabel: "",
    }
  );

  // Expired ticket via openSession camelCase
  assert.equal(
    getPeriodicOverstayInfo({
      openSession: {
        ticket_type_name: "Vé quý",
        ticket_status: "expired",
      },
    }).isOverstay,
    true
  );
});

test("isPeriodicParkingTicket detects periodic tickets from activeTicket or openSession", () => {
  assert.equal(isPeriodicParkingTicket(), false);
  assert.equal(isPeriodicParkingTicket(null), false);
  assert.equal(isPeriodicParkingTicket({ open_session: { id: 1 } }), false);
  assert.equal(
    isPeriodicParkingTicket({ active_ticket: { ticket_type_name: "Vé tháng" } }),
    true
  );
  assert.equal(
    isPeriodicParkingTicket({ openSession: { ticket_type: "MONTHLY" } }),
    true
  );
});

test("isSlotOverstay separates hourly (isOverstay/isOvertime) and periodic ticket logic", () => {
  assert.equal(isSlotOverstay(null), false);
  assert.equal(isSlotOverstay({ isOverstay: true }), true);
  assert.equal(isSlotOverstay({ isOvertime: true }), true);
  assert.equal(isSlotOverstay({ isOverstay: false, isOvertime: false }), false);

  // Periodic active ticket is not overstay even if isOverstay/isOvertime flags are set
  assert.equal(
    isSlotOverstay({
      isOverstay: true,
      isOvertime: true,
      active_ticket: {
        ticket_type_name: "Vé tháng",
        status: "ACTIVE",
        effective_to: "2099-12-31T23:59:59.000Z",
      },
      open_session: { ticket_type_name: "Vé tháng" },
    }),
    false
  );

  // Periodic expired ticket with open session is overstay
  assert.equal(
    isSlotOverstay({
      active_ticket: {
        ticket_type_name: "Vé tháng",
        status: "EXPIRED",
      },
      open_session: { ticket_type_name: "Vé tháng" },
    }),
    true
  );
});

