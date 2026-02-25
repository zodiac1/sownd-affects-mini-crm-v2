import type { Person, PersonCreateRequest, PersonListParams } from '../models/person.model';

/**
 * Type guard functions for runtime type checking
 * These functions verify types at runtime and help prevent type errors
 */

/**
 * Check if a value is a Person object
 */
export const isPerson = (value: unknown): value is Person => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;
  return (
    typeof obj.id === 'number' &&
    typeof obj.firstName === 'string' &&
    typeof obj.lastName === 'string' &&
    typeof obj.email === 'string' &&
    isPersonStatus(obj.status) &&
    typeof obj.createdAt === 'string'
  );
};

/**
 * Check if a value is a valid Person status
 */
export const isPersonStatus = (value: unknown): value is 'lead' | 'active' | 'churned' => {
  return value === 'lead' || value === 'active' || value === 'churned';
};

/**
 * Check if a value is a valid source enum
 */
export const isPersonSource = (
  value: unknown
): value is 'referral' | 'inbound' | 'event' | 'outbound' | 'other' => {
  return (
    value === 'referral' ||
    value === 'inbound' ||
    value === 'event' ||
    value === 'outbound' ||
    value === 'other'
  );
};

/**
 * Check if a value is a PersonCreateRequest
 */
export const isPersonCreateRequest = (value: unknown): value is PersonCreateRequest => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const obj = value as Record<string, unknown>;
  return (
    typeof obj.firstName === 'string' &&
    typeof obj.lastName === 'string' &&
    typeof obj.email === 'string' &&
    isPersonStatus(obj.status) &&
    (obj.phone === undefined || typeof obj.phone === 'string') &&
    (obj.company === undefined || typeof obj.company === 'string') &&
    (obj.roleTitle === undefined || typeof obj.roleTitle === 'string') &&
    (obj.tags === undefined ||
      typeof obj.tags === 'string' ||
      (Array.isArray(obj.tags) && obj.tags.every((t) => typeof t === 'string'))) &&
    (obj.notes === undefined || typeof obj.notes === 'string') &&
    (obj.source === undefined || isPersonSource(obj.source)) &&
    (obj.lastContactedAt === undefined || typeof obj.lastContactedAt === 'string')
  );
};

/**
 * Check if a value is an array
 */
export const isArray = <T>(value: unknown, itemGuard?: (item: unknown) => item is T): value is T[] => {
  if (!Array.isArray(value)) {
    return false;
  }
  if (!itemGuard) {
    return true;
  }
  return value.every(itemGuard);
};

/**
 * Check if a value is a string
 */
export const isString = (value: unknown): value is string => {
  return typeof value === 'string';
};

/**
 * Check if a value is a number
 */
export const isNumber = (value: unknown): value is number => {
  return typeof value === 'number' && !isNaN(value);
};

/**
 * Check if a value is a non-null object
 */
export const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null;
};

/**
 * Check if a value is an Error
 */
export const isError = (value: unknown): value is Error => {
  return value instanceof Error;
};

/**
 * Check if an error has a specific message
 */
export const isErrorWithMessage = (
  error: unknown,
  message: string
): error is Error & { message: string } => {
  return isError(error) && error.message === message;
};

/**
 * Check if a database error is a unique constraint violation
 */
export const isUniqueConstraintError = (error: unknown): boolean => {
  if (!isError(error)) {
    return false;
  }
  const err = error as unknown as Record<string, unknown>;
  return err.code === 'SQLITE_CONSTRAINT_UNIQUE';
};

/**
 * Check if value is a PersonListParams
 */
export const isPersonListParams = (value: unknown): value is PersonListParams => {
  if (!isObject(value)) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.page === 'number' &&
    typeof obj.pageSize === 'number' &&
    (obj.search === undefined || typeof obj.search === 'string') &&
    (obj.status === undefined || typeof obj.status === 'string') &&
    (obj.sort === 'asc' || obj.sort === 'desc')
  );
};

/**
 * Check if a value is a non-empty string
 */
export const isNonEmptyString = (value: unknown): value is string => {
  return typeof value === 'string' && value.trim().length > 0;
};

/**
 * Check if a value is a positive integer
 */
export const isPositiveInteger = (value: unknown): value is number => {
  return Number.isInteger(value) && (value as number) > 0;
};

/**
 * Check if a value is a valid email format
 */
export const isValidEmail = (value: unknown): boolean => {
  if (!isString(value)) {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(value);
};

/**
 * Check if a value is a valid ISO date string
 */
export const isValidIsoDate = (value: unknown): boolean => {
  if (!isString(value)) {
    return false;
  }
  const date = new Date(value);
  return !isNaN(date.getTime());
};

/**
 * Check if value is a valid phone number format
 */
export const isValidPhone = (value: unknown): boolean => {
  if (!isString(value)) {
    return false;
  }
  // Allow digits, spaces, hyphens, plus signs, parentheses, and periods/dots
  const phoneRegex = /^[\d\s\-\+\(\)\.]+$/;
  return phoneRegex.test(value);
};
