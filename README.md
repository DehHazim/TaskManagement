# Task Management API

RESTful API designed to simulate a modern enterprise task and user management system.

## Technologies

Node.js, Express.js, SQL, SQLite, JWT, Zod, Git and REST APIs.

## Features

- JWT authentication with login, registration and authenticated profile.
- Role-based authorization for `admin`, `manager` and `member`.
- Complete task CRUD with ownership rules.
- Admin-only user management.
- SQL relational database with users and tasks tables.
- Request validation and centralized error handling.
- Organized routes, controllers, services, repositories and middleware layers.
- Web client for login, task creation, status updates and task deletion.

## Getting Started

```bash
npm install
copy .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

The API runs at `http://localhost:3000` by default.

The task management web app is available at:

```text
http://localhost:3000/
```

Seeded admin account:

```text
email: admin@example.com
password: Admin@123
```

## Environment Variables

```text
PORT=3000
NODE_ENV=development
JWT_SECRET=change-this-secret-before-production
JWT_EXPIRES_IN=1d
DATABASE_FILE=data/database.sqlite
```

## API Documentation

Base URL:

```text
http://localhost:3000/api/v1
```

### Health Check

```http
GET /health
```

### Authentication

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "Deborah Silva",
  "email": "deborah@example.com",
  "password": "Password@123",
  "role": "member"
}
```

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "Admin@123"
}
```

```http
GET /api/v1/auth/me
Authorization: Bearer <token>
```

### Tasks

All task endpoints require:

```http
Authorization: Bearer <token>
```

```http
GET /api/v1/tasks
GET /api/v1/tasks?status=todo&priority=high&ownerId=1
GET /api/v1/tasks/:id
```

```http
POST /api/v1/tasks
Content-Type: application/json

{
  "title": "Prepare sprint planning",
  "description": "Create initial backlog and align priorities.",
  "status": "todo",
  "priority": "high",
  "dueDate": "2026-05-30T18:00:00.000Z",
  "ownerId": 1
}
```

```http
PATCH /api/v1/tasks/:id
Content-Type: application/json

{
  "status": "in_progress",
  "priority": "urgent"
}
```

```http
DELETE /api/v1/tasks/:id
```

### Users

User management endpoints require an `admin` token.

```http
GET /api/v1/users
GET /api/v1/users/:id
```

```http
PATCH /api/v1/users/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "role": "manager"
}
```

```http
DELETE /api/v1/users/:id
```

## Authorization Rules

- `admin`: can manage users and all tasks.
- `manager`: can view and manage all tasks.
- `member`: can view and manage only tasks owned by them or created by them.

## Project Structure

```text
src/
  controllers/
  database/
  middlewares/
  repositories/
  routes/
  services/
  utils/
  validations/
```

## Scripts

```bash
npm run dev
npm start
npm run db:migrate
npm run db:seed
```
