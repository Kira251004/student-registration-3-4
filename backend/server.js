import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "./config/db.js";
import verifyToken from "./middleware/verifyToken.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Stop right away if the secret is missing (a common deployment mistake)
if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to backend/.env or to Render's Environment settings.");
  process.exit(1);
}

// ---------- CORS (3.5, Part 2.3) ----------
// Allow the local Vite app and the deployed frontend (set CLIENT_URL on Render).
// No credentials: true needed, because JWTs travel in a header, not a cookie.
const allowedOrigins = ["http://localhost:5173", process.env.CLIENT_URL].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// ---------- Health checks ----------
app.get("/", (req, res) => {
  res.json({ message: "Student Registration API is running" });
});

app.get("/api", (req, res) => {
  res.json({ message: "Student Registration API is running" });
});

// ---------- Signup (public) ----------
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

// ---------- Signin: returns a JWT (3.5, Part 1.5) ----------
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

    // Payload = claims about the user. Never put a password or hash in here:
    // the payload is only encoded, not encrypted, so anyone can read it.
    const payload = { id: user.user_id, email: user.email, role: user.role };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    res.json({ message: "Signin successful", token, user: payload });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during signin" });
  }
});

// ---------- Profile: who does this token belong to? ----------
app.get("/api/profile", verifyToken, (req, res) => {
  const { id, email, role } = req.user;
  res.json({ user: { id, email, role } });
});

// ---------- Students (protected) ----------
app.get("/api/students", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM students ORDER BY student_id");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load students" });
  }
});

app.get("/api/students/:id", verifyToken, async (req, res) => {
  const studentId = Number(req.params.id);

  if (!Number.isInteger(studentId) || studentId <= 0) {
    return res.status(400).json({ message: "Student ID must be a positive whole number" });
  }

  try {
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

app.post("/api/students", verifyToken, async (req, res) => {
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
app.get("/api/courses", verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM courses ORDER BY course_code");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not load courses" });
  }
});

app.post("/api/courses", verifyToken, async (req, res) => {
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
app.get("/api/enrollments", verifyToken, async (req, res) => {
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

app.post("/api/enrollments", verifyToken, async (req, res) => {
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