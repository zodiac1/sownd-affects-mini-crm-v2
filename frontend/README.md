# Sownd Affects Mini CRM — Frontend

This is the **Next.js** frontend for the Sownd Affects Mini CRM application. It provides a responsive web interface for managing customer relationships with real-time validation, secure API interactions, and thoughtful UX state handling.

## Overview

The frontend is a **Next.js 16** application using:
- **React 19** — UI component library
- **TypeScript** — Type safety across the codebase
- **Zod** — Schema validation for forms and server responses
- **TanStack React Query** — Server state management and caching
- **Tailwind CSS** — Utility-first styling
- **DOMPurify** — XSS sanitization for displayed content

## Quick Start

### Prerequisites
- **Node.js** 18 or higher
- **npm** (comes with Node.js)
- **Backend API** running at `http://localhost:3001` (see root README)

### Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file:
   ```bash
   NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open http://localhost:3000 in your browser

## Available Scripts

```bash
# Development server (with hot reload)
npm run dev

# Production build
npm run build

# Run production build locally
npm start

# Type check (TypeScript)
npm run type-check

# Lint code
npm run lint
```

## Project Structure

```
frontend/
├── public/                    # Static files (images, icons, etc.)
├── src/
│   ├── app/                   # Next.js App Router (pages)
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout with React Query provider
│   │   ├── page.tsx           # Home page
│   │   ├── people/            # People management routes
│   │   │   ├── page.tsx       # List all people
│   │   │   ├── [id]/          # Dynamic routes
│   │   │   │   ├── page.tsx   # View person details
│   │   │   ├── add/           # Create new person
│   │   │   │   └── page.tsx
│   │   │   ├── edit/          # Edit person
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   └── delete/        # Delete person
│   │   │       └── [id]/
│   │   │           └── page.tsx
│   │   └── react-query-provider.tsx  # React Query configuration
│   ├── components/            # Reusable React components
│   │   └── UXStates.tsx       # Reusable UX components (Loading, Error, Empty, etc.)
│   ├── pages/                 # Backend route handlers (API integration)
│   │   └── api/
│   │       └── person/        # Person API routes
│   ├── types/                 # TypeScript type definitions
│   │   ├── index.ts           # Main types (Person, PersonForm, etc.)
│   │   └── schemas.ts         # Zod validation schemas
│   └── utils/                 # Utility functions
│       ├── api.ts             # API helper functions
│       ├── csrf.ts            # CSRF token management + securedFetch
│       ├── localStorage.ts     # Local storage utilities
│       └── sanitize.ts        # XSS sanitization (DOMPurify)
├── eslint.config.mjs          # ESLint configuration
├── tsconfig.json              # TypeScript configuration
├── next.config.ts             # Next.js configuration
├── tailwind.config.ts         # Tailwind CSS configuration
└── postcss.config.mjs         # PostCSS configuration
```

## Key Concepts

### Type Safety with TypeScript & Zod

All types are centralized in `src/types/` and validated with **Zod** schemas:

```typescript
// src/types/index.ts
export interface Person {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  status: 'lead' | 'active' | 'churned';
  // ... other fields
}

// src/types/schemas.ts
export const PersonSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  status: z.enum(['lead', 'active', 'churned']),
  // ... other fields
});
```

**Benefits:**
- ✅ TypeScript catches type errors at compile time
- ✅ Zod validates at runtime (even server responses)
- ✅ Single source of truth for all data shapes

### Form Validation Pattern

Forms validate **twice** for best UX:

1. **Client-side (Zod)** — Real-time feedback as user types
2. **Server-side (Backend)** — Final validation before data storage

```typescript
// Example: Add Person form
const [data, setData] = useState<PersonForm>({ firstName: '', ... });
const [errors, setErrors] = useState<Record<string, string>>({});

