import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { initTRPC, TRPCError } from '@trpc/server';
import { z } from 'zod';
import { db, initDb } from './src/db/index';
import * as schema from './src/db/schema';
import { eq, desc, sql } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { cors } from 'hono/cors';
import { serveStatic } from '@hono/node-server/serve-static';

// Initialize DB
initDb();

// --- tRPC Setup ---
const t = initTRPC.create();
const publicProcedure = t.procedure;

const authProcedure = publicProcedure
  .input(z.object({ userId: z.string() }))
  .use(async (opts) => {
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, opts.input.userId),
    });

    if (!user) {
      throw new TRPCError({ code: 'UNAUTHORIZED', message: 'User not found' });
    }

    return opts.next({ ctx: { user } });
  });

// --- App Router ---
const appRouter = t.router({
  login: publicProcedure
    .input(z.object({ email: z.string().email(), password: z.string() }))
    .mutation(async ({ input }) => {
      let user = await db.query.users.findFirst({
        where: eq(schema.users.email, input.email),
      });

      if (!user) {
        const id = uuidv4();
        const isAdmin = input.email.includes('admin');

        await db.insert(schema.users).values({
          id,
          name: isAdmin ? 'Admin User' : 'Student',
          email: input.email,
          password: input.password,
          role: isAdmin ? 'admin' : 'student',
          room: isAdmin ? null : 'Room 302-B',
          createdAt: new Date(),
          walletBalance: 500,
          points: 0,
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
      date: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      await db.insert(schema.mealResponses).values({
        id: uuidv4(),
        ...input,
        userId: ctx.user.id,
        timestamp: new Date(),
      });
      return { success: true };
    }),

  getStudentStats: authProcedure.query(async ({ ctx }) => {
    const [logs, transactions] = await Promise.all([
      db.query.wasteLogs.findMany({
        where: eq(schema.wasteLogs.userId, ctx.user.id),
        orderBy: [desc(schema.wasteLogs.timestamp)],
        limit: 10,
      }),
      db.query.transactions.findMany({
        where: eq(schema.transactions.userId, ctx.user.id),
        orderBy: [desc(schema.transactions.timestamp)],
        limit: 10,
      })
    ]);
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
      totalPoints: ctx.user.points ?? 0,
      avgWaste: waste.reduce((acc, curr) => acc + curr.weightGrams, 0) / (waste.length || 1),
    };
  }),

  getAdminDashboard: publicProcedure.query(async () => {
    const users = await db.query.users.findMany({ where: eq(schema.users.role, 'student') });
    const totalWaste = await db.select({ sum: sql<number>`sum(weight_grams)` }).from(schema.wasteLogs);
    const recent = await db.query.mealResponses.findMany({
      limit: 50,
      orderBy: [desc(schema.mealResponses.timestamp)],
    });

    return {
      studentCount: users.length,
      totalWasteGrams: totalWaste[0]?.sum || 0,
      recentActivity: recent,
    };
  }),
});

export type AppRouter = typeof appRouter;

// --- Hono App Initialization ---
const app = new Hono();

// Middleware
app.use('*', cors());

// Health Check
app.get('/health', (c) => c.text('Server is running 🚀'));

// IoT Endpoint (Unified Logic)
app.post('/api/iot/waste', async (c) => {
  try {
    const body = await c.req.json();
    const { userId, weightGrams, mealType } = body;

    // Optional: Keep the logic for points/penalties but use defaults if missing
    const weight = Number(weightGrams) || 0;
    let points = weight < 50 ? 10 : 0;
    let penalty = weight > 150 ? 5 : 0;

    await db.insert(schema.wasteLogs).values({
      id: uuidv4(),
      userId: userId || "test-user",
      mealType: mealType || "Lunch",
      weightGrams: weight,
      pointsEarned: points,
      penaltyAmount: penalty,
      timestamp: new Date(),
    });

    // Update user balance/points if userId exists and is valid
    if (userId && userId !== "test-user") {
      if (points > 0) {
        await db.update(schema.users).set({ points: sql`${schema.users.points} + ${points}` }).where(eq(schema.users.id, userId));
      }
      if (penalty > 0) {
        await db.update(schema.users).set({ walletBalance: sql`${schema.users.walletBalance} - ${penalty}` }).where(eq(schema.users.id, userId));
      }
    }

    return c.json({ success: true });
  } catch (err) {
    console.error('IoT ERROR:', err);
    return c.json({ error: 'Internal Server Error' }, 500);
  }
});

// tRPC Handler
app.use('/trpc/*', async (c) => {
  return fetchRequestHandler({
    endpoint: '/trpc',
    req: c.req.raw,
    router: appRouter,
    createContext: () => ({}),
  });
});

// --- Static File Serving (For Production) ---
// Note: Ensure your frontend build is in the /dist folder
app.use('/*', serveStatic({ root: './dist' }));
app.get('*', serveStatic({ path: './dist/index.html' }));

// Start Server
const port = Number(process.env.PORT) || 3000;
serve({
  fetch: app.fetch,
  port: port,
});

console.log(`Server running on port ${port}`);
