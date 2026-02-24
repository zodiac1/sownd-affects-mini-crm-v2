/// <reference path="./types/better-sqlite3.d.ts" />
import Database from 'better-sqlite3';

const sqlitePath = process.env.SQLITE_PATH || '/backend/data/database.sqlite';
const db = new Database(sqlitePath);

function migrate() {
  db.prepare(`CREATE TABLE IF NOT EXISTS person (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    phone TEXT,
    company TEXT,
    role_title TEXT,
    tags TEXT,
    notes TEXT,
    source TEXT,
    last_contacted_at TEXT
  )`).run();
  console.log('Migration complete: person table ensured.');
}

migrate();
