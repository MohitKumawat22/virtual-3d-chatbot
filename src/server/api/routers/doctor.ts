import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export const doctorRouter = createTRPCRouter({
  getAll: publicProcedure.query(({ ctx }) => {
    return ctx.prisma.doctor.findMany({
      orderBy: { rating: 'desc' }
    });
  }),
  getNearestDoctors: publicProcedure
    .input(z.object({
      latitude: z.number().optional().nullable(),
      longitude: z.number().optional().nullable(),
      specialty: z.string().optional().nullable(),
    }))
    .query(async ({ ctx, input }) => {
      const doctors = await ctx.prisma.doctor.findMany({
        where: input.specialty ? { specialty: input.specialty } : undefined,
      });

      // If lat/lng provided, calculate distance
      if (input.latitude != null && input.longitude != null) {
        return doctors.map(doc => {
          let distance = null;
          if (doc.latitude != null && doc.longitude != null) {
            // Haversine formula
            const R = 6371; // Radius of the earth in km
            const dLat = (doc.latitude - input.latitude) * (Math.PI / 180);
            const dLon = (doc.longitude - input.longitude) * (Math.PI / 180);
            const a = 
              Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(input.latitude * (Math.PI / 180)) * Math.cos(doc.latitude * (Math.PI / 180)) * 
              Math.sin(dLon / 2) * Math.sin(dLon / 2); 
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
            distance = R * c; // Distance in km
          }
          return { ...doc, distance };
        }).sort((a, b) => {
          if (a.distance === null && b.distance === null) return 0;
          if (a.distance === null) return 1;
          if (b.distance === null) return -1;
          return a.distance - b.distance;
        });
      }

      return doctors.map(doc => ({ ...doc, distance: null }));
    }),
});