function handleInputChange(field: string, value: string) {
  setData(prev => ({ ...prev, [field]: value }));
  
  // Clear error for this field when user starts typing
  setErrors(prev => ({ ...prev, [field]: '' }));
  
  // Validate field with Zod
  const result = PersonSchema.pick({ [field]: true }).safeParse({ [field]: value });
  if (!result.success) {
    setErrors(prev => ({
      ...prev,
      [field]: result.error.errors[0].message
    }));
  }
}
```

### Server State Management with React Query

React Query (TanStack Query) handles server state:

```typescript
const { data, isLoading, isError, error, refetch } = useQuery({
  queryKey: ['people', page, pageSize, status],  // Cache key
  queryFn: async () => {
    const res = await fetch(`/api/person?page=${page}&pageSize=${pageSize}&status=${status}`);
    if (!res.ok) throw new Error('Failed to fetch');
    return res.json();
  },
  staleTime: 5 * 60 * 1000,           // 5 minutes
  gcTime: 10 * 60 * 1000,             // 10 minutes
});
```

**Why React Query?**
- ✅ Automatic caching and deduplication
- ✅ Background refetching
- ✅ Optimistic updates
- ✅ Built-in error handling

### Client State Persistence with LocalStorage

Non-sensitive UI state is persisted to survive page refreshes:

```typescript
// src/utils/localStorage.ts
export const STORAGE_KEYS = {
  PEOPLE_LIST_FILTERS: 'people_list_filters',
  FORM_DRAFT: 'form_draft',
};

// Saving filters
function saveFilters(filters: { q: string; sort: string; page: number }) {
  localStorage.setItem(STORAGE_KEYS.PEOPLE_LIST_FILTERS, JSON.stringify(filters));
}

// Retrieving filters
const filters = JSON.parse(localStorage.getItem(STORAGE_KEYS.PEOPLE_LIST_FILTERS) || '{}');
```

**What's persisted:**
- ✅ Search query, sort order, current page
- ✅ Form drafts (in progress, not yet submitted)
- ✅ User preferences (filters being applied)

**What's NOT persisted:**
- ❌ Authentication tokens (use HTTP-only cookies in production)
- ❌ Sensitive data (passwords, etc.)
- ❌ Server state (use React Query cache instead)

### Security Patterns

#### CSRF Protection

Every state-mutating request includes a CSRF token:

```typescript
// src/utils/csrf.ts
export async function securedFetch(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem('csrf_token');
  
  const headers = new Headers(options.headers || {});
  if (token && options.method && ['POST', 'PUT', 'DELETE'].includes(options.method)) {
    headers.set('X-CSRF-Token', token);
  }
  
  return fetch(url, { ...options, headers });
}

// Usage: All mutations use securedFetch instead of fetch
const res = await securedFetch('/api/person', {
  method: 'POST',
  body: JSON.stringify(data),
});
```

**Why?** Prevents cross-site request forgery attacks where attacker tricks user into making unwanted API calls.

#### XSS Sanitization

All displayed user content is sanitized with DOMPurify:

```typescript
// src/utils/sanitize.ts
import DOMPurify from 'dompurify';

export function safeText(text: string | null | undefined): string {
  if (!text) return '';
  return DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });
}

// Usage: When displaying person data
<div>{safeText(person.firstName)} {safeText(person.lastName)}</div>
<div>Email: {safeText(person.email)}</div>
```

**Why two layers?** 
- Backend sanitization: Prevents malicious data storage
- Frontend sanitization: Defense-in-depth if data still contains HTML

### UX State Components

Reusable components for consistent loading/error/empty states:

```typescript
// src/components/UXStates.tsx

// Loading indicator
<LoadingSpinner message="Loading people..." />

// Error with retry
<ErrorAlert 
  message="Failed to load people"
  retry={() => refetch()}
  onDismiss={() => setError('')}
/>

// Success confirmation
<SuccessAlert message="Person created successfully!" />

// Empty state with action
<EmptyState
  title="No people found"
  message="Try adjusting filters or add a new person"
  actionLabel="Add Person"
  onAction={() => router.push('/people/add')}
/>

