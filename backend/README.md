# Sownd Affects Mini CRM — Backend API

This is the **Express.js** backend for the Sownd Affects Mini CRM application. It provides a RESTful API with comprehensive input validation, CSRF protection, XSS sanitization, and a modern application architecture following the repository pattern.

## Overview

The backend is an **Express.js** application using:
- **TypeScript** — Type safety for all backend code
- **SQLite** — Lightweight SQL database (with Drizzle ORM)
- **Express** — Lightweight web framework
- **Custom Validators** — Field-level validation with detailed error messages
- **CSRF Protection** — Token-based CSRF prevention
- **Input Sanitization** — XSS prevention via `xss` library

## Quick Start

### Prerequisites
- **Node.js** 18 or higher
- **npm** (comes with Node.js)

### Local Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Initialize the database with schema and sample data:
   ```bash
   npx ts-node src/migrate.ts    # Create database tables
   npx ts-node src/seed.ts       # Load sample data (25 people)
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```
   Server runs at **http://localhost:3001**

## Available Scripts

```bash
# Development server (with hot reload and TypeScript watch)
npm run dev

# Build TypeScript to JavaScript
npm run build

# Run compiled JavaScript
npm start

# Type check (no compilation)
npm run type-check

# TypeScript compiler (used by build)
npx tsc
```

## Project Structure

```
backend/
├── src/
│   ├── index.ts               # Express app setup + middleware + routes
│   ├── db.ts                  # Database connection and initialization
│   ├── schema.ts              # Drizzle ORM table definitions
│   ├── migrate.ts             # Database schema creation script
│   ├── seed.ts                # Sample data initialization script
│   ├── config/
│   │   └── constants.ts       # Global constants (validation rules, status enums)
│   ├── middleware/
│   │   ├── csrf.ts            # CSRF token generation and validation
│   │   └── validatePersonRequest.ts  # Express middleware for request validation
│   ├── models/
│   │   ├── index.ts           # Type definitions
│   │   ├── person.model.ts    # Person interface (TypeScript types)
│   │   └── person.repository.ts  # PersonRepository class (data access layer)
│   ├── routes/
│   │   └── person.ts          # Person API routes (/api/person/*)
│   ├── types/
│   │   └── better-sqlite3.d.ts  # Type definitions for SQLite
│   └── utils/
│       ├── sanitize.ts        # XSS sanitization with `xss` library
│       ├── typeGuards.ts      # 20+ runtime type checking functions
│       ├── validation.ts       # Input validation utilities
│       └── validators/
│           ├── fieldValidators.ts   # Individual field validators
│           ├── personValidator.ts   # Person record validator
│           ├── types.ts             # Validation result types
│           └── index.ts             # Barrel exports
├── data/
│   └── crm.db                 # SQLite database file (created after migrate.ts)
├── tsconfig.json              # TypeScript configuration
├── package.json               # Dependencies and scripts
└── Dockerfile                 # Docker image definition
```

## Database

### Schema Overview

**Person Table:**
```sql
CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  firstName TEXT NOT NULL,
  lastName TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL (lead|active|churned),
  phone TEXT,
  company TEXT,
  roleTitle TEXT,
  tags TEXT,
  notes TEXT,
  source TEXT (referral|inbound|event|outbound|other),
  lastContactedAt TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
)
```

### Migrations

**To create/update the database schema:**
```bash
npx ts-node src/migrate.ts
```

This:
1. Connects to SQLite database at `data/crm.db`
2. Creates the `people` table if it doesn't exist
3. Creates indexes on frequently queried fields (`email`, `status`)

**To load sample data (25 people):**
```bash
npx ts-node src/seed.ts
```

### Modifying the Schema

To add a new column:

1. **Update `src/schema.ts`** (table definition):
   ```typescript
   export const people = sqliteTable('people', {
     id: integer('id').primaryKey(),
     // ... existing columns
     newField: text('newField').notNull(), // Add new column
   });
   ```

2. **Restart migration:**
   ```bash
   npx ts-node src/migrate.ts
   ```

3. **Update `src/models/person.model.ts`** (TypeScript types):
   ```typescript
   export interface Person {
     // ... existing fields
     newField: string; // Add to interface
   }
   ```

4. **Update validators in `src/utils/validators/fieldValidators.ts`** if needed

