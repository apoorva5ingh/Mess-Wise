import { initTRPC, TRPCError } from '@trpc/server';
import { z } from 'zod';
import { crypto } from 'node:crypto';
import { db } from '../db';
import { users, bookings, wasteLogs, meals, alerts } from '../db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';

const t = initTRPC.create();

export const appRouter = t.router({
  // Auth
  login: t.procedure
    .input(z.object({ email: z.string(), password: z.string() }))
    .mutation(async ({ input }) => {
      const user = await db.query.users.findFirst({
        where: eq(users.email, input.email),
      });
      if (!user || user.password !== input.password) {
        throw new TRPCError({ code: 'UNAUTHORIZED' });
      }
      return user;
    }),

  // Student Section
  getMeals: t.procedure.query(async () => {
    return await db.query.meals.findMany();
  }),

  bookMeal: t.procedure
    .input(z.object({
      userId: z.string(),
      mealId: z.string(),
      attendance: z.enum(['Yes', 'No', 'Maybe']),
      hungerLevel: z.enum(['Very Hungry', 'As Usual', 'Not So Hungry']).optional(),
      date: z.string(),
    }))
    .mutation(async ({ input }) => {
      const id = crypto.randomUUID();
      await db.insert(bookings).values({
        id,
        ...input,
      });
      return { success: true };
    }),

  getStudentStats: t.procedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input }) => {
      const logs = await db.query.wasteLogs.findMany({
        where: eq(wasteLogs.userId, input.userId),
        orderBy: [desc(wasteLogs.timestamp)],
        limit: 10,
      });
      const user = await db.query.users.findFirst({ where: eq(users.id, input.userId) });
      return { logs, walletBalance: user?.walletBalance || 0 };
    }),

  // Admin Section
  getAdminDashboard: t.procedure.query(async () => {
    const totalWaste = await db.select({ value: sql`sum(${wasteLogs.weight})` }).from(wasteLogs);
    const activeAlerts = await db.query.alerts.findMany({
      where: eq(alerts.status, 'Active'),
      orderBy: [desc(alerts.createdAt)],
    });
    const allUsers = await db.query.users.findMany();
    const wasteHistory = await db.query.wasteLogs.findMany({
       limit: 20,
       orderBy: [desc(wasteLogs.timestamp)]
    });

    return {
      totalWaste: totalWaste[0]?.value || 0,
      activeAlerts,
      studentCount: allUsers.length,
      wasteHistory
    };
  }),

  resolveAlert: t.procedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await db.update(alerts).set({ status: 'Resolved' }).where(eq(alerts.id, input.id));
      return { success: true };
    })
});

export type AppRouter = typeof appRouter;
