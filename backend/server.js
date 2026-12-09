import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";
import db from "./config/db.js";

const app = express();
const PORT = process.env.PORT || 5000;
const SESSION_COOKIE = "srs_session";

// ---------- Session store (3.4, Part 1.5) ----------
// Sessions are saved in the same MySQL database as the rest of the app.
// We reuse the pool from config/db.js, so the connection settings live in one place.
const MySQLStore = MySQLStoreFactory(session);
const sessionStore = new MySQLStore({ createDatabaseTable: true }, db);

// ---------- Middleware (order matters, 3.4 Part 1.6) ----------
// 1. CORS: let the React app (port 5173) send cookies to this server (port 5000)
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN, // the exact frontend URL, never "*"
    credentials: true,
  })
);

// 2. Read JSON request bodies (req.body)
app.use(express.json());

// 3. Sessions: must come before the routes that use req.session
app.use(
  session({
    name: SESSION_COOKIE, // the cookie's name (the lesson calls this option "key")
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // browser JavaScript can't read the cookie
      secure: false, // fine for local http; use true with https in production
      sameSite: "lax",
      maxAge: 1000 * 60 * 60, // 1 hour
    },
  })
);

// ---------- Authentication middleware (3.4, Part 1.8) ----------
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Please sign in to continue" });
  }
  next();
};

// ---------- Health check ----------
app.get("/api", (req, res) => {
  res.json({ message: "Student Registration API is running" });
});

// ---------- Signup ----------
app.post("/api/signup", async (req, res) => {
  const { email, password, role } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const userRole = role === "admin" ? "admin" : "student";

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)",
      [email, passwordHash, userRole]
    );
    res.status(201).json({ message: "Signup successful", userId: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Server error during signup" });
  }
});

// ---------- Signin: now creates a session (3.4, Part 1.7) ----------
app.post("/api/signin", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const [rows] = await db.query(
      "SELECT user_id, email, password_hash, role FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = rows[0];
    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Store only what identifies the user, never the password
    req.session.user = { id: user.user_id, email: user.email, role: user.role };

    res.json({ message: "Signin successful", user: req.session.user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during signin" });
  }
});

// ---------- Profile: who is signed in? (3.4, Part 1.9) ----------
app.get("/api/profile", requireAuth, (req, res) => {
  res.json({ user: req.session.user });
});

// ---------- Logout: destroy the session (3.4, Part 1.10) ----------
app.post("/api/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Could not log out" });
    }
    res.clearCookie(SESSION_COOKIE); // must match the cookie name above
    res.json({ message: "Logout successful" });
  });
});

// ---------- Students (protected, 3.4 Part 1.11) ----------
app.get("/api/students", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM students ORDER BY student_id");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load students" });
  }
});

// ---------- Search a student by ID (3.4, Part 3.2) ----------
app.get("/api/students/:id", requireAuth, async (req, res) => {
  const studentId = Number(req.params.id);

  if (!Number.isInteger(studentId) || studentId <= 0) {
    return res.status(400).json({ message: "Student ID must be a positive whole number" });
  }

  try {
    // The ? is a placeholder, so user input is never pasted into the SQL itself
    const [rows] = await db.query("SELECT * FROM students WHERE student_id = ?", [studentId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not search for the student" });
  }
});

app.post("/api/students", requireAuth, async (req, res) => {
  const { first_name, last_name, email, phone, address } = req.body ?? {};

  if (!first_name || !last_name || !email) {
    return res.status(400).json({ message: "First name, last name and email are required" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO students (first_name, last_name, email, phone, address) VALUES (?, ?, ?, ?, ?)",
      [first_name, last_name, email, phone || null, address || null]
    );
    res.status(201).json({ message: "Student added", studentId: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "A student with this email already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Could not add the student" });
  }
});

// ---------- Courses (protected) ----------
app.get("/api/courses", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM courses ORDER BY course_code");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load courses" });
  }
});

app.post("/api/courses", requireAuth, async (req, res) => {
  const { course_code, course_name, credits } = req.body ?? {};

  if (!course_code || !course_name) {
    return res.status(400).json({ message: "Course code and course name are required" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO courses (course_code, course_name, credits) VALUES (?, ?, ?)",
      [course_code, course_name, Number(credits) || 3]
    );
    res.status(201).json({ message: "Course added", courseId: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "A course with this code already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Could not add the course" });
  }
});

// ---------- Enrolments (protected) ----------
app.get("/api/enrollments", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT e.enrollment_id,
             DATE_FORMAT(e.enrollment_date, '%Y-%m-%d') AS enrollment_date,
             s.student_id,
             CONCAT(s.first_name, ' ', s.last_name) AS student_name,
             c.course_id, c.course_code, c.course_name
      FROM enrollments e
      JOIN students s ON e.student_id = s.student_id
      JOIN courses c ON e.course_id = c.course_id
      ORDER BY e.enrollment_id
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load enrolments" });
  }
});

app.post("/api/enrollments", requireAuth, async (req, res) => {
  const { student_id, course_id, enrollment_date } = req.body ?? {};

  if (!student_id || !course_id) {
    return res.status(400).json({ message: "Student ID and course ID are required" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO enrollments (student_id, course_id, enrollment_date) VALUES (?, ?, COALESCE(?, CURDATE()))",
      [student_id, course_id, enrollment_date || null]
    );
    res.status(201).json({ message: "Enrolment added", enrollmentId: result.insertId });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "This student is already enrolled in that course" });
    }
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "That student or course does not exist" });
    }
    console.error(err);
    res.status(500).json({ message: "Could not add the enrolment" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});