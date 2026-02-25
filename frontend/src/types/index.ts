// Import PersonDto from shared dtos folder
import type { PersonDto } from "../../../dtos/person.dto";

// Re-export PersonDto for use by other modules
export type { PersonDto };

// Person entity type extends PersonDto with database fields (id)
// Used for data fetched from the API (includes id from database)
export type Person = PersonDto & {
  id: number;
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
export type StatusType = "lead" | "active" | "churned";
