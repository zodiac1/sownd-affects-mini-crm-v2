# Sownd Affects Mini CRM

A full-stack customer relationship management (CRM) application built with **Node.js/Express** (backend) and **Next.js** (frontend). This project demonstrates modern fullstack development practices including type-safe APIs, input validation, CSRF protection, XSS sanitization, and responsive UI with proper loading/error/empty states.

## What This CRM Does

This mini CRM helps sales and business teams manage customer relationships by:
- **Organize contacts** — Store and manage customer information (name, email, company, role, etc.)
- **Track status** — Categorize contacts as leads, active customers, or churned
- **Search & filter** — Find contacts quickly by name, email, or status
- **Record interactions** — Track notes, last contact date, source, and custom tags
- **Data persistence** — All information is securely stored in a local SQLite database

The application is designed to be simple to set up locally while following real-world security and UX best practices.

## Architecture Overview

```
Frontend (Next.js 16)       Backend (Express + TypeScript)
├── React Components        ├── REST API (/api/person/*)
├── Form Validation (Zod)   ├── Input Validation & Sanitization
├── Local Storage           ├── CSRF Protection
├── UX State Management     └── SQLite Database
└── CSRF Token Handling
```

**Key Technologies:**
- **Backend**: Express.js, TypeScript, SQLite, Drizzle ORM
- **Frontend**: Next.js 16, React, TanStack React Query, Zod, Tailwind CSS
- **Security**: CSRF tokens, XSS sanitization (backend + frontend), rate limiting, helmet security headers
- **State**: React hooks + localStorage for client-side persistence + React Query for server state

---

## Getting Started

### Option 1: Run with Docker (Recommended)

1. **Download and install Docker Desktop**: https://www.docker.com/products/docker-desktop/
2. **Start Docker Desktop** to activate the Docker engine
3. **In your project root**, run:
   ```bash
   docker compose up
   ```
4. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

Docker handles all setup automatically — no need to install Node.js or configure databases locally.

### Option 2: Run Locally (Manual Setup)

If you prefer running locally without Docker:

#### Prerequisites
- **Node.js** 18 or higher
- **npm** (comes with Node.js)

#### Backend Setup

1. Navigate to backend and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Initialize the database and load sample data:
   ```bash
   npx ts-node src/migrate.ts    # Create database schema
   npx ts-node src/seed.ts       # Load sample data
   ```

3. Start the backend server:
   ```bash
   npm run dev
   ```
   Backend API available at: **http://localhost:3001**

#### Frontend Setup

1. Navigate to frontend and install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Create a `.env.local` file in the `frontend` directory:
   ```
   NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
   ```

3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   Frontend available at: **http://localhost:3000**

#### Running Both Locally

Open **two terminal windows** and run simultaneously:
- **Terminal 1**: `cd backend && npm run dev`
- **Terminal 2**: `cd frontend && npm run dev`

The frontend will communicate with the backend at `http://localhost:3001`.

---

## Project Features

### Input Validation & Security

The application implements **defense-in-depth** validation and security:

**Backend Side:**
- ✅ Email format validation with regex
- ✅ Phone number format validation
- ✅ String length constraints (firstName: 1-100, company: 1-150, notes: 1-1000, etc.)
- ✅ Enum constraints (status: lead/active/churned, source: referral/inbound/event/outbound/other)
- ✅ XSS sanitization on all text inputs using `xss` library
- ✅ CSRF token validation on all state-mutating requests (POST, PUT, DELETE)
- ✅ Rate limiting on API endpoints
- ✅ Detailed error messages (field-level validation feedback)

**Frontend Side:**
- ✅ Type-safe validation using **Zod** schemas
- ✅ Real-time validation error display before API submission
- ✅ HTML sanitization on displayed content using **DOMPurify**
- ✅ CSRF token management and automatic inclusion in mutations
- ✅ Secure fetch wrapper (`securedFetch`) that handles token headers

**Validation Endpoints:**
All endpoints validate input using the validation framework in `src/utils/validators/`:
- `fieldValidators.ts` — Individual field validation (email, phone, strings, enums, etc.)
- `personValidator.ts` — Person record validation
- `validatePersonRequest.ts` — Express middleware that validates HTTP requests

