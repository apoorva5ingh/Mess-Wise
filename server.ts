import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { trpcServer } from '@trpc/server/adapters/fetch';
import { initTRPC, TRPCError } from '@trpc/server';
import { z } from 'zod';
import { db, initDb } from './src/db/index';
import * as schema from './src/db/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { cors } from 'hono/cors';
import { serveStatic } from '@hono/node-server/serve-static';

// Initialize DB
initDb();

const t = initTRPC.create();
const publicProcedure = t.procedure;

const authProcedure = publicProcedure.input(z.object({ userId: z.string() })).use(async (opts) => {
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, opts.input.userId),
  });
  if (!user) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return opts.next({ ctx: { user } });
});

const appRouter = t.router({
  login: publicProcedure
    .input(z.object({ email: z.string().email(), password: z.string() }))
    .mutation(async ({ input }) => {
      let user = await db.query.users.findFirst({
        where: eq(schema.users.email, input.email),
      });

      if (!user) {
        const id = uuidv4();
        const isDefaultAdmin = input.email.includes('admin');
        await db.insert(schema.users).values({
          id,
          name: isDefaultAdmin ? 'Admin User' : 'Student Alex',
          email: input.email,
          password: input.password,
          role: isDefaultAdmin ? 'admin' : 'student',
          room: isDefaultAdmin ? null : 'Room 302-B',
          createdAt: new Date(),
          walletBalance: 500,
        });
        user = await db.query.users.findFirst({ where: eq(schema.users.id, id) });
      }

      return user;
    }),

  getProfile: authProcedure.query(({ ctx }) => ctx.user),

  submitMealResponse: authProcedure
    .input(z.object({ 
      mealType: z.enum(['Breakfast', 'Lunch', 'Snacks', 'Dinner']),
      willAttend: z.enum(['Yes', 'No', 'Maybe']),
      hungerLevel: z.enum(['Very Hungry', 'As Usual', 'Not So Hungry', 'N/A']),
      date: z.string() 
    }))
    .mutation(async ({ input, ctx }) => {
      const id = uuidv4();
      await db.insert(schema.mealResponses).values({
        id,
        userId: ctx.user.id,
        ...input,
        timestamp: new Date(),
      });
      return { success: true };
    }),

  getStudentStats: authProcedure.query(async ({ ctx }) => {
    const logs = await db.query.wasteLogs.findMany({
      where: eq(schema.wasteLogs.userId, ctx.user.id),
      orderBy: [desc(schema.wasteLogs.timestamp)],
      limit: 10,
    });

    const transactions = await db.query.transactions.findMany({
      where: eq(schema.transactions.userId, ctx.user.id),
      orderBy: [desc(schema.transactions.timestamp)],
      limit: 10,
    });

    return { logs, transactions };
  }),

  getAnalytics: authProcedure.query(async ({ ctx }) => {
    const responses = await db.query.mealResponses.findMany({
      where: eq(schema.mealResponses.userId, ctx.user.id),
    });

    const waste = await db.query.wasteLogs.findMany({
      where: eq(schema.wasteLogs.userId, ctx.user.id),
    });

    return {
      totalMeals: responses.length,
      attendanceRate: (responses.filter(r => r.willAttend === 'Yes').length / (responses.length || 1)) * 100,
      totalPoints: ctx.user.points,
      avgWaste: waste.reduce((acc, curr) => acc + curr.weightGrams, 0) / (waste.length || 1),
    };
  }),

  getAdminDashboard: publicProcedure.query(async () => {
    const allUsers = await db.query.users.findMany({ where: eq(schema.users.role, 'student') });
    const totalWasteResult = await db.select({ sum: sql<number>`sum(weight_grams)` }).from(schema.wasteLogs);
    const recentResponses = await db.query.mealResponses.findMany({ limit: 50, orderBy: [desc(schema.mealResponses.timestamp)] });
    
    return {
      studentCount: allUsers.length,
      totalWasteGrams: totalWasteResult[0]?.sum || 0,
      recentActivity: recentResponses,
    };
  }),
});

export type AppRouter = typeof appRouter;

const app = new Hono();

app.use('*', cors());

// IoT Endpoint
app.post('/api/iot/waste', async (c) => {
  try {
    const body = await c.req.json();
    const data = z.object({
      userId: z.string(),
      weightGrams: z.number(),
      mealType: z.enum(['Breakfast', 'Lunch', 'Snacks', 'Dinner']),
    }).parse(body);

    const user = await db.query.users.findFirst({ where: eq(schema.users.id, data.userId) });
    if (!user) return c.json({ error: 'User not found' }, 404);

    let pointsEarned = 0;
    let penaltyAmount = 0;
    let msg = "";

    if (data.weightGrams < 50) {
      pointsEarned = 10;
      msg = "Great job! Clean plate reward.";
    } else if (data.weightGrams > 150) {
      penaltyAmount = 5;
      msg = "High waste detected. Penalty applied.";
    } else {
      msg = "Moderate waste. Try harder next time!";
    }

    await db.insert(schema.wasteLogs).values({
      id: uuidv4(),
      userId: data.userId,
      mealType: data.mealType,
      weightGrams: data.weightGrams,
      pointsEarned,
      penaltyAmount,
      timestamp: new Date(),
    });

    if (pointsEarned > 0) {
      await db.update(schema.users).set({ points: sql`${schema.users.points} + ${pointsEarned}` }).where(eq(schema.users.id, data.userId));
      await db.insert(schema.transactions).values({ id: uuidv4(), userId: data.userId, amount: pointsEarned, type: 'Reward', description: 'Clean Plate Bonus', timestamp: new Date() });
    }

    if (penaltyAmount > 0) {
      await db.update(schema.users).set({ walletBalance: sql`${schema.users.walletBalance} - ${penaltyAmount}` }).where(eq(schema.users.id, data.userId));
      await db.insert(schema.transactions).values({ id: uuidv4(), userId: data.userId, amount: -penaltyAmount, type: 'Penalty', description: 'Excessive Waste Penalty', timestamp: new Date() });
    }

    return c.json({ success: true, message: msg });
  } catch (err) {
    return c.json({ error: 'Invalid payload' }, 400);
  }
});

// tRPC
app.use('/trpc/*', async (c) => {
  return trpcServer({
    router: appRouter,
    createContext: () => ({}),
    req: c.req.raw,
  });
});

// Serve frontend
app.use('/*', serveStatic({ root: './dist' }));
app.get('*', serveStatic({ path: './dist/index.html' }));

serve({
  fetch: app.fetch,
  port: 3000,
});

console.log('Server running on http://localhost:3000');
