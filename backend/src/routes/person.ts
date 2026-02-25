import { Router, Request, Response } from 'express';

import { db } from '../db';
import { person } from '../schema';
import { sql } from 'drizzle-orm';
import type { CreatePersonDto } from '../../../dtos/createPerson.dto';

const router = Router();


// View person details endpoint
router.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await db.select().from(person).where(sql`${person.id} = ${Number(id)}`);
    if (!result || !Array.isArray(result) || result.length === 0) {
      return res.status(404).json({ error: 'Person not found.' });
    }
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch person.' });
  }
});

// List people endpoint with pagination and search
router.get('/', async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 10;
  const offset = (page - 1) * pageSize;
  const q = (req.query.q as string)?.trim();
  const sort = (req.query.sort as string)?.toLowerCase() === 'asc' ? 'asc' : 'desc';
  const status = (req.query.status as string)?.trim();
  try {
    let whereClause = undefined;
    if (q && status) {
      const like = `%${q}%`;
      whereClause = sql`(${person.status} = ${status}) AND (${person.firstName} LIKE ${like} OR ${person.lastName} LIKE ${like} OR ${person.email} LIKE ${like})`;
    } else if (q) {
      const like = `%${q}%`;
      whereClause = sql`${person.firstName} LIKE ${like} OR ${person.lastName} LIKE ${like} OR ${person.email} LIKE ${like}`;
    } else if (status) {
      whereClause = sql`${person.status} = ${status}`;
    }
    const people = await db
      .select()
      .from(person)
      .where(whereClause)
      .orderBy(sql.raw(`created_at ${sort}`))
      .limit(pageSize)
      .offset(offset);
    const countResult = await db
      .select({ count: sql`count(*)` })
      .from(person)
      .where(whereClause);
    const count = Array.isArray(countResult) && countResult.length > 0 ? countResult[0].count : 0;
    res.json({
      data: people,
      page,
      pageSize,
      total: Number(count)
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch people.' });
  }
});

// Delete person endpoint
router.delete('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await db.delete(person).where(sql`${person.id} = ${Number(id)}`);
    // Drizzle ORM returns the number of affected rows for delete
    if (!result || (typeof result === 'number' ? result === 0 : false)) {
      return res.status(404).json({ error: 'Person not found.' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete person.' });
  }
});

// Edit person endpoint
router.put('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const {
    firstName,
    lastName,
    email,
    status,
    phone,
    company,
    roleTitle,
    tags,
    notes,
    source,
    lastContactedAt
  }: CreatePersonDto = req.body;

  // Validate required fields
  if (!firstName || !lastName || !email || !status) {
    return res.status(400).json({ error: 'firstName, lastName, email, and status are required.' });
  }

  // Validate status and source enums
  const validStatus = ['lead', 'active', 'churned'];
  const validSource = ['referral', 'inbound', 'event', 'outbound', 'other'];
  if (!validStatus.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }
  if (source && !validSource.includes(source)) {
    return res.status(400).json({ error: 'Invalid source value.' });
  }

  // Validate email format (simple regex)
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email format.' });
  }

  try {
    const result = await db.update(person)
      .set({
        firstName,
        lastName,
        email,
        status,
        phone,
        company,
        roleTitle,
        tags: Array.isArray(tags) ? tags.join(',') : tags,
        notes,
        source,
        lastContactedAt
      })
      .where(sql`${person.id} = ${Number(id)}`);
    // Drizzle ORM returns the number of affected rows for update
    if (!result || (typeof result === 'number' ? result === 0 : false)) {
      return res.status(404).json({ error: 'Person not found.' });
    }
    res.json({ success: true });
  } catch (err: any) {
    if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Email must be unique.' });
    }
    res.status(500).json({ error: 'Failed to update person.' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const {
    firstName,
    lastName,
    email,
    status,
    phone,
    company,
    roleTitle,
    tags,
    notes,
    source,
    lastContactedAt
  }: CreatePersonDto = req.body;

  // Validate required fields
  if (!firstName || !lastName || !email || !status) {
    return res.status(400).json({ error: 'firstName, lastName, email, and status are required.' });
  }

  // Validate status and source enums
  const validStatus = ['lead', 'active', 'churned'];
  const validSource = ['referral', 'inbound', 'event', 'outbound', 'other'];
  if (!validStatus.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }
  if (source && !validSource.includes(source)) {
    return res.status(400).json({ error: 'Invalid source value.' });
  }

  // Validate email format (simple regex)
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email format.' });
  }

  // Set createdAt
  const createdAt = new Date().toISOString();

  try {
    const result = await db.insert(person).values({
      firstName,
      lastName,
      email,
      status,
      createdAt,
      phone,
      company,
      roleTitle,
      tags: Array.isArray(tags) ? tags.join(',') : tags,
      notes,
      source,
      lastContactedAt
    });
    res.status(201).json({ success: true, person: { firstName, lastName, email, status, createdAt, phone, company, roleTitle, tags, notes, source, lastContactedAt } });
  } catch (err: any) {
    if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Email must be unique.' });
    }
    res.status(500).json({ error: 'Failed to create person.' });
  }
});

export default router;
