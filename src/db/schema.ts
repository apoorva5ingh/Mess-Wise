import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role', { enum: ['student', 'admin'] }).notNull().default('student'),
  room: text('room'),
  walletBalance: real('wallet_balance').notNull().default(0),
  points: integer('points').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
});

export const mealResponses = sqliteTable('meal_responses', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  mealType: text('meal_type', { enum: ['Breakfast', 'Lunch', 'Snacks', 'Dinner'] }).notNull(),
  date: text('date').notNull(), // YYYY-MM-DD
  willAttend: text('will_attend', { enum: ['Yes', 'No', 'Maybe'] }).notNull(),
  hungerLevel: text('hunger_level', { enum: ['Very Hungry', 'As Usual', 'Not So Hungry', 'N/A'] }).default('N/A'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
});

export const wasteLogs = sqliteTable('waste_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  mealType: text('meal_type', { enum: ['Breakfast', 'Lunch', 'Snacks', 'Dinner'] }).notNull(),
  weightGrams: real('weight_grams').notNull(),
  pointsEarned: integer('points_earned').notNull().default(0),
  penaltyAmount: real('penalty_amount').notNull().default(0),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
});

export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  amount: real('amount').notNull(),
  type: text('type', { enum: ['Reward', 'Penalty'] }).notNull(),
  description: text('description').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).notNull(),
});
