/**
 * Safe localStorage operations with error handling
 */

/**
 * Get item from localStorage
 */
export function getStorageItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') {
    return defaultValue;
  }

  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Failed to get item from localStorage: ${key}`, error);
    return defaultValue;
  }
}

/**
 * Set item in localStorage
 */
export function setStorageItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Failed to set item in localStorage: ${key}`, error);
  }
}

/**
 * Remove item from localStorage
 */
export function removeStorageItem(key: string): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Failed to remove item from localStorage: ${key}`, error);
  }
}

/**
 * Clear all items from localStorage
 */
export function clearStorage(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.clear();
  } catch (error) {
    console.warn('Failed to clear localStorage', error);
  }
}

/**
 * Storage keys for the application
 */
export const STORAGE_KEYS = {
  PEOPLE_LIST_FILTERS: 'crm_people_list_filters',
  PEOPLE_LIST_PAGE: 'crm_people_list_page',
  ADD_PERSON_FORM: 'crm_add_person_form',
  EDIT_PERSON_FORM: 'crm_edit_person_form',
} as const;
