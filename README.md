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