5. **Update `src/models/person.repository.ts`** to handle the new field

6. **Update API response types in `src/models/index.ts`**

7. **Reseed with test data:**
   ```bash
   rm data/crm.db
   npx ts-node src/migrate.ts
   npx ts-node src/seed.ts
   ```

## API Overview

All endpoints are prefixed with `/api/person` and return JSON responses.

### Request/Response Pattern

**Request:**
```http
POST /api/person
Content-Type: application/json
X-CSRF-Token: abc123xyz

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "status": "lead"
}
```

**Response (Success):**
```http
201 Created
Content-Type: application/json

{
  "success": true,
  "person": {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "status": "lead",
    "createdAt": "2026-02-25T14:30:00.000Z"
  }
}
```

**Response (Error):**
```http
400 Bad Request
Content-Type: application/json

{
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format."
    },
    {
      "field": "firstName",
      "message": "firstName is required."
    }
  ]
}
```

### Endpoints Summary

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/person` | List with pagination, search, filtering |
| GET | `/api/person/:id` | Get person by ID |
| POST | `/api/person` | Create person |
| PUT | `/api/person/:id` | Update person |
| DELETE | `/api/person/:id` | Delete person |

See [../README.md](../README.md#api-endpoints) for detailed endpoint documentation.

## Validation Architecture

### Validation Layers

Requests are validated at **multiple layers** for security:

1. **Route Level:** CSRF token validation (all mutations)
2. **Middleware Level:** Request structure validation (`validatePersonRequest`)
3. **Repository Level:** Business logic validation (e.g., email uniqueness)
4. **Database Level:** Constraints (e.g., NOT NULL, UNIQUE)

### How Validation Works

**Flow for POST /api/person:**

```
1. Route Handler (person.ts)
   ↓
2. CSRF Middleware validates token
   ↓
3. validatePersonRequest Middleware validates request body structure
   ↓
4. PersonRepository.create() validates individual fields:
   - sanitizeString() removes XSS
   - emailValidator() checks format + uniqueness
   - stringValidator() checks length
   - enumValidator() checks valid status
   ↓
5. Database INSERT with constraints
   ↓
6. Success response or error response
```

### Creating a Custom Validator

**Example: Add a phone validator**

1. Add to `src/utils/validators/fieldValidators.ts`:
   ```typescript
   export function validatePhone(phone: string): ValidationError | null {
     const phoneRegex = /^\+?[1-9]\d{1,14}$/; // E.164 format
     if (!phoneRegex.test(phone)) {
       return {
         field: 'phone',
         message: 'Invalid phone format. Expected E.164 format (+1234567890)'
       };
     }
     return null;
   }
   ```

2. Use in `src/utils/validators/personValidator.ts`:
   ```typescript
   const phoneError = validatePhone(phone);
   if (phoneError) errors.push(phoneError);
   ```

3. Test your validator:
   ```bash
   npx ts-node
   > import { validatePhone } from './src/utils/validators/fieldValidators'
   > validatePhone('+1-555-0123')
   ```

## Middleware Stack

Middleware is applied in order in `src/index.ts`:

```typescript
// Security middleware
app.use(helmet());                    // HTTP security headers
app.use(compression());               // Response compression
app.use(limiter);                     // Rate limiting

// Parsing middleware
app.use(express.json());              // Parse JSON bodies
app.use(express.urlencoded({ ... })); // Parse form bodies

// CORS (uncomment for cross-origin requests)
// app.use(cors());

// CSRF middleware
// app.use(cookieParser());           // Required by csrf
// app.use(csrf(...));                // CSRF protection

// Custom middleware
app.use(validatePersonRequest);       // Validates person endpoint requests

// Routes
app.use('/api/person', personRoutes); // Person routes
```

### Adding Custom Middleware

To add a new middleware:

```typescript
// 1. Create in src/middleware/yourMiddleware.ts
export function yourMiddleware(req: Request, res: Response, next: NextFunction) {
  // Do something
  next();
}