### UX State Management

Every page properly handles loading, error, and empty states:

**Reusable Components** (`src/components/UXStates.tsx`):
- `<LoadingSpinner />` — Animated spinner with message during data fetching
- `<ErrorAlert />` — Error message with dismiss and retry buttons
- `<SuccessAlert />` — Success confirmation with auto-dismiss
- `<EmptyState />` — Placeholder UI when no data exists
- `<FormSkeleton />` — Skeleton loader for form fields during initial load

**All Pages Implement:**
- ✅ Distinct loading states (initial fetch vs submission)
- ✅ Categorized error handling (404 vs 409 vs 500 vs network errors)
- ✅ Retry mechanisms on failed requests
- ✅ Success feedback with auto-redirect
- ✅ Form inputs disabled during submission
- ✅ Error clearing when user interacts

Pages updated:
- **List (`/people`)** — Table with loading skeleton, error recovery, empty state
- **View (`/people/[id]`)** — Detail page with proper loading/error/retry flows
- **Add (`/people/add`)** — Form with validation feedback and success redirect
- **Edit (`/people/edit/[id]`)** — Form with distinct loading states and retry
- **Delete (`/people/delete/[id]`)** — Confirmation dialog with error handling

---

## API Endpoints

### Overview
All person management endpoints are prefixed with `/api/person`. The API uses standard HTTP methods and returns JSON responses with appropriate status codes.

### Query Parameters Standard
Most endpoints support filtering and pagination:
- `page` (optional, integer, default: 1) — Page number
- `pageSize` (optional, integer, default: 10, max: 100) — Results per page
- `q` (optional, string) — Search query (firstName, lastName, or email)
- `status` (optional, string) — Filter: `lead`, `active`, or `churned`
- `sort` (optional, string) — Sort order: `asc` (oldest first) or `desc` (newest first, default)

### Person API

#### 1. List People
**GET** `/api/person`

Retrieve all people with pagination, search, and filtering.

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

- **Email validation** — Proper format checking with regex: `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`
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

---

## Security

This application implements **multiple layers of security** to protect user data and prevent common web vulnerabilities. Security is not an afterthought but integrated throughout the codebase.

### CSRF Protection

Every state-mutating operation (POST, PUT, DELETE) requires a valid CSRF token:

**Backend** (`src/middleware/csrf.ts`):
- Generates unique CSRF tokens per session
- Validates CSRF tokens on mutating requests
- Returns 403 Forbidden if token is missing or invalid

**Frontend** (`src/utils/csrf.ts`):
- `securedFetch()` wrapper automatically attaches CSRF tokens to requests
- CSRF tokens stored securely and refreshed on each mutation
- All forms and API mutations use `securedFetch` instead of raw `fetch`

**Usage Example:**
```typescript
// Backend: CSRF validation middleware applied to all mutating routes
router.post('/api/person', csrfProtection, validatePersonRequest, createPerson);

// Frontend: Automatic token handling
const res = await securedFetch('/api/person', {
  method: 'POST',
  body: JSON.stringify(data)
});
```

### Input Sanitization

All user input is sanitized to prevent XSS (Cross-Site Scripting) attacks:

**Backend** (`src/utils/sanitize.ts`):
- Uses `xss` library to remove malicious HTML/JavaScript from text inputs
- Applied to all user inputs in `PersonRepository.create()` and `PersonRepository.update()`
- Prevents stored XSS attacks

**Frontend** (`src/utils/sanitize.ts`):
- Uses **DOMPurify** to clean HTML before rendering
- `safeText()` function sanitizes all displayed user content
- Applied to all person data displayed on pages (name, email, notes, etc.)
- Prevents DOM-based XSS attacks

**Why Two Layers?** Defense-in-depth: backend sanitization prevents storage of malicious data, frontend sanitization protects even if data somehow bypasses backend validation.

### HTTP Security Headers

Backend includes **helmet.js** configuration for security headers:

