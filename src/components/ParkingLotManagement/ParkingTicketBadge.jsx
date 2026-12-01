import { resolveParkingTicketBadge } from "../../utils/parking/parkingTicketCategory";

export default function ParkingTicketBadge({ activeTicket, openSession, selectedSlot }) {
  const { className, text, reason } = resolveParkingTicketBadge({
    activeTicket,
    openSession,
    selectedSlot,
  });

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-bold ${className}`}
      title={reason || undefined}
    >
      {text}
    </span>
  );
}