// 2. Register in src/index.ts
app.use(yourMiddleware);
```

## Error Handling

### Error Response Types

The backend returns consistent error responses:

**Validation Error (400):**
```json
{
  "errors": [
    {
      "field": "email",
      "message": "Email already exists."
    }
  ]
}
```

**Not Found (404):**
```json
{
  "errors": [
    {
      "field": "id",
      "message": "Person with ID 999 not found."
    }
  ]
}
```

**Server Error (500):**
```json
{
  "errors": [
    {
      "field": "server",
      "message": "Internal server error"
    }
  ]
}
```

### Creating Error Responses

Use the error formatting in routes:

```typescript
function sendError(res: Response, statusCode: number, message: string, field = 'server') {
  res.status(statusCode).json({
    errors: [{ field, message }]
  });
}

// Usage
sendError(res, 400, 'Email already exists', 'email');
```

## Security Features

### CSRF Protection
Located in `src/middleware/csrf.ts`:
- Generates unique tokens per session
- Validates tokens on mutations (POST, PUT, DELETE)
- Returns 403 if token invalid or missing

### Input Sanitization
Located in `src/utils/sanitize.ts`:
- Uses `xss` library to remove malicious HTML/JS
- Applied in `PersonRepository.create()` and `.update()`
- Prevents stored XSS attacks

### Rate Limiting
Configured in `src/index.ts`:
- 100 requests per 15 minutes per IP
- Prevents API abuse and brute force

### HTTP Headers
Using `helmet.js` middleware:
- Content Security Policy
- X-Frame-Options: deny (prevents clickjacking)
- X-Content-Type-Options: nosniff (prevents MIME sniffing)
- HSTS (enforces HTTPS)

### Type Guards
In `src/utils/typeGuards.ts`:
- 20+ functions for runtime type checking
- Ensures data matches expected shape
- Catches unexpected data structure issues

## Performance Optimization

### Database Indexes
Current indexes in `schema.ts`:
- `email` — Fast lookups and uniqueness check
- `status` — Fast filtering by status
- `createdAt` — Fast sorting

### Connection Pooling
SQLite uses in-process connections (no pooling needed).

For production with Postgres:
```typescript
const pool = new Pool({
  max: 20,                    // Maximum connections
  idleTimeoutMillis: 30000,   // Idle timeout
  connectionTimeoutMillis: 2000,
});
```

### Caching (Future)
Could add Redis caching for:
- Frequently accessed lists
- Search result caching
- Session storage

## Debugging

### Enable Debug Logs

Create `debug.ts` test file:
```typescript
import { PersonRepository } from './src/models/person.repository';
import { db } from './src/db';

const repo = new PersonRepository(db);
const person = repo.findById(1);
console.log(person);
```

Run with:
```bash
npx ts-node debug.ts
```

### Database Inspection

Open SQLite database directly:
```bash
sqlite3 data/crm.db

# List all tables
.tables

# Describe people table
.schema people

# Query people (limit 3)
SELECT * FROM people LIMIT 3;

# Exit
.exit
```

### Request/Response Logging

Add to `src/index.ts`:
```typescript
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  res.on('finish', () => console.log(`${res.statusCode}`));
  next();
});
```

### TypeScript Errors

Run type checking without building:
```bash
npm run type-check
```

Or watch mode:
```bash
npx tsc --watch
```

## Common Development Tasks

### Add a New Endpoint

1. **Define the route in `src/routes/person.ts`:**
   ```typescript
   router.post('/search', async (req: Request, res: Response) => {
     const { query } = req.body;
     const results = repo.search(query);
     res.json(results);
   });
   ```

2. **Add repository method in `src/models/person.repository.ts`:**
   ```typescript
   search(query: string): Person[] {
     return this.db.select().from(people)
       .where(sql`${people.firstName} LIKE '%${query}%'`)
       .all();
   }
   ```

3. **Add validation if needed in `src/utils/validators/`:**
   ```typescript
   export function validateSearchQuery(query: string): ValidationError | null {
     if (query.length < 1) return { field: 'query', message: 'Query required' };
     return null;
   }
   ```

4. **Test the endpoint:**
   ```bash
   curl -X POST http://localhost:3001/api/person/search \
     -H "Content-Type: application/json" \
     -d '{"query": "john"}'
   ```

### Handle a New Field

1. Update `schema.ts` with new column
2. Update `Person` interface in `person.model.ts`
3. Update `PersonRepository` to include the field
4. Add validator in `fieldValidators.ts` if needed
5. Update `personValidator.ts` to validate the field
6. Test with API calls

### Fix a Validation Error

1. **Find the field validator in `src/utils/validators/fieldValidators.ts`**
2. **Adjust regex or constraints**
3. **Run the test:**
   ```bash
   curl -X POST http://localhost:3001/api/person \
     -H "Content-Type: application/json" \
     -d '{"firstName": "test", ...}'
   ```
4. **Check the error message and refine**

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment type | `development` |
| `PORT` | Server port | `3001` |
| `DB_PATH` | SQLite database path | `data/crm.db` |

Set in `.env` file or pass to command:
```bash
PORT=4000 npm run dev
```

## Browser Testing

### Using curl

```bash
# List people
curl http://localhost:3001/api/person

