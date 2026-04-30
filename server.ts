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

// tRPC setup
const t = initTRPC.create();
const publicProcedure = t.procedure;

const authProcedure = publicProcedure
  .input(z.object({ userId: z.string() }))
  .use(async (opts) => {
    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, opts.input.userId),
    });

    if (!user) {
      throw new TRPCError({ code: 'UNAUTHORIZED' });
    }

    return opts.next({ ctx: { user } });
  });

// Router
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

        user = await db.query.users.findFirst({
          where: eq(schema.users.id, id),
        });
      }

      return user;
    }),

  getProfile: authProcedure.query(({ ctx }) => ctx.user),

  submitMealResponse: authProcedure
    .input(
      z.object({
        mealType: z.enum(['Breakfast', 'Lunch', 'Snacks', 'Dinner']),
        willAttend: z.enum(['Yes', 'No', 'Maybe']),
        hungerLevel: z.enum([
          'Very Hungry',
          'As Usual',
          'Not So Hungry',
          'N/A',
        ]),
        date: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await db.insert(schema.mealResponses).values({
        id: uuidv4(),
        ...input, // spread first
        userId: ctx.user.id, // then override safely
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
      attendanceRate:
        (responses.filter((r) => r.willAttend === 'Yes').length /
          (responses.length || 1)) *
        100,
      totalPoints: ctx.user.points ?? 0,
      avgWaste:
        waste.reduce((acc, curr) => acc + curr.weightGrams, 0) /
        (waste.length || 1),
    };
  }),

  getAdminDashboard: publicProcedure.query(async () => {
    const users = await db.query.users.findMany({
      where: eq(schema.users.role, 'student'),
    });

    const totalWaste = await db
      .select({ sum: sql<number>`sum(weight_grams)` })
      .from(schema.wasteLogs);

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

// Hono app
const app = new Hono();

app.use('*', cors());

// IoT Endpoint
app.post('/api/iot/waste', async (c) => {
  try {
    const body = await c.req.json();

    const data = z
      .object({
        userId: z.string(),
        weightGrams: z.number(),
        mealType: z.enum(['Breakfast', 'Lunch', 'Snacks', 'Dinner']),
      })
      .parse(body);

    const user = await db.query.users.findFirst({
      where: eq(schema.users.id, data.userId),
    });

    if (!user) return c.json({ error: 'User not found' }, 404);

    let points = 0;
    let penalty = 0;

    if (data.weightGrams < 50) {
      points = 10;
    } else if (data.weightGrams > 150) {
      penalty = 5;
    }

    await db.insert(schema.wasteLogs).values({
      id: uuidv4(),
      userId: data.userId,
      mealType: data.mealType,
      weightGrams: data.weightGrams,
      pointsEarned: points,
      penaltyAmount: penalty,
      timestamp: new Date(),
    });

    if (points > 0) {
      await db
        .update(schema.users)
        .set({ points: sql`${schema.users.points} + ${points}` })
        .where(eq(schema.users.id, data.userId));
    }

    if (penalty > 0) {
      await db
        .update(schema.users)
        .set({ walletBalance: sql`${schema.users.walletBalance} - ${penalty}` })
        .where(eq(schema.users.id, data.userId));
    }

    return c.json({ success: true });
  } 
  catch (err) {
  console.error('IoT ERROR:', err);
  return c.json({ error: 'Internal Server Error' }, 500);
}
   
});

// tRPC handler
app.use('/trpc/*', async (c) => {
  return fetchRequestHandler({
    endpoint: '/trpc',
    req: c.req.raw,
    router: appRouter,
    createContext: () => ({}),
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
app.get('/', (c) => {
  return c.text('Server is running 🚀');
});

app.post('/test-login', async (c) => {
  const body = await c.req.json();

  const id = uuidv4();

  await db.insert(schema.users).values({
    id,
    name: 'Test User',
    email: body.email,
    password: body.password,
    role: 'student',
    room: 'Room 101',
    createdAt: new Date(),
    walletBalance: 500,
    points: 0,
  });

  return c.json({ userId: id });
});

app.post('/test-login', async (c) => {
  const body = await c.req.json();

  const id = uuidv4();

  await db.insert(schema.users).values({
    id,
    name: 'Test User',
    email: body.email,
    password: body.password,
    role: 'student',
    room: 'Room 101',
    createdAt: new Date(),
    walletBalance: 500,
    points: 0,
  });

  return c.json({ userId: id });
});




   app.post('/api/iot/waste', async (c) => {
  try {
    const body = await c.req.json();

    // 🔹 HARD FIX: skip user check
    await db.insert(schema.wasteLogs).values({
      id: uuidv4(),
      userId: body.userId || "test-user",
      mealType: body.mealType || "Lunch",
      weightGrams: Number(body.weightGrams) || 0,
      pointsEarned: 0,
      penaltyAmount: 0,
      timestamp: new Date(),
    });

    return c.json({ success: true });
  } catch (err) {
    console.error(err);
    return c.json({ error: "fail" }, 500);
  }
});