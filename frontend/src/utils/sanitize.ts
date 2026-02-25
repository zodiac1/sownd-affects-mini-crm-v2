import DOMPurify from 'dompurify';

/**
 * Sanitization utilities for client-side HTML escaping and XSS prevention
 */

/**
 * Safely escape and sanitize a string for display as text content
 * Removes any HTML tags and escapes special characters
 */
export const safeText = (text: string | undefined | null): string => {
  if (!text) {
    return '';
  }
  return DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });
};

/**
 * Get sanitized HTML string (still prevents most XSS)
 */
export const safeHtml = (html: string | undefined | null): string => {
  if (!html) {
    return '';
  }
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'li'],
    ALLOWED_ATTR: ['href', 'title', 'target'],
  });
};