# Get person by ID
curl http://localhost:3001/api/person/1

# Create person (with CSRF token from headers)
curl -X POST http://localhost:3001/api/person \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: your-token-here" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","status":"lead"}'
```

### Using Postman or Insomnia

1. Import environment: `http://localhost:3001`
2. GET `/api/person` to list people
3. Create collections for common workflows
4. Save request templates

## Performance Testing

For load testing:
```bash
# Install Apache Bench (macOS)
brew install httpd

# Test 100 requests, 10 concurrent
ab -n 100 -c 10 http://localhost:3001/api/person
```

## Production Deployment

See [../README.md#what-i-would-change-for-production](../README.md#what-i-would-change-for-production) for production deployment checklist.

Key steps:
1. Build: `npm run build`
2. Set `NODE_ENV=production`
3. Use Postgres instead of SQLite
4. Enable HTTPS
5. Use managed database with backups
6. Add monitoring and logging

## Further Reading

- [Express.js Documentation](https://expressjs.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [OWASP: Input Validation](https://owasp.org/www-community/attacks/xss/)
- [OWASP: CSRF Protection](https://owasp.org/www-community/attacks/csrf)

## Contributing

This is a learning project. Improvements welcome! Please:
1. Create a feature branch
2. Add validation for new fields
3. Write clear error messages
4. Add type guards for new types
5. Test thoroughly before submitting

## API Endpoints

### Sample Endpoint
- GET `/api/hello` — returns a hello message.

### Person API

All person endpoints are prefixed with `/api/person`.

#### 1. List People
**GET** `/api/person`

Retrieve all people with pagination, search, and filtering.

**Query Parameters:**
- `page` (optional, integer, min: 1) — Page number, defaults to 1
- `pageSize` (optional, integer, min: 1, max: 100) — Number of results per page, defaults to 10
- `q` (optional, string) — Search query for firstName, lastName, or email
- `status` (optional, string) — Filter by status: `lead`, `active`, or `churned`
- `sort` (optional, string) — Sort order: `asc` or `desc`, defaults to `desc`

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "status": "lead",
      "phone": "+1-555-0123",
      "company": "Acme Corp",
      "roleTitle": "Manager",
      "tags": "prospect,tech",
      "notes": "Follow up next week",
      "source": "inbound",
      "lastContactedAt": "2026-02-25T10:00:00.000Z",
      "createdAt": "2026-02-20T10:00:00.000Z"
    }
  ],
  "page": 1,
  "pageSize": 10,
  "total": 45
}
```

**Example Request:**
```bash
GET /api/person?page=1&pageSize=10&q=john&status=lead&sort=desc
```

---

#### 2. Get Person by ID
**GET** `/api/person/:id`

Retrieve a specific person by ID.

**Path Parameters:**
- `id` (required, integer, min: 1) — Person ID

**Response (200):**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "status": "lead",
  "phone": "+1-555-0123",
  "company": "Acme Corp",
  "roleTitle": "Manager",
  "tags": "prospect,tech",
  "notes": "Follow up next week",
  "source": "inbound",
  "lastContactedAt": "2026-02-25T10:00:00.000Z",
  "createdAt": "2026-02-20T10:00:00.000Z"
}
```

**Status Codes:**
- `200` — Success
- `400` — Invalid ID parameter
- `404` — Person not found
- `500` — Server error

**Example Request:**
```bash
GET /api/person/1
```

---

#### 3. Create Person
**POST** `/api/person`

