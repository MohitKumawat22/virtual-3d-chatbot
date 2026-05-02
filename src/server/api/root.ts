import { createTRPCRouter } from "~/server/api/trpc";
import { conversationRouter } from "./routers/conversation";
import { userRouter } from "./routers/user";
import { doctorRouter } from "./routers/doctor";
import { appointmentRouter } from "./routers/appointment";
/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  conversation: conversationRouter,
  user: userRouter,
  doctor: doctorRouter,
  appointment: appointmentRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
