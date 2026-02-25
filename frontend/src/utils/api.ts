/**
 * Utility function to get the backend URL base
 */
export function getBackendUrl(): string {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  return backendUrl ? backendUrl.replace(/\/$/, '') : '';
}

/**
 * Build API URL for a person endpoint
 */
export function getPersonUrl(id: string | number): string {
  const baseUrl = getBackendUrl();
  const endpoint = `/api/person/${id}`;
  return baseUrl ? `${baseUrl}${endpoint}` : endpoint;
}

/**
 * Build API URL for people list endpoint
 */
export function getPeopleListUrl(): string {
  const baseUrl = getBackendUrl();
  const endpoint = '/api/person';
  return baseUrl ? `${baseUrl}${endpoint}` : endpoint;
}

/**
 * Build query parameters string for people list
 */
export function buildPeopleListQueryParams(params: {
  q?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
  status?: string;
}): string {
  const searchParams = new URLSearchParams();
  
  if (params.q) searchParams.append('q', params.q);
  if (params.sort) searchParams.append('sort', params.sort);
  if (params.page) searchParams.append('page', String(params.page));
  if (params.pageSize) searchParams.append('pageSize', String(params.pageSize));
  if (params.status) searchParams.append('status', params.status);
  
  return searchParams.toString();
}

/**
 * Get status badge CSS classes based on status value
 */
export function getStatusBadgeClass(status: string): string {
  let badgeClass = 'inline-block px-2 py-1 rounded-full text-xs font-semibold capitalize ';
  
  switch (status) {
    case 'active':
      badgeClass += 'bg-green-100 text-green-700 border border-green-300';
      break;
    case 'inactive':
      badgeClass += 'bg-gray-100 text-gray-500 border border-gray-300';
      break;
    case 'lead':
      badgeClass += 'bg-blue-100 text-blue-700 border border-blue-300';
      break;
    case 'churned':
      badgeClass += 'bg-red-100 text-red-600 border border-red-300';
      break;
    default:
      badgeClass += 'bg-orange-100 text-orange-700 border border-orange-300';
  }
  
  return badgeClass;
}