// Form skeleton during initial load
<FormSkeleton />
```

**Benefits:**
- ✅ Consistent UX across all pages
- ✅ Accessible component design (ARIA labels)
- ✅ Smooth loading states with animations
- ✅ Clear error messages with retry options

## Common Development Tasks

### Add a New People Filter

1. Update the query parameters in `src/types/index.ts`:
   ```typescript
   export interface PeopleListParams {
     q?: string;
     sort?: 'asc' | 'desc';
     status?: PersonStatus;
     page?: number;
     pageSize?: number;
     // Add new filter here:
     companyFilter?: string;
   }
   ```

2. Update the validation schema in `src/types/schemas.ts`:
   ```typescript
   export const PeopleListParamsSchema = z.object({
     // ... existing fields
     companyFilter: z.string().optional(),
   });
   ```

3. Update the list page to include the new filter button/input in `src/app/people/page.tsx`

4. Backend automatically handles new query parameters in validation

### Create a New Form

1. Define the form type in `src/types/index.ts`
2. Create a Zod schema in `src/types/schemas.ts`
3. Create a new page in `src/app/` that:
   - Uses the schema for validation
   - Displays validation errors
   - Calls `securedFetch` for mutations
   - Shows loading/error/success states
4. Use reusable components from `src/components/UXStates.tsx`

### Integrate with Backend

1. Backend provides REST API at `/api/person/*`
2. Frontend calls backend via `securedFetch` (for mutations) or `fetch` (for queries)
3. All responses validated with Zod schemas from `src/types/schemas.ts`
4. Errors handled with `<ErrorAlert />` component
5. Loading states handled with `<LoadingSpinner />` component

## Debugging Tips

### React Query DevTools

To inspect React Query state (useful for debugging caching issues):

```typescript
// Add this temporarily to any page
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

export default function Page() {
  return (
    <>
      {/* Your page content */}
      <ReactQueryDevtools initialIsOpen={false} />
    </>
  );
}
```

### LocalStorage Inspection

Check persisted state in browser DevTools:
1. Open Inspector (F12)
2. Go to "Application" → "Local Storage"
3. Check keys like `people_list_filters`

### Network Tab

Debug API calls:
1. Open Inspector (F12)
2. Go to "Network" tab
3. Filter by "Fetch/XHR"
4. Check request headers (CSRF token must be present)
5. Check response status and body

### TypeScript Errors

Run type checking without build:
```bash
npm run type-check
```

Stops at first error with line numbers and file locations.

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_BACKEND_URL` | Backend API URL (public, included in client) | `http://localhost:3001` |

**Note:** Any variable prefixed with `NEXT_PUBLIC_` is exposed to the browser. Never put secrets there.

## Browser Support

Built with modern JavaScript and CSS. Tested on:
- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome)

## Performance Optimization

The frontend is already optimized for:
- ✅ **Code splitting** — Next.js automatically splits routes
- ✅ **Image optimization** — Next.js Image component
- ✅ **CSS optimization** — Tailwind purges unused styles
- ✅ **Query caching** — React Query deduplicates requests
- ✅ **Font optimization** — Geist font with fallbacks

### Creating a Production Build

```bash
npm run build
npm start
```

Build output in `.next/` folder. Ready to deploy to Vercel or any Node.js host.

## Security Checklist for Deployment

- [ ] CSRF tokens are included in all mutations (via `securedFetch`)
- [ ] All user content is sanitized with `safeText()` before display
- [ ] No secrets hardcoded (check `.env.local` is in `.gitignore`)
- [ ] Backend API requires HTTPS in production
- [ ] CORS is properly configured on backend
- [ ] Rate limiting is enabled on backend
- [ ] Error messages don't leak sensitive information
- [ ] Form inputs have proper validation

## Troubleshooting

### "Cannot reach backend" error

**Problem:** API calls fail with network error
- Check backend is running: `cd backend && npm run dev`
- Check `NEXT_PUBLIC_BACKEND_URL` matches backend port
- Check CORS is enabled on backend
- Check backend is not behind VPN/firewall

### Form validation always shows error

**Problem:** Zod schema is too strict
- Check regex patterns in `src/types/schemas.ts`
- Ensure min/max length values are realistic
- Test with console.log before submitting

### Stale data after update

**Problem:** Form updates but page shows old data
- Clear React Query cache: `queryClient.invalidateQueries({ queryKey: ['people'] })`
- Or trigger refetch: `refetch()`
- Or reduce `staleTime` in React Query config

### Build fails with TypeScript errors

**Problem:** `npm run build` shows type errors
- Run `npm run type-check` to see all errors
- Fix errors one by one (check error messages for hints)
- Don't use `@ts-ignore` unless absolutely necessary

## Further Reading

- [Next.js Documentation](https://nextjs.org/docs)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Zod Documentation](https://zod.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [DOMPurify Documentation](https://github.com/cure53/DOMPurify)

## Contributing

This is a learning project. Contributions welcome! Please:
1. Create a feature branch
2. Make changes with clear commit messages
3. Test locally before pushing
4. Ensure TypeScript has no errors
5. Run `npm run lint` before submitting PR


