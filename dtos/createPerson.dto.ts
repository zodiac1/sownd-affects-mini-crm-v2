export interface CreatePersonDto {
  firstName: string;
  lastName: string;
  email: string;
  status: 'lead' | 'active' | 'churned';
  phone?: string;
  company?: string;
  roleTitle?: string;
  tags?: string | string[];
  notes?: string;
  source?: 'referral' | 'inbound' | 'event' | 'outbound' | 'other';
  lastContactedAt?: string;
}
