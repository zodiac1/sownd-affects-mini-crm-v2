/// <reference path="./types/better-sqlite3.d.ts" />
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import fs from 'fs';

const sqlitePath = process.env.SQLITE_PATH || '/backend/data/database.sqlite';
const dir = require('path').dirname(sqlitePath);
if (!fs.existsSync(dir)) {
	fs.mkdirSync(dir, { recursive: true });
}
const sqlite = new Database(sqlitePath);

export const db = drizzle(sqlite);
