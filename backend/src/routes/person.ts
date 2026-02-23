import { Router, Request, Response } from 'express';
import { db } from '../db';
import { person } from '../schema';

const router = Router();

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
  } = req.body;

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
