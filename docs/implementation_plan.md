# Implementation Plan: Resolving 500 Internal Server Errors

## Goals
1.  **Resolve 500 Errors** on backend legacy routes (`/contact`, `/login`, etc.) caused by missing template files.
2.  **Align Frontend API Calls** with the FastAPI backend structure (fixing 404s and enabling data persistence).
3.  **Bridge the Gap** between the user's expectations (Netify/AIZEN context) and the current state of the code.

## User Review Required
> [!IMPORTANT]
> The "500 Internal Server Error" is reproducible on the backend at `http://localhost:8000/contact` because the `contact.html` template is missing.
> 
> [!WARNING]
> The frontend (Next.js) is currently "disconnected" from the backend in many places (it uses mocked logic for listing creation and doesn't point to the correct auth endpoints).

## Proposed Changes

### [Component] Backend (FastAPI)

#### [MODIFY] [pages.py](file:///d:/rentify.v3/rentify-project-/back-end/app/api/routes/pages.py)
*   Update `template()` function to check if the file exists using `Path.exists()`.
*   If the file is missing, return a `404 Not Found` response instead of allowing a 500 error to bubble up.

#### [NEW] [Placeholder Templates](file:///d:/rentify.v3/rentify-project-/back-end/templates/)
*   Create minimal placeholder templates for `index.html`, `login.html`, and `contact.html` to avoid 404s/500s for legacy clients.

### [Component] Frontend (Next.js)

#### [MODIFY] [login/page.tsx](file:///d:/rentify.v3/rentify-project-/rentify-next/app/login/page.tsx)
*   Fix the login endpoint from `http://127.0.0.1:8000/api/login/` to `http://127.0.0.1:8000/v1/auth/token`.
*   Update the payload to match `OAuth2PasswordRequestForm` (standard in FastAPI auth).

#### [MODIFY] [add/page.tsx](file:///d:/rentify.v3/rentify-project-/rentify-next/app/add/page.tsx)
*   Replace the `alert` in the `publish` function with an actual `fetch` call to `POST http://localhost:8000/v1/listings/`.
*   Ensure that language data (`en`/`ar`) is correctly wrapped for the backend's `JSONB` fields.

#### [MODIFY] [myown/page.tsx](file:///d:/rentify.v3/rentify-project-/rentify-next/app/myown/page.tsx)
*   Fetch the user's specific listings from the backend on mount.

## Open Questions
- Should I prioritize fixing the legacy HTML templates, or focus on moving all logic to the Next.js frontend?
- Are there specific database tables (SQL) that you suspect are "broken"? I checked PostGIS and it seems to respond correctly (returning `[]` for empty tables), so a 500 error for SQL queries usually implies a connection string issue or a missing table.

## Verification Plan

### Automated Tests
*   Run `curl.exe -i http://localhost:8000/contact` and verify it no longer returns a 500.
*   Test the login flow manually in the browser using the subagent.

### Manual Verification
*   Create a listing on `/add` and verify it appears on the dashboard (`/myown`) after being successfully stored in the PostgreSQL database.
