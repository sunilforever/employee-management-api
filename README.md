# Employee Management REST API

CRUD REST API built with Node.js, Express and PostgreSQL.

## Requirements
- Node.js 18+
- PostgreSQL 13+

## Setup

1. Create a PostgreSQL database:

   ```sql
   CREATE DATABASE employee_management;
   ```

2. Apply the schema:

   ```bash
   psql -U postgres -d employee_management -f db/schema.sql
   ```

3. Install dependencies and configure environment:

   ```bash
   npm install
   cp .env.example .env
   ```

   Update `.env` with your PostgreSQL credentials. On Windows PowerShell use `Copy-Item .env.example .env` instead of `cp` if needed.

4. Start the API:

   ```bash
   npm run dev
   ```

   Production start: `npm start`

The API defaults to `http://localhost:3000`.

## Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API/database health check |
| POST | `/api/employees` | Create employee |
| GET | `/api/employees` | List employees (pagination/search/filter) |
| GET | `/api/employees/:id` | Get one employee |
| PUT | `/api/employees/:id` | Update employee fields |
| PATCH | `/api/employees/:id` | Partially update employee fields |
| DELETE | `/api/employees/:id` | Delete employee |

## Employee fields

Required: `first_name`, `last_name`, `email`.
Optional: `phone`, `department`, `job_title`, `salary`, `hire_date` (`YYYY-MM-DD`).

## Examples

Create employee:

```bash
curl -X POST http://localhost:3000/api/employees \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Asha","last_name":"Sharma","email":"asha.sharma@example.com","department":"Engineering","job_title":"Software Engineer","salary":75000,"hire_date":"2025-01-15"}'
```

List with pagination, search and department filter:

```bash
curl "http://localhost:3000/api/employees?page=1&limit=10&search=asha&department=Engineering"
```

Get, update and delete:

```bash
curl http://localhost:3000/api/employees/1
curl -X PATCH http://localhost:3000/api/employees/1 -H "Content-Type: application/json" -d '{"job_title":"Senior Software Engineer"}'
curl -X DELETE http://localhost:3000/api/employees/1
```

## Notes
- SQL statements use parameterized values.
- Email addresses are unique in the database.
- List endpoint supports `page`, `limit` (max 100), `search` and `department`.
- Do not commit `.env`; it contains credentials.
- For production, configure TLS for remote PostgreSQL as required, restrict network access, add authentication/authorization, and use a migration tool rather than manually applying schema changes.

## Contact Us API

Apply the updated schema to your target database (this is safe for existing employee rows):

```bash
psql -h YOUR_RDS_ENDPOINT -U YOUR_DB_USER -d YOUR_DB_NAME -f db/schema.sql
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contact` | Submit a contact enquiry (public) |
| GET | `/api/contact` | List enquiries with pagination/search/status filter |
| GET | `/api/contact/:id` | Get one enquiry |
| PATCH | `/api/contact/:id/status` | Update status |
| DELETE | `/api/contact/:id` | Delete an enquiry |

Create a contact enquiry:

```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"John Smith","email":"john@example.com","phone":"+1 555 123 4567","subject":"Product enquiry","message":"I would like to know more about your services."}'
```

List enquiries:

```bash
curl "http://localhost:3000/api/contact?page=1&limit=10&status=new&search=john"
```

Update status:

```bash
curl -X PATCH http://localhost:3000/api/contact/1/status \
  -H "Content-Type: application/json" \
  -d '{"status":"read"}'
```

**Production security:** Only `POST /api/contact` is intended to be public. Add your admin authentication/authorization middleware to the GET, PATCH, and DELETE routes before exposing them. This project archive does not currently contain an authentication middleware. Consider rate limiting and CAPTCHA/spam protection on the public submission endpoint.


# Employee Management REST API

REST API built with Node.js, Express and PostgreSQL. Includes employee CRUD, Contact Us enquiries, and JWT-based authentication.

## Requirements
- Node.js 18+
- PostgreSQL 13+

## Setup

1. Configure PostgreSQL and apply the existing schema:

   ```bash
   psql -U YOUR_DB_USER -d YOUR_DB_NAME -f db/schema.sql
   psql -U YOUR_DB_USER -d YOUR_DB_NAME -f db/auth_schema.sql
   ```

   `auth_schema.sql` is additive. It creates only `users` and `refresh_tokens`; it does not alter or delete employee or contact records.

2. Install dependencies and configure environment:

   ```bash
   npm install
   cp .env.example .env
   ```

   Set the database values and generate a strong random `JWT_ACCESS_SECRET` of at least 32 characters. Never commit `.env`.

