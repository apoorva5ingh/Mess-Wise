import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  role: text('role', { enum: ['student', 'admin'] }).default('student'),
  walletBalance: real('wallet_balance').default(500.0),
  room: text('room'),
  password: text('password').notNull(), // Simple session simulation
});

export const meals = sqliteTable('meals', {
  id: text('id').primaryKey(),
  name: text('name').notNull(), // Breakfast, Lunch, Snacks, Dinner
  startTime: text('start_time').notNull(),
  dish: text('dish').notNull(),
});

export const bookings = sqliteTable('bookings', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  mealId: text('meal_id').references(() => meals.id),
  attendance: text('attendance', { enum: ['Yes', 'No', 'Maybe'] }),
  hungerLevel: text('hunger_level', { enum: ['Very Hungry', 'As Usual', 'Not So Hungry'] }),
  date: text('date').notNull(), // YYYY-MM-DD
});

export const wasteLogs = sqliteTable('waste_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  mealId: text('meal_id').references(() => meals.id),
  weight: real('weight').notNull(), // weight in grams
  pointsEarned: integer('points_earned').default(0),
  penaltyDeducted: real('penalty_deducted').default(0),
  timestamp: integer('timestamp').notNull(),
});

export const alerts = sqliteTable('alerts', {
  id: text('id').primaryKey(),
  type: text('type', { enum: ['HighWaste', 'LowBalance'] }).notNull(),
  message: text('message').notNull(),
  status: text('status', { enum: ['Active', 'Resolved'] }).default('Active'),
  createdAt: integer('timestamp').notNull(),
});
