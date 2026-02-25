import { Request, Response, NextFunction } from 'express';
import { validateCreatePersonDto, validateUpdatePersonDto, validateInteger } from '../utils/validators';
import { isPositiveInteger, isObject } from '../utils/typeGuards';

/**
 * Middleware to validate person creation requests
 * Validates the request body and responds with errors if invalid
 */
export const validatePersonData = (req: Request, res: Response, next: NextFunction) => {
  // Type guard: ensure body is an object
  if (!isObject(req.body)) {
    return res.status(400).json({ errors: [{ field: 'body', message: 'Request body must be a valid object.' }] });
  }

  const errors = validateCreatePersonDto(req.body);
  
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  
  next();
};

/**
 * Middleware to validate person update requests
 * Validates the request body for updates (all fields optional)
 */
export const validatePersonUpdateData = (req: Request, res: Response, next: NextFunction) => {
  // Type guard: ensure body is an object
  if (!isObject(req.body)) {
    return res.status(400).json({ errors: [{ field: 'body', message: 'Request body must be a valid object.' }] });
  }

  const errors = validateUpdatePersonDto(req.body);
  
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  
  next();
};

/**
 * Middleware to validate integer ID parameters
 * Used for GET /:id, PUT /:id, DELETE /:id endpoints
 */
export const validateIdParam = (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  
  // Type guard: check if id is a positive integer
  const idNum = Number(id);
  if (!isPositiveInteger(idNum)) {
    return res.status(400).json({ 
      errors: [{ field: 'id', message: 'ID must be a positive integer.' }] 
    });
  }
  
  next();
};

/**
 * Middleware to validate pagination query parameters
 * Validates page and pageSize parameters for list endpoints
 */
export const validatePaginationParams = (req: Request, res: Response, next: NextFunction) => {
  const pageErrors = validateInteger(req.query.page, 'page', { required: false, min: 1 });
  const pageSizeErrors = validateInteger(req.query.pageSize, 'pageSize', { required: false, min: 1, max: 100 });
  
  if (pageErrors.length > 0 || pageSizeErrors.length > 0) {
    return res.status(400).json({ errors: [...pageErrors, ...pageSizeErrors] });
  }
  
  next();
};

/**
 * Middleware to validate list query parameters (filters and sorting)
 */
export const validateListParams = (req: Request, res: Response, next: NextFunction) => {
  const status = (req.query.status as string)?.trim();
  const sortParam = (req.query.sort as string)?.toLowerCase();
  const searchQuery = (req.query.q as string);
  
  // Validate search query length to prevent performance issues
  if (searchQuery && searchQuery.length > 100) {
    return res.status(400).json({ errors: [{ field: 'q', message: 'Search query must not exceed 100 characters.' }] });
  }
  
  // Validate status enum if provided
  if (status && !['lead', 'active', 'churned'].includes(status)) {
    return res.status(400).json({ errors: [{ field: 'status', message: 'Invalid status filter value.' }] });
  }
  
  // Validate sort parameter
  if (sortParam && !['asc', 'desc'].includes(sortParam)) {
    return res.status(400).json({ errors: [{ field: 'sort', message: 'Sort must be either asc or desc.' }] });
  }
  
  next();
};