Create a new person.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "status": "lead",
  "phone": "+1-555-0123",
  "company": "Acme Corp",
  "roleTitle": "Manager",
  "tags": ["prospect", "tech"],
  "notes": "Follow up next week",
  "source": "inbound",
  "lastContactedAt": "2026-02-25T10:00:00.000Z"
}
```

**Required Fields:**
- `firstName` (string, 1-100 chars)
- `lastName` (string, 1-100 chars)
- `email` (string, valid email format)
- `status` (string: `lead`, `active`, or `churned`)

**Optional Fields:**
- `phone` (string, max 20 chars, valid phone format)
- `company` (string, 1-150 chars)
- `roleTitle` (string, 1-100 chars)
- `tags` (string or array of strings)
- `notes` (string, max 1000 chars)
- `source` (string: `referral`, `inbound`, `event`, `outbound`, or `other`)
- `lastContactedAt` (string, ISO date format)

**Response (201):**
```json
{
  "success": true,
  "person": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "status": "lead",
    "createdAt": "2026-02-25T14:30:00.000Z",
    "phone": "+1-555-0123",
    "company": "Acme Corp",
    "roleTitle": "Manager",
    "tags": ["prospect", "tech"],
    "notes": "Follow up next week",
    "source": "inbound",
    "lastContactedAt": "2026-02-25T10:00:00.000Z"
  }
}
```

**Status Codes:**
- `201` — Created successfully
- `400` — Validation error
- `409` — Email already exists (must be unique)
- `500` — Server error

**Example Request:**
```bash
POST /api/person
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "status": "lead"
}
```

---

#### 4. Update Person
**PUT** `/api/person/:id`

Update an existing person.

**Path Parameters:**
- `id` (required, integer, min: 1) — Person ID

**Request Body:**
Same as create person endpoint (all fields are optional for updates if validation passes).

**Response (200):**
```json
{
  "success": true
}
```

**Status Codes:**
- `200` — Updated successfully
- `400` — Invalid ID or validation error
- `404` — Person not found
- `409` — Email already exists (must be unique)
- `500` — Server error

**Example Request:**
```bash
PUT /api/person/1
Content-Type: application/json

