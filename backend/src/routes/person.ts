import { Router, Request, Response } from 'express';

import { PersonRepository } from '../models';
import { validateIdParam, validatePaginationParams, validateListParams, validatePersonData, validatePersonUpdateData } from '../middleware/validatePersonRequest';
import { isError } from '../utils/typeGuards';
import { MAX_PAGE_SIZE, DEFAULT_PAGE_SIZE, DEFAULT_SORT_ORDER } from '../config/constants';

const router = Router();

/**
 * GET /api/person/:id
 * Retrieves a single person by their ID
 * @returns {Person} The person object if found, or 404 if not found
 */
router.get('/:id', validateIdParam, async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const result = await PersonRepository.findById(Number(id));
    if (!result) {
      return res.status(404).json({ error: 'Person not found' });
    }
    res.json(result);
  } catch (err) {
    if (isError(err) && err.message.includes('Invalid ID')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to fetch person' });
  }
});

/**
 * GET /api/person
 * Lists all people with optional pagination, search, and filtering
 * @query {number} page - Page number (default: 1)
 * @query {number} pageSize - Items per page (default: 10, max: 100)
 * @query {string} q - Search query for name or email
 * @query {string} status - Filter by status (lead, active, churned)
 * @query {string} sort - Sort order: 'asc' or 'desc' (default: 'desc')
 * @returns {PersonListResponse} Paginated list of people
 */
router.get('/', validatePaginationParams, validateListParams, async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = Math.min(parseInt(req.query.pageSize as string) || DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  const q = (req.query.q as string)?.trim();
  const status = (req.query.status as string)?.trim();
  const sortParam = (req.query.sort as string)?.toLowerCase();
  const sort = sortParam === 'asc' ? 'asc' : DEFAULT_SORT_ORDER;
  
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
    res.status(500).json({ error: 'Failed to fetch people' });
  }
});

/**
 * DELETE /api/person/:id
 * Deletes a person by their ID
 * @param {number} id - The person's ID
 * @returns {object} Success status
 */
router.delete('/:id', validateIdParam, async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    await PersonRepository.delete(Number(id));
    res.json({ success: true });
  } catch (err) {
    if (isError(err)) {
      if (err.message === 'Person not found') {
        return res.status(404).json({ error: 'Person not found' });
      }
      if (err.message.includes('Invalid ID')) {
        return res.status(400).json({ error: err.message });
      }
    }
    res.status(500).json({ error: 'Failed to delete person' });
  }
});

/**
 * PUT /api/person/:id
 * Updates an existing person's information
 * @param {number} id - The person's ID
 * @body {PersonCreateRequest} Person data to update (all fields optional)
 * @returns {object} Success status
 */
router.put('/:id', validateIdParam, validatePersonUpdateData, async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    await PersonRepository.update(Number(id), req.body);
    res.json({ success: true });
  } catch (err) {
    if (isError(err)) {
      if (err.message === 'Person not found') {
        return res.status(404).json({ error: 'Person not found' });
      }
      if (err.message === 'Email must be unique') {
        return res.status(409).json({ error: 'Email must be unique' });
      }
      if (err.message.includes('Invalid')) {
        return res.status(400).json({ error: err.message });
      }
    }
    res.status(500).json({ error: 'Failed to update person' });
  }
});

/**
 * POST /api/person
 * Creates a new person
 * @body {PersonCreateRequest} Person data
 * @returns {object} Created person object with success status
 */
router.post('/', validatePersonData, async (req: Request, res: Response) => {
  try {
    const createdPerson = await PersonRepository.create(req.body);
    res.status(201).json({ success: true, person: createdPerson });
  } catch (err) {
    if (isError(err)) {
      if (err.message === 'Email must be unique') {
        return res.status(409).json({ error: 'Email must be unique' });
      }
      if (err.message.includes('Invalid')) {
        return res.status(400).json({ error: err.message });
      }
    }
    res.status(500).json({ error: 'Failed to create person' });
  }
});

export default router;
