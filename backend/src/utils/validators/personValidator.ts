import { ValidationError } from './types';
import { validateString, validateEmail, validateEnum, validatePhone, validateTags, validateDate } from './fieldValidators';

export const validateCreatePersonDto = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  // Validate required fields
  errors.push(...validateString(data.firstName, 'firstName', { required: true, minLength: 1, maxLength: 100 }));
  errors.push(...validateString(data.lastName, 'lastName', { required: true, minLength: 1, maxLength: 100 }));
  errors.push(...validateEmail(data.email));
  errors.push(...validateEnum(data.status, 'status', ['lead', 'active', 'churned']));
  
  // Validate optional fields
  if (data.phone) {
    errors.push(...validatePhone(data.phone));
  }
  
  if (data.company) {
    errors.push(...validateString(data.company, 'company', { required: false, minLength: 1, maxLength: 150 }));
  }
  
  if (data.roleTitle) {
    errors.push(...validateString(data.roleTitle, 'roleTitle', { required: false, minLength: 1, maxLength: 100 }));
  }
  
  if (data.tags) {
    errors.push(...validateTags(data.tags));
  }
  
  if (data.notes) {
    errors.push(...validateString(data.notes, 'notes', { required: false, minLength: 0, maxLength: 1000 }));
  }
  
  if (data.source) {
    errors.push(...validateEnum(data.source, 'source', ['referral', 'inbound', 'event', 'outbound', 'other']));
  }
  
  if (data.lastContactedAt) {
    errors.push(...validateDate(data.lastContactedAt, 'lastContactedAt'));
  }
  
  return errors;
};

export const validateUpdatePersonDto = (data: any): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  // All fields are optional for updates, but if provided they must be valid
  if (data.firstName !== undefined) {
    errors.push(...validateString(data.firstName, 'firstName', { required: false, minLength: 1, maxLength: 100 }));
  }
  
  if (data.lastName !== undefined) {
    errors.push(...validateString(data.lastName, 'lastName', { required: false, minLength: 1, maxLength: 100 }));
  }
  
  if (data.email !== undefined) {
    errors.push(...validateEmail(data.email));
  }
  
  if (data.status !== undefined) {
    errors.push(...validateEnum(data.status, 'status', ['lead', 'active', 'churned']));
  }
  
  if (data.phone !== undefined) {
    errors.push(...validatePhone(data.phone));
  }
  
  if (data.company !== undefined) {
    errors.push(...validateString(data.company, 'company', { required: false, minLength: 1, maxLength: 150 }));
  }
  
  if (data.roleTitle !== undefined) {
    errors.push(...validateString(data.roleTitle, 'roleTitle', { required: false, minLength: 1, maxLength: 100 }));
  }
  
  if (data.tags !== undefined) {
    errors.push(...validateTags(data.tags));
  }
  
  if (data.notes !== undefined) {
    errors.push(...validateString(data.notes, 'notes', { required: false, minLength: 0, maxLength: 1000 }));
  }
  
  if (data.source !== undefined) {
    errors.push(...validateEnum(data.source, 'source', ['referral', 'inbound', 'event', 'outbound', 'other']));
  }
  
  if (data.lastContactedAt !== undefined) {
    errors.push(...validateDate(data.lastContactedAt, 'lastContactedAt'));
  }
  
  return errors;
};
