import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const person = sqliteTable('person', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  email: text('email').notNull(),
  status: text('status').notNull(), // lead | active | churned
  createdAt: text('created_at').notNull(), // ISO string

  // Optional fields
  phone: text('phone'),
  company: text('company'),
  roleTitle: text('role_title'),
  tags: text('tags'), // For now, store as comma-separated string
  notes: text('notes'),
  source: text('source'), // referral | inbound | event | outbound | other
  lastContactedAt: text('last_contacted_at'), // ISO string
});
