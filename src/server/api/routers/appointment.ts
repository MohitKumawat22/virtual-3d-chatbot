import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { APPOINTMENT_STATUS } from "@prisma/client";

export const appointmentRouter = createTRPCRouter({
  book: protectedProcedure
    .input(z.object({
      doctorId: z.string(),
      dateTime: z.date(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.prisma.appointment.create({
        data: {
          userId: ctx.session.user.id,
          doctorId: input.doctorId,
          dateTime: input.dateTime,
          notes: input.notes,
          status: "CONFIRMED",
        },
      });
    }),

  getUserAppointments: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.appointment.findMany({
      where: { userId: ctx.session.user.id },
      include: { Doctor: true },
      orderBy: { dateTime: 'desc' },
    });
  }),
});