{
  "firstName": "Jane",
  "status": "active"
}
```

---

#### 5. Delete Person
**DELETE** `/api/person/:id`

Delete a person.

**Path Parameters:**
- `id` (required, integer, min: 1) — Person ID

**Response (200):**
```json
{
  "success": true
}
```

**Status Codes:**
- `200` — Deleted successfully
- `400` — Invalid ID parameter
- `404` — Person not found
- `500` — Server error

**Example Request:**
```bash
DELETE /api/person/1
```

---

### Error Response Format

When validation errors occur, responses include detailed field-level errors:

```json
{
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format."
    },
    {
      "field": "firstName",
      "message": "firstName is required."
    }
  ]
}
```

## Validation

### Backend Validation
Backend validation is implemented using custom validation utilities in `src/utils/validation.ts`. This ensures data integrity and provides detailed error messages:

- **Email validation** — Proper format checking with regex
- **String validation** — Length constraints and trimming
- **Enum validation** — Status and source field constraints
- **Phone validation** — Flexible international format support
- **Date validation** — ISO date format verification
- **Integer validation** — ID and pagination parameter checks
- **Tags validation** — String or array support with constraints

All API endpoints validate input before processing and return structured error responses with field-level details.

### Frontend Validation
Frontend validation is implemented using the **Zod** library. Zod is a TypeScript-first schema validation with static type inference, providing:

- **Type-safe validation** — Validation logic automatically inferred from TypeScript types
- **Consistent schemas** — Frontend validation matches backend requirements exactly
- **User feedback** — Real-time validation errors before API submission
- **Schema reusability** — Validation schemas can be shared across components

The frontend uses Zod schemas to validate all person form inputs, ensuring a seamless user experience with instant feedback while reducing unnecessary API calls for invalid data.

## Authentication

Authentication for this CRM application would be implemented using **JWT (JSON Web Tokens)** with the following approach:

### JWT-Based Authentication Strategy

**Authentication Flow:**
1. **User Login** — User submits credentials (email and password) to a `/api/auth/login` endpoint
2. **Token Generation** — Backend validates credentials and generates JWT tokens if valid
3. **Token Storage** — Frontend stores tokens in secure HTTP-only cookies or secure storage
4. **Protected Requests** — All subsequent API requests include the JWT in the `Authorization` header
5. **Token Validation** — Backend middleware validates JWT before processing requests

### Implementation Details

**Access Token & Refresh Token:**
- **Access Token** — Short-lived JWT (15-60 minutes) used for API requests
- **Refresh Token** — Long-lived token (7-30 days) stored securely to obtain new access tokens
- **Token Rotation** — Refresh tokens are rotated on each use to prevent token replay attacks

**Authentication Middleware:**
A middleware in `src/middleware/auth.ts` would be created to:
- Extract JWT from request headers/cookies
- Verify token signature and expiration
- Extract user information from token payload
- Reject requests with invalid or expired tokens
- Return 401 Unauthorized for authentication failures

**Protected Routes:**
Protected API endpoints would use the authentication middleware:
```typescript
router.get('/:id', authenticateToken, async (req: Request, res: Response) => {
  // Only authenticated users can access this route
  const userId = req.user?.id; // User info from JWT payload
  // ... rest of endpoint logic
});
```

**Password Security:**
- Passwords hashed using **bcrypt** with salt rounds (10-12)
- Passwords never stored in plain text
- Never sent back in responses or logged

**User Table Requirements:**
A users table would store:
- User ID
- Email (unique)
- Password hash
- Name
- Role (admin, user, etc.)
- Created/Updated timestamps
- Last login timestamp

### Recommended Libraries

- **jsonwebtoken** — JWT creation and verification
- **bcrypt** — Password hashing and validation
- **express-jwt** — Express middleware for JWT authentication
- **cookie-parser** — Secure cookie handling for token storage

### Security Best Practices

- Use HTTPS only for all authentication requests
- Implement rate limiting on login endpoint to prevent brute force attacks
- Add CSRF protection for form-based requests
- Implement token blacklisting or short expiration for logout
- Store refresh tokens in secure, HTTP-only cookies
- Validate and sanitize all user inputs before authentication
- Implement multi-factor authentication (MFA) for enhanced security
- Log authentication events for security auditing

### Session Management

- Track active sessions per user
- Allow users to view and revoke active sessions
- Implement forced logout on suspicious activity
- Support concurrent sessions with configurable session limits

## Limitations and Productionizing

### Schema and Migration Steps
- Define schema in `src/schema.ts` and update models/types to match.
- Run `npx ts-node src/migrate.ts` to create or update tables.
- Run `npx ts-node src/seed.ts` to load sample data.
- Verify with `GET /api/person` to confirm schema changes are reflected.

### Tradeoffs and Next Improvements
- **Tradeoffs**: SQLite keeps setup simple and fast locally but limits concurrency and indexing options.
- **Next improvements**: Add full-text search, cursor-based pagination, and request-level caching.
- **Next improvements**: Add background jobs for exports/imports and data hygiene.

### Known Limitations
- **N+1 queries**: Some access patterns can result in multiple per-request queries. This is fine for small datasets but can be inefficient at scale.
- **Search indexing**: Search is basic and does not use full-text indexes. Performance degrades as the dataset grows.
- **Pagination approach**: Uses offset-based pagination, which can be slow on large tables and can skip/duplicate items with concurrent updates.

### What I Would Change for Production

**Database choice (Postgres)**
- Move from SQLite to Postgres for concurrency, durability, and indexing.
- Add proper connection pooling and run in a managed service.

**Migrations and backups**
- Use a formal migration tool (e.g., Drizzle migrations) and enforce migrations in CI.
- Schedule automated backups and retention policies with recovery testing.

**Environment management**
- Use a secrets manager (e.g., AWS Secrets Manager, Vault) and strict env validation at startup.
- Separate dev/stage/prod configuration with locked-down IAM roles.
- Use env files

**Caching strategy**
- Add an application cache (e.g., Redis) for hot lookups and rate limiting.
- Cache list responses with invalidation on writes or short TTLs.

**Observability**
- Structured logs with request IDs and JSON output.
- Metrics (latency, error rates, DB timings) and distributed traces.
- Alerting on error spikes, latency SLOs, and DB saturation.

## Folder Structure

- `src/` — source code
  - `routes/` — route definitions
  - `controllers/` — controller logic
  - `middleware/` — custom middleware

## Requirements
- Node.js 18+
- TypeScript

## License
MIT
