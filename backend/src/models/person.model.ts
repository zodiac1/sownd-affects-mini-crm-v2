import type { CreatePersonDto } from '../../../dtos/createPerson.dto';

/**
 * Person entity type representing a database record
 */
export interface Person {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  status: 'lead' | 'active' | 'churned';
  phone?: string;
  company?: string;
  roleTitle?: string;
  tags?: string;
  notes?: string;
  source?: 'referral' | 'inbound' | 'event' | 'outbound' | 'other';
  lastContactedAt?: string;
  createdAt: string;
}

/**
 * Person list query parameters
 */
export interface PersonListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  sort: 'asc' | 'desc';
}

/**
 * Person list response
 */
export interface PersonListResponse {
  data: Person[];
  page: number;
  pageSize: number;
  total: number;
}

/**
 * Person create/update request type
 */
export type PersonCreateRequest = CreatePersonDto;
