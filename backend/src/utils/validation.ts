/**
 * @deprecated This file is deprecated. 
 * Use the validators from `src/utils/validators` instead.
 * 
 * For example:
 * - import { validateEmail, validateString } from '../utils/validators'
 * - import { validateCreatePersonDto } from '../utils/validators'
 */

// Re-export all validators for backwards compatibility
export type { ValidationError, ValidationResult } from './validators/types';
export {
  validateEmail,
  validateString,
  validateEnum,
  validatePhone,
  validateDate,
  validateTags,
  validateInteger
} from './validators/fieldValidators';
export { validateCreatePersonDto } from './validators/personValidator';

