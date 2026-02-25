import { ValidationError } from './types';

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Phone number validation regex (flexible international format)
const PHONE_REGEX = /^[\d\s\-\+\(\)]+$/;

export const validateEmail = (email: string): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (!email || typeof email !== 'string') {
    errors.push({ field: 'email', message: 'Email is required and must be a string.' });
    return errors;
  }
  
  const trimmed = email.trim();
  if (!trimmed) {
    errors.push({ field: 'email', message: 'Email cannot be empty.' });
    return errors;
  }
  
  if (trimmed.length > 255) {
    errors.push({ field: 'email', message: 'Email must not exceed 255 characters.' });
    return errors;
  }
  
  if (!EMAIL_REGEX.test(trimmed)) {
    errors.push({ field: 'email', message: 'Invalid email format.' });
  }
  
  return errors;
};

export const validateString = (value: string | undefined, fieldName: string, options?: { required?: boolean; minLength?: number; maxLength?: number }): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { required = true, minLength = 0, maxLength = 255 } = options || {};
  
  if (!value) {
    if (required) {
      errors.push({ field: fieldName, message: `${fieldName} is required.` });
    }
    return errors;
  }
  
  if (typeof value !== 'string') {
    errors.push({ field: fieldName, message: `${fieldName} must be a string.` });
    return errors;
  }
  
  const trimmed = value.trim();
  
  if (required && !trimmed) {
    errors.push({ field: fieldName, message: `${fieldName} cannot be empty.` });
    return errors;
  }
  
  if (trimmed.length < minLength) {
    errors.push({ field: fieldName, message: `${fieldName} must be at least ${minLength} characters.` });
  }
  
  if (trimmed.length > maxLength) {
    errors.push({ field: fieldName, message: `${fieldName} must not exceed ${maxLength} characters.` });
  }
  
  return errors;
};

export const validateEnum = (value: string | undefined, fieldName: string, validValues: string[]): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (!value) {
    return errors; // Optional field
  }
  
  if (!validValues.includes(value)) {
    errors.push({ field: fieldName, message: `${fieldName} must be one of: ${validValues.join(', ')}.` });
  }
  
  return errors;
};

export const validatePhone = (phone: string | undefined, fieldName: string = 'phone'): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (!phone) {
    return errors; // Optional field
  }
  
  if (typeof phone !== 'string') {
    errors.push({ field: fieldName, message: `${fieldName} must be a string.` });
    return errors;
  }
  
  const trimmed = phone.trim();
  
  if (trimmed.length === 0) {
    errors.push({ field: fieldName, message: `${fieldName} cannot be empty if provided.` });
    return errors;
  }
  
  if (trimmed.length > 20) {
    errors.push({ field: fieldName, message: `${fieldName} must not exceed 20 characters.` });
    return errors;
  }
  
  if (!PHONE_REGEX.test(trimmed)) {
    errors.push({ field: fieldName, message: `${fieldName} contains invalid characters.` });
  }
  
  return errors;
};

export const validateDate = (dateString: string | undefined, fieldName: string = 'date'): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (!dateString) {
    return errors; // Optional field
  }
  
  if (typeof dateString !== 'string') {
    errors.push({ field: fieldName, message: `${fieldName} must be a string.` });
    return errors;
  }
  
  const date = new Date(dateString);
  
  if (isNaN(date.getTime())) {
    errors.push({ field: fieldName, message: `${fieldName} must be a valid ISO date string.` });
  }
  
  return errors;
};

export const validateTags = (tags: string | string[] | undefined): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (!tags) {
    return errors; // Optional field
  }
  
  if (typeof tags === 'string') {
    if (tags.trim().length === 0) {
      errors.push({ field: 'tags', message: 'Tags cannot be empty if provided.' });
    } else if (tags.length > 500) {
      errors.push({ field: 'tags', message: 'Tags must not exceed 500 characters.' });
    }
  } else if (Array.isArray(tags)) {
    if (tags.length === 0) {
      errors.push({ field: 'tags', message: 'Tags array cannot be empty if provided.' });
    }
    if (tags.some(tag => typeof tag !== 'string' || tag.trim().length === 0)) {
      errors.push({ field: 'tags', message: 'All tags must be non-empty strings.' });
    }
  } else {
    errors.push({ field: 'tags', message: 'Tags must be a string or array of strings.' });
  }
  
  return errors;
};

export const validateInteger = (value: any, fieldName: string, options?: { required?: boolean; min?: number; max?: number }): ValidationError[] => {
  const errors: ValidationError[] = [];
  const { required = true, min, max } = options || {};
  
  if (value === null || value === undefined || value === '') {
    if (required) {
      errors.push({ field: fieldName, message: `${fieldName} is required.` });
    }
    return errors;
  }
  
  const num = Number(value);
  
  if (!Number.isInteger(num)) {
    errors.push({ field: fieldName, message: `${fieldName} must be an integer.` });
    return errors;
  }
  
  if (min !== undefined && num < min) {
    errors.push({ field: fieldName, message: `${fieldName} must be at least ${min}.` });
  }
  
  if (max !== undefined && num > max) {
    errors.push({ field: fieldName, message: `${fieldName} must not exceed ${max}.` });
  }
  
  return errors;
};
