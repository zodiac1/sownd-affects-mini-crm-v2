/// <reference path="./types/better-sqlite3.d.ts" />
import Database from 'better-sqlite3';

const sqlitePath = process.env.SQLITE_PATH || '/backend/data/database.sqlite';
const db = new Database(sqlitePath);

function migrate() {
  // Create person table with constraints
  db.prepare(`CREATE TABLE IF NOT EXISTS person (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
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
  
  // Create indexes for query performance
  db.prepare(`CREATE INDEX IF NOT EXISTS email_idx ON person(email)`).run();
  db.prepare(`CREATE INDEX IF NOT EXISTS status_idx ON person(status)`).run();
  db.prepare(`CREATE INDEX IF NOT EXISTS created_at_idx ON person(created_at)`).run();
  
  console.log('Migration complete: person table and indexes ensured.');
}

migrate();
