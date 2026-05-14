# Technical API Documentation

## Architecture

The application follows a layered backend structure:

- `routes`: maps HTTP methods and paths.
- `controllers`: handles HTTP input and response formatting.
- `services`: applies business rules and authorization decisions.
- `repositories`: centralizes SQL operations.
- `middlewares`: handles authentication, authorization, validation and errors.
- `database`: initializes relational tables and exposes SQL helpers.

## Data Model

### users

| Column | Type | Rule |
| --- | --- | --- |
| id | INTEGER | Primary key |
| name | TEXT | Required |
| email | TEXT | Required, unique |
| password_hash | TEXT | Required |
| role | TEXT | `admin`, `manager`, `member` |
| created_at | DATETIME | Auto-generated |
| updated_at | DATETIME | Auto-generated |

### tasks

| Column | Type | Rule |
| --- | --- | --- |
| id | INTEGER | Primary key |
| title | TEXT | Required |
| description | TEXT | Optional |
| status | TEXT | `todo`, `in_progress`, `done`, `archived` |
| priority | TEXT | `low`, `medium`, `high`, `urgent` |
| due_date | DATETIME | Optional |
| owner_id | INTEGER | Foreign key to `users.id` |
| created_by | INTEGER | Foreign key to `users.id` |
| created_at | DATETIME | Auto-generated |
| updated_at | DATETIME | Auto-generated |

## Status Codes

| Code | Meaning |
| --- | --- |
| 200 | Successful read or update |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid input or business rule violation |
| 401 | Missing, invalid or expired token |
| 403 | Authenticated user lacks permission |
| 404 | Resource not found |
| 409 | Email already registered |
| 500 | Unexpected server error |

## Error Response

```json
{
  "error": {
    "message": "Invalid or expired token.",
    "statusCode": 401
  }
}
```

## Example Workflow

1. Run migrations and seed the database.
2. Login with `admin@example.com` and `Admin@123`.
3. Use the returned token in `Authorization: Bearer <token>`.
4. Create users through `/api/v1/auth/register` or manage them as admin.
5. Create and manage tasks through `/api/v1/tasks`.
