export const TICKET_STATUS = Object.freeze({
  ACTIVE: "ACTIVE",
  RENEWING: "RENEWING",
  EXPIRED: "EXPIRED",
  CANCELLED: "CANCELLED",
  TERMINATED: "TERMINATED",
});

export function getTicketStatus(ticket) {
  const status = String(ticket?.status || "").toUpperCase();
  if (
    ticket?.effective_to &&
    new Date(ticket.effective_to).getTime() <= Date.now() &&
    [TICKET_STATUS.ACTIVE, TICKET_STATUS.RENEWING].includes(status)
  ) {
    return TICKET_STATUS.EXPIRED;
  }
  return status || TICKET_STATUS.EXPIRED;
}

export function isTicketActive(ticket) {
  return [TICKET_STATUS.ACTIVE, TICKET_STATUS.RENEWING].includes(getTicketStatus(ticket));
}

export function isTicketExpired(ticket) {
  return getTicketStatus(ticket) === TICKET_STATUS.EXPIRED;
}

export function isTicketCancelled(ticket) {
  return [TICKET_STATUS.CANCELLED, TICKET_STATUS.TERMINATED].includes(getTicketStatus(ticket));
}
