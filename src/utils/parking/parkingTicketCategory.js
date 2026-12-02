import {
  PARKING_TICKET_CATEGORY,
  PARKING_TICKET_CATEGORY_CONFIG,
} from "../../constants/parkingTicketConstants.js";
import { parkingTicketContextSchema } from "../../schemas/parkingTicketSchema.js";
import { TICKET_STATUS } from "../ticket/ticketStatus.js";

export function resolveParkingTicketBadge({ activeTicket, openSession, selectedSlot }) {
  const { activeTicket: ticket, openSession: session, selectedSlot: slot } =
    parkingTicketContextSchema.parse({ activeTicket, openSession, selectedSlot });
  const ticketTypeName =
    ticket?.ticket_type_name ||
    ticket?.ticket_type?.name ||
    (typeof ticket?.ticket_type === "string" ? ticket.ticket_type : null) ||
    session?.ticket_type_name ||
    session?.ticket_type?.name ||
    (typeof session?.ticket_type === "string" ? session.ticket_type : null) ||
    slot?.ticket_type_name ||
    slot?.active_reservation?.ticket_type_name ||
    (typeof slot?.active_reservation?.ticket_type === "string"
      ? slot.active_reservation.ticket_type
      : null) ||
    slot?.activeReservation?.ticket_type_name ||
    (typeof slot?.activeReservation?.ticket_type === "string"
      ? slot.activeReservation.ticket_type
      : null) ||
    null;
  const isReserved = slot?.status === "RESERVED";
  const hasOpenSession = Boolean(session);
  const hasActiveTicket = Boolean(ticket || ticketTypeName);
  const isExpiredTicket =
    [ticket?.status, session?.ticket_status].some(
      (status) => String(status || "").toUpperCase() === TICKET_STATUS.EXPIRED
    ) ||
    [ticket?.effective_to, session?.ticket_effective_to].some(
      (effectiveTo) => effectiveTo && new Date(effectiveTo).getTime() <= Date.now()
    );
  let category = PARKING_TICKET_CATEGORY.UNKNOWN;

  if (isExpiredTicket) {
    category = PARKING_TICKET_CATEGORY.EXPIRED;
  } else if (isReserved) {
    category = PARKING_TICKET_CATEGORY.RESERVED;
  } else if (hasActiveTicket) {
    category = PARKING_TICKET_CATEGORY.PERIODIC;
  } else if (hasOpenSession) {
    category = PARKING_TICKET_CATEGORY.CASUAL;
  } else if (!ticketTypeName) {
    category = PARKING_TICKET_CATEGORY.DATA_ERROR;
  }

  const config = PARKING_TICKET_CATEGORY_CONFIG[category];
  return {
    className: config.className,
    text: ticketTypeName ? `${config.label} — ${ticketTypeName}` : config.label,
    reason:
      category === PARKING_TICKET_CATEGORY.DATA_ERROR
        ? "Slot detail không có active_ticket hoặc open_session.ticket_type_name/ticket_status."
        : null,
  };
}