3. Grant the application database role access to the new tables. Run as the database owner/admin (change the role name if yours differs):

   ```sql
   GRANT SELECT, INSERT, UPDATE, DELETE ON public.users, public.refresh_tokens TO employee_management_user;
   GRANT USAGE, SELECT ON SEQUENCE public.users_id_seq, public.refresh_tokens_id_seq TO employee_management_user;
   ```

4. Create the first administrator from the project directory:

   ```bash
   npm run create-admin
   ```

   The script prompts for the admin name, email and a hidden password. Run it once per administrator account. Do not use public signup to create administrators.

5. Start the API:

   ```bash
   npm run dev
   ```

   Production: `npm start`.

The API defaults to `http://localhost:3000`.

## Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register an employee account (role is always `employee`) |
| POST | `/api/auth/login` | Public | Verify credentials; returns short-lived access JWT and sets refresh cookie |
| POST | `/api/auth/refresh` | Refresh cookie | Rotate refresh token and issue a new access JWT |
| GET | `/api/auth/me` | Bearer token | Return the current user's profile |
| POST | `/api/auth/logout` | Refresh cookie | Revoke the refresh token and clear cookie |
| PATCH | `/api/auth/change-password` | Bearer token | Change password and revoke all refresh sessions |

Signup request:

```json
{"full_name":"Asha Sharma","email":"asha@example.com","password":"StrongPassword@123"}
```

Login request:

```json
{"email":"asha@example.com","password":"StrongPassword@123"}
```

Use the `data.accessToken` from login in subsequent protected requests:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The refresh token is an opaque random value stored only as a SHA-256 hash in PostgreSQL and sent to the browser as an HttpOnly cookie. It is rotated when refreshed. For browser clients, send credentials with requests to the API. Set `FRONTEND_ORIGINS` to a comma-separated list of exact trusted frontend origins; CORS is configured with credentials enabled. In production serve the API over HTTPS; the refresh cookie is marked Secure when `NODE_ENV=production`.

Password policy: at least 12 characters with uppercase, lowercase, number and special character. Login attempts are rate-limited.

## Authorization rules

- Employee list and detail endpoints require a valid login; both `admin` and `employee` can read.
- Employee create/update/delete endpoints require the `admin` role.
- `POST /api/contact` remains public for website enquiries.
- Contact listing/detail/status/delete endpoints require an authenticated `admin`.
- Public signup can only create `employee` accounts. The role is never accepted from the request body.

## Employee endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API/database health check |
| POST | `/api/employees` | Create employee (admin) |
| GET | `/api/employees` | List employees (authenticated) |
| GET | `/api/employees/:id` | Get employee (authenticated) |
| PUT/PATCH | `/api/employees/:id` | Update employee (admin) |
| DELETE | `/api/employees/:id` | Delete employee (admin) |

## Contact Us endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contact` | Submit a contact enquiry (public) |
| GET | `/api/contact` | List enquiries (admin) |
| GET | `/api/contact/:id` | Get an enquiry (admin) |
| PATCH | `/api/contact/:id/status` | Update status (admin) |
| DELETE | `/api/contact/:id` | Delete an enquiry (admin) |

## Database objects

`db/schema.sql` contains `employees` and `contact_messages`. `db/auth_schema.sql` adds:
- `users`: account identity, bcrypt password hash, role and account status.
- `refresh_tokens`: hashed refresh tokens, expiry and revocation state.

Existing employee and contact rows are not modified by the authentication schema.

## Important deployment notes

1. Back up the database before applying schema changes.
2. Apply `db/auth_schema.sql` to the same RDS database used by the API, then grant the application DB role the permissions shown above.
3. Add `JWT_ACCESS_SECRET` and the other auth settings to the EC2 `.env`; use a long random secret, not the example value.
4. After deployment, create the admin using `npm run create-admin` on EC2.
5. Restart the API with PM2 after installing dependencies and updating environment variables.
6. The existing frontend must be updated to show signup/login and attach the bearer access token to protected API calls. Browser refresh calls must include credentials so the HttpOnly cookie is sent.
7. Set `FRONTEND_ORIGINS` to the exact production frontend origin(s), separated by commas. Do not use wildcard origins with credentials. If frontend and API are on different sites, configure `REFRESH_COOKIE_SAME_SITE=none` and HTTPS (`Secure` is enabled automatically in production); add CSRF/origin protections appropriate to your deployment.

## Existing database connection configuration

This archive retains the original conditional `DB_SSL` setting in `src/config/db.js`. If your EC2 copy has a production-specific SSL configuration, preserve that file when deploying these changes. Set `DB_SSL=true` for RDS if using the conditional configuration.
