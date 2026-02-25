import xss from 'xss';

/**
 * Sanitization utilities to prevent XSS attacks
 */

/**
 * Sanitize a string to remove any HTML/script content
 * Used for user inputs like names, emails, notes, etc.
 */
export const sanitizeString = (input: string | undefined): string | undefined => {
  if (!input) {
    return input;
  }
  // Remove HTML tags and script content
  return xss(input.trim(), {
    whiteList: {}, // No HTML tags allowed
    stripIgnoreTag: true,
  });
};

/**
 * Sanitize all string fields in an object
 */
export const sanitizeObject = <T extends Record<string, any>>(
  obj: T,
  fieldsToSanitize: (keyof T)[]
): T => {
  const sanitized = { ...obj };
  fieldsToSanitize.forEach((field) => {
    if (typeof sanitized[field] === 'string') {
      sanitized[field] = sanitizeString(sanitized[field] as string) as T[keyof T];
    }
  });
  return sanitized;
};
