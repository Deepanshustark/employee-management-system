# Employee Management System

A React + Vite employee management workspace backed by Express, MongoDB and cookie-based JWT authentication.

## Project structure

- `backend/` — Express API, Mongoose models, controllers, middleware and seed/migration scripts.
- `frontend/` — React application organised by features (`auth`, `dashboard`, `employees`, `departments`, `profile`).

## Backend setup

1. Open a terminal in `backend/`.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and the admin credentials.
4. Start the API with `npm run dev`.
5. In a second backend terminal, run `npm run seed` once to create the first Admin account.

The API runs on `http://localhost:3000` by default. Health check: `GET http://localhost:3000/health`.

Employee accounts are created by an Admin through `POST /api/employees`. Public self-registration is disabled so a login User cannot be created without its matching Employee profile.

## Employee ID format

New employee IDs are generated sequentially: `EMP001`, `EMP002`, `EMP003`, and so on. The counter is incremented in the same MongoDB transaction as employee creation, and the employee ID has a unique index.

### Existing database migration

The previous model generated UUID-style employee IDs. If your database already contains employee records and you want all of them converted to the `EMP001` format:

1. Take a MongoDB backup first.
2. Run a dry run from `backend/`:
   `npm run migrate:employee-ids`
3. Review the number of records it reports.
4. Apply only when you are ready:
   `npm run migrate:employee-ids -- --apply`

The migration assigns IDs in employee creation order, including soft-deleted records, then sets the counter to the final sequence. Do not run the apply command against a database whose IDs are referenced by external systems unless those references are updated too.

## Frontend setup

1. Open a second terminal in `frontend/`.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` if you need a non-default API URL.
4. Start Vite with `npm run dev`.

The frontend defaults to `http://localhost:3000/api`. The backend `CLIENT_URL` must match the frontend origin (normally `http://localhost:5173`) because authentication uses HTTP-only cookies and credentialed CORS.

## Frontend improvements

- Forms use React Hook Form for field validation, inline errors and server-side error messages.
- Destructive actions (employee/department deletion) and sign-out use a centered confirmation dialog rather than the browser confirm popup.
- Department cards allow Admins to switch departments between Active and Inactive. Inactive departments are excluded from the employee create/edit form.
- Employee dashboard shows the signed-in employee ID, department, designation, tenure, work email, phone, joining date and employment type.
- Typography and form controls have been enlarged for readability.

If you are updating an existing checkout, run `npm install` inside `frontend/` so npm adds React Hook Form to the lockfile and installs it.

## Roles

- **Admin:** dashboard, employee directory, employee create/update/soft-delete, department management.
- **Employee:** dashboard and own profile only.

## Important API routes

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/getMe`
- `GET /api/departments`
- `POST /api/departments` (Admin)
- `GET /api/employees` (Admin; supports search, filters, sort and pagination)
- `POST /api/employees` (Admin)
- `GET /api/employees/:id` (Admin)
- `PUT /api/employees/:id` (Admin)
- `DELETE /api/employees/:id` (Admin; soft delete)
- `GET /api/employees/profile` (Employee)
