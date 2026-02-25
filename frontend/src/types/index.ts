// Person entity types
export type Person = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  status: "lead" | "active" | "churned";
  phone?: string;
  company?: string;
  roleTitle?: string;
  tags?: string;
  notes?: string;
  source?: string;
  lastContactedAt?: string;
};

// Form data type for add/edit operations
export type PersonForm = {
  firstName: string;
  lastName: string;
  email: string;
  status: "lead" | "active" | "churned";
  phone?: string;
  company?: string;
  roleTitle?: string;
  tags?: string;
  notes?: string;
  source?: string;
  lastContactedAt?: string;
};

// API response types
export type PeopleListResponse = {
  data: Person[];
  total: number;
};

// Query parameters for people list
export type PeopleListParams = {
  q?: string;
  sort?: "asc" | "desc";
  page?: number;
  pageSize?: number;
  status?: string;
};

// Status badge types
export type StatusType = "lead" | "active" | "inactive" | "churned";
