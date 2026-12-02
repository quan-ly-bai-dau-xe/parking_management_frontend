import { z } from "zod";

const ticketTypeSchema = z
  .union([
    z.object({ name: z.string().trim().min(1).nullable().optional() }),
    z.string().trim().min(1),
  ])
  .nullable()
  .optional();

export const parkingTicketContextSchema = z.object({
  activeTicket: z
    .object({
      ticket_type_name: z.string().trim().min(1).nullable().optional(),
      ticket_type: ticketTypeSchema,
      status: z.string().nullable().optional(),
      effective_to: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  openSession: z
    .object({
      ticket_type_name: z.string().trim().min(1).nullable().optional(),
      ticket_type: ticketTypeSchema,
      ticket_status: z.string().nullable().optional(),
      ticket_effective_to: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  selectedSlot: z
    .object({
      status: z.string().nullable().optional(),
      ticket_type_name: z.string().trim().min(1).nullable().optional(),
      ticket_type: ticketTypeSchema,
      active_reservation: z
        .object({
          ticket_type_name: z.string().trim().min(1).nullable().optional(),
          ticket_type: ticketTypeSchema,
        })
        .nullable()
        .optional(),
      activeReservation: z
        .object({
          ticket_type_name: z.string().trim().min(1).nullable().optional(),
          ticket_type: ticketTypeSchema,
        })
        .nullable()
        .optional(),
    })
    .nullable()
    .optional(),
});
