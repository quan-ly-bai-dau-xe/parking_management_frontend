import {
  CRITICAL_DURATION_MARKER,
  OVERSTAY_LABELS,
  OVERSTAY_SEVERITY,
} from "../../constants/overstayConstants.js";
import { TICKET_STATUS } from "../ticket/ticketStatus.js";

function getPlate(slot) {
  return slot.plate || slot.licensePlate || OVERSTAY_LABELS.UNKNOWN_PLATE;
}

function getDuration(slot) {
  return slot.duration || OVERSTAY_LABELS.DEFAULT_DURATION;
}

function isCriticalOverstay(slot, duration) {
  return (
    slot.overstaySeverity === OVERSTAY_SEVERITY.CRITICAL ||
    String(duration).includes(CRITICAL_DURATION_MARKER)
  );
}

function getSeverityLabel(isCritical) {
  return isCritical ? OVERSTAY_LABELS.CRITICAL : OVERSTAY_LABELS.WARNING;
}

function getOpenSession(slot) {
  return slot?.open_session || slot?.openSession || null;
}

function hasOpenSession(slot) {
  return Boolean(getOpenSession(slot));
}

function getPeriodicTicket(slot) {
  if (!slot) return null;

  const activeTicket = slot.active_ticket || slot.activeTicket;
  if (activeTicket?.ticket_type_name || activeTicket?.ticket_type) {
    return activeTicket;
  }

  const openSession = getOpenSession(slot);
  if (openSession?.ticket_type_name || openSession?.ticket_type) {
    return openSession;
  }

  return null;
}

function getPeriodicTicketExpiry(ticket) {
  if (!ticket) return null;
  return ticket.effective_to || ticket.ticket_effective_to || null;
}

function isExpiredPeriodicTicket(ticket, nowMs = Date.now()) {
  if (!ticket) return false;

  const status = String(ticket.status || ticket.ticket_status || "").toUpperCase();
  if (status === TICKET_STATUS.EXPIRED) return true;

  const expiryMs = Date.parse(getPeriodicTicketExpiry(ticket) || "");
  return Number.isFinite(expiryMs) && expiryMs <= nowMs;
}

export function isPeriodicParkingTicket(slot = {}) {
  return Boolean(getPeriodicTicket(slot));
}

/**
 * Chuẩn hóa thông tin cảnh báo xe đỗ quá giờ để UI và thông báo dùng cùng một nguồn.
 * Giữ nguyên quy ước dữ liệu hiện tại: CRITICAL hoặc thời lượng có "48h" là quá hạn 48h.
 */
export function getHourlyOverstayInfo(slot = {}) {
  const safeSlot = slot ?? {};
  const plate = getPlate(safeSlot);
  const duration = getDuration(safeSlot);
  const isCritical = isCriticalOverstay(safeSlot, duration);
  const isOverstay = Boolean(safeSlot.isOverstay || safeSlot.is_overstay || safeSlot.isOvertime);

  return {
    plate,
    duration,
    isOverstay,
    isCritical,
    severityLabel: getSeverityLabel(isCritical),
  };
}

/**
 * Chuẩn hóa thông tin cảnh báo quá hạn cho xe sử dụng vé định kỳ.
 */
export function getPeriodicOverstayInfo(slot) {
  const safeSlot = slot ?? {};
  const ticket = getPeriodicTicket(safeSlot);
  const isExpired = isExpiredPeriodicTicket(ticket);
  const isOverstay = hasOpenSession(safeSlot) && isExpired;

  return {
    plate: getPlate(safeSlot),
    effectiveTo: getPeriodicTicketExpiry(ticket),
    isExpired,
    isOverstay,
    isCritical: isOverstay,
    severityLabel: isOverstay ? OVERSTAY_LABELS.PERIODIC_EXPIRED : "",
  };
}

function isHourlyOverstay(slot) {
  return Boolean(slot?.isOverstay || slot?.isOvertime);
}

function isPeriodicOverstay(slot) {
  return getPeriodicOverstayInfo(slot).isOverstay;
}

/**
 * Kiểm tra ô đỗ có đang vi phạm quá giờ/quá hạn hay không (phân biệt vé định kỳ và vé vãng lai).
 */
export function isSlotOverstay(slot) {
  if (!slot) return false;
  return isPeriodicParkingTicket(slot)
    ? isPeriodicOverstay(slot)
    : isHourlyOverstay(slot);
}
