import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';

const sqlite = new Database('sqlite.db');
export const db = drizzle(sqlite, { schema });

// Initialize tables (simplified for demo)
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    name TEXT,
    role TEXT,
    wallet_balance REAL,
    room TEXT,
    password TEXT
  );
  CREATE TABLE IF NOT EXISTS meals (
    id TEXT PRIMARY KEY,
    name TEXT,
    start_time TEXT,
    dish TEXT
  );
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    meal_id TEXT,
    attendance TEXT,
    hunger_level TEXT,
    date TEXT
  );
  CREATE TABLE IF NOT EXISTS waste_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    meal_id TEXT,
    weight REAL,
    points_earned INTEGER,
    penalty_deducted REAL,
    timestamp INTEGER
  );
  CREATE TABLE IF NOT EXISTS alerts (
    id TEXT PRIMARY KEY,
    type TEXT,
    message TEXT,
    status TEXT,
    timestamp INTEGER
  );
`);

// Seed initial meals if empty
const mealCount = sqlite.prepare('SELECT count(*) as count FROM meals').get() as { count: number };
if (mealCount.count === 0) {
  const insertMeal = sqlite.prepare('INSERT INTO meals (id, name, start_time, dish) VALUES (?, ?, ?, ?)');
  insertMeal.run('1', 'Breakfast', '08:00 AM', 'Puri Sabji & Fruits');
  insertMeal.run('2', 'Lunch', '12:30 PM', 'Dal Tadka, Rice & Sabji');
  insertMeal.run('3', 'Snacks', '05:00 PM', 'Tea & Samosa');
  insertMeal.run('4', 'Dinner', '08:30 PM', 'Paneer Butter Masala & Roti');
}

// Seed admin
const adminCount = sqlite.prepare('SELECT count(*) as count FROM users WHERE role = "admin"').get() as { count: number };
if (adminCount.count === 0) {
  sqlite.prepare('INSERT INTO users (id, email, name, role, wallet_balance, room, password) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run('admin-1', 'admin@mess.com', 'Mess Admin', 'admin', 0, 'Office', 'admin123');
}
