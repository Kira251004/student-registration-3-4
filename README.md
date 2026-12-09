# Student Registration System - Learning Activity 3.4

Session-based authentication, protected routes, and search by student ID.

**Tech:** React (Vite) · React Router · Express · MySQL · express-session · express-mysql-session · bcrypt

## How to run

1. **Database:** run `database/schema.sql` in MySQL Workbench.
2. **Backend:**
   cd backend
   npm install
   (create a .env file, see below)
   npm run dev
3. **Frontend:**
   cd frontend
   npm install
   npm run dev
   Then open http://localhost:5173

## backend/.env (not included in this repository)

PORT=5000
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_registration
SESSION_SECRET=any_long_random_string

## API

| Method | Endpoint | Protected | Purpose |
|---|---|---|---|
| POST | /api/signup | No | Create an account |
| POST | /api/signin | No | Check credentials and create a session |
| GET | /api/profile | Yes | Return the signed-in user |
| POST | /api/logout | No | Destroy the session |
| GET | /api/students | Yes | All students |
| GET | /api/students/:id | Yes | One student by ID (404 if not found) |
| GET | /api/courses | Yes | All courses |
| GET | /api/enrollments | Yes | All enrolments |