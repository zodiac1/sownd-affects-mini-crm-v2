/**
 * CSRF Token management utilities
 */

const CSRF_HEADER_KEY = 'x-csrf-token';

/**
 * Get the CSRF token from the last response headers
 * Stored in localStorage after a fetch
 */
export function getCsrfToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  
  try {
    return localStorage.getItem('_csrf_token') || null;
  } catch (error) {
    console.warn('Failed to get CSRF token from localStorage', error);
    return null;
  }
}

/**
 * Store CSRF token from response headers
 */
export function storeCsrfToken(token: string | null): void {
  if (typeof window === 'undefined') {
    return;
  }
  
  if (token) {
    try {
      localStorage.setItem('_csrf_token', token);
    } catch (error) {
      console.warn('Failed to store CSRF token', error);
    }
  }
}

/**
 * Wrapper around fetch that includes CSRF token in headers for mutations
 */
export async function securedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const method = options.method?.toUpperCase() || 'GET';
  const isStateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  
  // Always initialize headers if not present
  const headers = new Headers(options.headers || {});
  
  // Add CSRF token for state-changing methods
  if (isStateChanging) {
    const token = getCsrfToken();
    if (token) {
      headers.set(CSRF_HEADER_KEY, token);
    }
  }
  
  // Perform the fetch
  const response = await fetch(url, {
    ...options,
    headers,
  });
  
  // Extract and store new CSRF token from response
  const newToken = response.headers.get('x-csrf-token');
  if (newToken) {
    storeCsrfToken(newToken);
  }
  
  return response;
}