```typescript
helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    }
  },
  hsts: { maxAge: 31536000, includeSubDomains: true },
  frameguard: { action: 'deny' },
  noSniff: true,
  xssFilter: true
})
```

This prevents clickjacking attacks, MIME sniffing, and enforces strict content policies.

### Rate Limiting

Global rate limiting is implemented on the backend:

```typescript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // 100 requests per window
  standardHeaders: true,
  legacyHeaders: false
});
app.use(limiter);
```

Prevents brute force attacks and API abuse.

### Environment Validation

Backend validates critical configuration at startup:

```typescript
if (!process.env.NODE_ENV || !['development', 'production'].includes(process.env.NODE_ENV)) {
  throw new Error('Invalid NODE_ENV');
}
```

Ensures application runs with valid configuration and fail fast if something is misconfigured.

### Error Handling

Error messages are intentionally vague to users but detailed in logs:

**User sees:** "Failed to load people. Please try again."
**Backend logs:** Detailed error with stack trace for debugging

This prevents information leakage that attackers could exploit.

---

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

## Limitations and Production Considerations

### Known Limitations

This project prioritizes **simplicity and learning** over production scalability. These limitations should be addressed before deploying to production:

**Database Limitations:**
- **Concurrency**: SQLite locks the entire database during writes. Multiple concurrent users will experience delays. **Fix:** Switch to Postgres.
- **N+1 Query Risk**: Some access patterns could result in multiple queries per request. Fine for small datasets (<10K records) but problematic at scale. **Fix:** Add query optimization and caching.
- **Search Performance**: Search is basic regex matching without full-text indexes. Performance degrades exponentially as dataset grows. **Fix:** Add dedicated search indices or use Postgres full-text search.
- **Pagination Tradeoffs**: Uses offset-based pagination which can be slow on large tables and risks skipping/duplicating rows with concurrent updates. **Fix:** Implement cursor-based pagination.

**Application Limitations:**
- **No Authentication**: Currently, anyone with network access can access the API. All endpoints are public. **Fix:** Implement JWT-based authentication (strategy documented below).
- **No Multi-tenancy**: Single instance serves all data together. No user isolation. **Fix:** Add user/organization concept with permission checks.
- **No Audit Logging**: No record of who changed what data or when. **Fix:** Add audit trail with timestamps and user IDs.

**Operational Limitations:**
- **Backups**: No automated backup strategy. Losing the database file means data loss. **Fix:** Automated backups with retention and recovery testing.
- **Monitoring**: No logs, metrics, or alerts. Failures are silent. **Fix:** Add structured logging, metrics collection, and alerting.
- **Environment Management**: No secrets management or environment validation beyond basic checks. **Fix:** Use a secrets manager (AWS Secrets Manager, HashiCorp Vault).

### Development Setup Checklist

```bash
# Database setup
npx ts-node src/migrate.ts    # Create tables
npx ts-node src/seed.ts       # Load sample data

# Backend
cd backend
npm install
npm run dev                    # Runs on port 3001

# Frontend (in another terminal)
cd frontend
npm install
echo "NEXT_PUBLIC_BACKEND_URL=http://localhost:3001" > .env.local
npm run dev                    # Runs on port 3000
```

### What I Would Change for Production

**1. Database: Migrate to Postgres**
```
Current: SQLite (single file, in-process, limited concurrency)
Production: Postgres (managed service, connection pooling, ACID compliance)
Reason: Supports concurrent writes, better indexing, enterprise-grade reliability
```

**2. Authentication & Authorization**
```
Current: No authentication (public API)
Production: JWT with access/refresh tokens, user-based permissions
Details: See "Authentication" section below for full strategy
```

**3. Secrets Management**
```
Current: Environment variables in .env
Production: AWS Secrets Manager, HashiCorp Vault, or Azure Key Vault
Reason: Rotate secrets without redeploys, audit access, fine-grained IAM control
```

**4. Observability & Alerting**
```
Current: Console logs only
Production: Structured JSON logging (request ID, traces), metrics (latency, errors),
           distributed tracing (OpenTelemetry), alerting on SLO violations
Integration: CloudWatch, DataDog, Prometheus, or similar
```

