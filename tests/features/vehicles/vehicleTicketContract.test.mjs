import test from "node:test";
import assert from "node:assert/strict";
import { mapVehicleSearchItem } from "../../../src/utils/vehicle/vehicleApiMapper.js";

test("vehicle ticket keeps the backend effective_from instead of falling back to created_at", () => {
  const vehicle = mapVehicleSearchItem({
    id: 15,
    code: "KH0015",
    license_plate: "43C-276.58",
    customer: { id: 15, code: "KH0015", full_name: "Nghiêm Xuân Bách" },
    ticket: {
      ticket_type_name: "Vé ngày",
      effective_from: "2026-11-29T00:00:00+07:00",
      effective_to: "2026-12-01T23:59:59+07:00",
      status: "ACTIVE",
    },
  });

  assert.equal(vehicle.ticket.registeredAt, "29/11/2026");
  assert.equal(vehicle.ticket.expiresAt, "01/12/2026");
  assert.equal(vehicle.ticket.type, "Vé ngày");
});
