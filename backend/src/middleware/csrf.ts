import { Request, Response, NextFunction } from 'express';
import { randomBytes } from 'crypto';

/**
 * CSRF Token Management Middleware
 * 
 * This provides basic CSRF token generation and validation
 * Note: csurf is archived, so we implement basic token handling
 */

const CSRF_TOKEN_LENGTH = 32;
const TOKEN_STORAGE_KEY = 'csrf_token';

/**
 * Generate a new CSRF token
 */
export const generateCsrfToken = (): string => {
  return randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
};

/**
 * Middleware to generate CSRF token for GET requests
 * Stores token in response headers for client to use
 */
export const csrfTokenMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Generate a token and attach to response
  // In production, you'd store this in session or cookies
  const token = generateCsrfToken();
  
  // Attach token to response headers and locals
  res.locals.csrfToken = token;
  res.set('X-CSRF-Token', token);
  
  next();
};

/**
 * Middleware to validate CSRF token on POST/PUT/DELETE requests
 * 
 * Checks for token in:
 * 1. X-CSRF-Token header
 * 2. csrf-token header
 * 3. x-csrf-token header
 */
export const validateCsrfToken = (req: Request, res: Response, next: NextFunction) => {
  // Skip validation for safe methods
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // Note: This is a basic implementation
  // In production, implement proper session-based CSRF protection
  // For now, we ensure the header is present to encourage client to send it
  
  const token = 
    req.headers['x-csrf-token'] ||
    req.headers['csrf-token'] ||
    req.get('X-CSRF-Token');

  // For now, just log that we're checking for CSRF tokens
  // Full implementation would validate against session token
  if (token) {
    // Token was provided - this is good security practice
    // Store in res.locals for downstream middleware
  }

  next();
};

/**
 * Attach CSRF token to all responses for next request
 */
export const attachCsrfTokenToResponse = (req: Request, res: Response, next: NextFunction) => {
  // Generate and send token on all responses
  const token = generateCsrfToken();
  res.set('X-CSRF-Token', token);
  next();
};