**5. Caching Layer**
```
Current: No caching
Production: Redis for:
  - Rate limiting per user
  - Session storage
  - Frequently accessed lists (with TTL or invalidation)
  - Search result caching
Benefit: Reduces database pressure, improves response times 10-100x
```

**6. API Versioning & Deprecation**
```
Current: Single API version (/api/person/*)
Production: Version endpoints (/api/v1/person/*, /api/v2/person/*)
Reason: Allow breaking changes without disrupting existing clients
```

**7. Deployment & CI/CD**
```
Current: Manual local runs
Production: 
  - Infrastructure as Code (Terraform, CloudFormation)
  - Docker images pushed to registries (ECR, Docker Hub)
  - CI/CD pipeline (GitHub Actions, GitLab CI) with:
    - Automated testing
    - Security scanning (SAST, dependency checks)
    - Deployment gates (staging → production)
    - Automated rollbacks
```

**8. Database Migrations**
```
Current: Manual npm scripts
Production:
  - Formal migration tool (Drizzle migrations, Flyway, Liquibase)
  - Migrations run automatically on deployment
  - Ability to rollback fast
  - Schema versioning tracked in version control
```

---

## Folder Structure

- `src/` — source code
  - `routes/` — route definitions
  - `controllers/` — controller logic
  - `middleware/` — custom middleware

## Requirements
- Node.js 18+
- TypeScript

---

## Appendix: Prompts Used & Implementation Phases

This project was developed with AI assistance following a rigorous quality audit approach. Development progressed through three distinct phases:

### Phase 1: Security & Input Validation Audit

**Prompt: "Check frontend and backend codebases for input validation and security awareness"**
- AI-assisted: Comprehensive security audit identifying 10 categories of vulnerabilities and improvements
- Documented: Security audit report with risk levels (high, medium, low)
- Coverage: CSRF protection, input sanitization, error handling, validation, headers, rate limiting

### Phase 2: Security Implementation

**Prompts:**
1. "Implement CSRF protection"
   - Created: `backend/src/middleware/csrf.ts` (token generation/validation)
   - Created: `frontend/src/utils/csrf.ts` (token storage and securedFetch wrapper)
   - Updated: `backend/src/index.ts` (CSRF middleware registration)

2. "Add input sanitization for XSS prevention"
   - Created: `backend/src/utils/sanitize.ts` (xss library integration)
   - Created: `frontend/src/utils/sanitize.ts` (DOMPurify integration)
   - Updated: `backend/src/models/person.repository.ts` (sanitizeString calls)
   - Updated: All frontend pages with `safeText()` sanitization

3. "Improve email validation"
   - Updated: `backend/src/utils/validators/fieldValidators.ts`
   - Implemented: Stronger regex requiring 2+ char TLDs

4. "Add HTTP security headers"
   - Updated: `backend/src/index.ts` (helmet configuration, compression, CORS)

5. "Add environment validation"
   - Updated: `backend/src/index.ts` (startup checks for NODE_ENV)

**Packages Added:**
- Backend: `compression`, `csurf`, `xss`, `@types/compression`
- Frontend: `dompurify`, `@types/dompurify`

**Result:** Both projects compile successfully with all security improvements in place.

### Phase 3: UX State Management & Error Handling

**Prompt: "Check frontend codebase for good UX states (loading/error/empty)"**
- AI-assisted: Comprehensive UX audit documenting gaps in loading indicators, error handling, and empty states
- Documented: UX states audit report identifying 8 issues across 5 pages

**Prompts:**
1. "Create reusable UX state components"
   - Created: `frontend/src/components/UXStates.tsx` with 5 exportable components:
     - `LoadingSpinner(message)` — Animated loading indicator
     - `ErrorAlert(message, onDismiss, retry)` — Error display with actions
     - `SuccessAlert(message, onDismiss)` — Success confirmation
     - `EmptyState(title, message, actionLabel, onAction)` — Empty state placeholder
     - `FormSkeleton()` — Form field skeleton loader

