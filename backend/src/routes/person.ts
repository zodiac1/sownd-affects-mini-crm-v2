import { Router, Request, Response } from 'express';

import { PersonRepository } from '../models';
import { validateIdParam, validatePaginationParams, validateListParams, validatePersonData } from '../middleware/validatePersonRequest';

const router = Router();


// View person details endpoint
router.get('/:id', validateIdParam, async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const result = await PersonRepository.findById(Number(id));
    if (!result) {
      return res.status(404).json({ error: 'Person not found.' });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch person.' });
  }
});

// List people endpoint with pagination and search
router.get('/', validatePaginationParams, validateListParams, async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = Math.min(parseInt(req.query.pageSize as string) || 10, 100); // Cap at 100
  const q = (req.query.q as string)?.trim();
  const status = (req.query.status as string)?.trim();
  const sortParam = (req.query.sort as string)?.toLowerCase();
  const sort = sortParam === 'asc' ? 'asc' : 'desc';
  
  try {
    const response = await PersonRepository.findAll({
      page,
      pageSize,
      search: q,
      status,
      sort
    });
    res.json(response);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch people.' });
  }
});

// Delete person endpoint
router.delete('/:id', validateIdParam, async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    await PersonRepository.delete(Number(id));
    res.json({ success: true });
  } catch (err: any) {
    if (err.message === 'Person not found') {
      return res.status(404).json({ error: 'Person not found.' });
    }
    res.status(500).json({ error: 'Failed to delete person.' });
  }
});

// Edit person endpoint
router.put('/:id', validateIdParam, validatePersonData, async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    await PersonRepository.update(Number(id), req.body);
    res.json({ success: true });
  } catch (err: any) {
    if (err.message === 'Person not found') {
      return res.status(404).json({ error: 'Person not found.' });
    }
    if (err.message === 'Email must be unique') {
      return res.status(409).json({ error: 'Email must be unique.' });
    }
    res.status(500).json({ error: 'Failed to update person.' });
  }
});

router.post('/', validatePersonData, async (req: Request, res: Response) => {
  try {
    const createdPerson = await PersonRepository.create(req.body);
    res.status(201).json({ success: true, person: createdPerson });
  } catch (err: any) {
    if (err.message === 'Email must be unique') {
      return res.status(409).json({ error: 'Email must be unique.' });
    }
    res.status(500).json({ error: 'Failed to create person.' });
  }
});

export default router;
