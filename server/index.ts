import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { trpcServer } from '@trpc/server/adapters/fetch';
import { appRouter } from './router';
import { createContext } from './context';
import { db } from '../db';
import { wasteLogs, alerts, users } from '../db/schema';
import { eq, gt, count, sql } from 'drizzle-orm';
import { crypto } from 'node:crypto';

const app = new Hono();

// IoT Endpoint for Waste Logging
app.post('/api/waste', async (c) => {
  const body = await c.req.json();
  const { userId, mealId, weight } = body;

  let points = 0;
  let penalty = 0;

  if (weight < 50) points = 10;
  else if (weight > 150) penalty = 5;

  const logId = crypto.randomUUID();
  await db.insert(wasteLogs).values({
    id: logId,
    userId,
    mealId,
    weight,
    pointsEarned: points,
    penaltyDeducted: penalty,
    timestamp: Date.now(),
  });

  // Update user balance
  if (penalty > 0) {
    const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
    if (user) {
      await db.update(users).set({ 
        walletBalance: (user.walletBalance || 0) - penalty 
      }).where(eq(users.id, userId));
    }
  }

  // Admin Alert System Logic
  // 1. Check for high waste (>150g)
  if (weight > 200) { // Severe case example
    await db.insert(alerts).values({
      id: crypto.randomUUID(),
      type: 'HighWaste',
      message: `Critically high waste incident: ${weight}g from Room ${body.room || 'Unknown'}`,
      createdAt: Date.now(),
    });
  }

  // 2. Periodic check for low balances (run here for simplicity)
  const lowBalanceUsers = await db.query.users.findMany({
    where: sql`${users.walletBalance} < 50`
  });
  
  if (lowBalanceUsers.length > 5) {
    await db.insert(alerts).values({
      id: crypto.randomUUID(),
      type: 'LowBalance',
      message: `${lowBalanceUsers.length} students have low wallet balances (< ₹50)`,
      createdAt: Date.now(),
    });
  }

  return c.json({ success: true, points, penalty });
});

// tRPC Adapter
app.use('/trpc/*', (c) => {
  return trpcServer({
    router: appRouter,
    createContext: createContext(c),
    endpoint: '/trpc',
  })(c.req.raw);
});

console.log('Server running on port 3001');
serve({ fetch: app.fetch, port: 3001 });