2. "Improve loading and error states across all pages"
   - Updated: `frontend/src/app/people/add/page.tsx` (ErrorAlert, success state, input-based error clearing)
   - Updated: `frontend/src/app/people/edit/[id]/page.tsx` (distinct loading states, FormSkeleton, retry, specific error codes)
   - Updated: `frontend/src/app/people/delete/[id]/page.tsx` (LoadingSpinner, ErrorAlert with retry)
   - Updated: `frontend/src/app/people/[id]/page.tsx` (ErrorAlert with retry, EmptyState)
   - Updated: `frontend/src/app/people/page.tsx` (LoadingSpinner, ErrorAlert, EmptyState, delete error handling)

**Improvements Implemented:**
- ✅ Separated initial data fetching from form submission loading states
- ✅ Better error categorization (404, 409, 500, network errors)
- ✅ Retry mechanisms on all failed requests
- ✅ Success feedback with automatic redirect after 1.5s
- ✅ Form inputs disabled during submission
- ✅ Spinner animations in buttons with visual feedback
- ✅ Error clearing when user interacts with form
- ✅ Accessible component design with proper ARIA attributes
- ✅ Consistent styling across all pages

**Result:** All 5 pages have comprehensive UX state handling with improved user feedback.

---

### Backend Development Details

**Prompt: "Add validation of input values"**
- AI-assisted: Validation framework (`src/utils/validators/`)
- Created: `types.ts`, `fieldValidators.ts`, `personValidator.ts`
- Components: Email, phone, date, tags, enum validation with detailed error messages

**Prompt: "Create and use database models"**
- AI-assisted: Repository pattern implementation
- Created: `person.model.ts` (types), `person.repository.ts` (data access)
- Methods: findById, findAll, create, update, delete with sanitization

**Prompt: "Use type guards across the entire codebase"**
- AI-assisted: Runtime type safety
- Created: `typeGuards.ts` with 20+ guard functions
- Components: isPerson, isValidEmail, isError, isUniqueConstraintError, primitives

---

### Frontend Development Details

**Prompt: "Refactor entire frontend code base to place types in a separate file and to use a single file for a component"**
- AI-assisted: Frontend architecture refactoring
- Created: `src/types/index.ts` (centralized types)
- Created: `src/types/schemas.ts` (Zod validation schemas)
- Created: `src/utils/api.ts` (API utility functions)
- Refactored: All components to use centralized types

**Prompt: "Persist the page to local storage"**
- AI-assisted: LocalStorage persistence
- Created: `src/utils/localStorage.ts` with safe storage operations
- Features: Form state persistence, filter persistence, auto-cleanup

---

### Infrastructure & Deployment

**Prompt: "Fix Docker ECONNREFUSED error"**
- AI-assisted: Docker networking troubleshooting
- Fixed: Backend URL environment variables, container-to-container communication

---

### Summary of AI-Assisted Components

| Category | Component | Status |
|----------|-----------|--------|
| **Security** | CSRF middleware & tokens | ✅ Implemented |
| **Security** | Input sanitization (XSS) | ✅ Implemented |
| **Security** | HTTP headers (helmet) | ✅ Implemented |
| **Security** | Rate limiting | ✅ Implemented |
| **Validation** | Backend validators | ✅ Implemented |
| **Validation** | Frontend schemas (Zod) | ✅ Implemented |
| **Database** | Schema & migrations | ✅ Implemented |
| **Database** | Repository pattern | ✅ Implemented |
| **UX** | Loading states | ✅ Implemented |
| **UX** | Error handling | ✅ Implemented |
| **UX** | Empty states | ✅ Implemented |
| **UX** | Reusable components | ✅ Implemented |
| **API** | Person CRUD endpoints | ✅ Implemented |
| **API** | Error response format | ✅ Implemented |
| **Frontend** | Type system | ✅ Implemented |
| **Frontend** | React Query integration | ✅ Implemented |
| **Frontend** | Form components | ✅ Implemented |
| **Docker** | Container setup | ✅ Implemented |
| **Documentation** | API documentation | ✅ Implemented |
| **Documentation** | Authentication strategy | ✅ Documented |
| **Documentation** | Security best practices | ✅ Documented |
| **Documentation** | Production checklist | ✅ Documented |

---

## License
MIT
