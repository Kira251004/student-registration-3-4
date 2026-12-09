CREATE DATABASE IF NOT EXISTS student_registration;
USE student_registration;

-- Accounts used for signup and signin
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
  student_id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20),
  address VARCHAR(255)
);

CREATE TABLE courses (
  course_id INT AUTO_INCREMENT PRIMARY KEY,
  course_code VARCHAR(20) NOT NULL UNIQUE,
  course_name VARCHAR(100) NOT NULL,
  credits INT NOT NULL DEFAULT 3
);

CREATE TABLE enrollments (
  enrollment_id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  course_id INT NOT NULL,
  enrollment_date DATE NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
  UNIQUE (student_id, course_id)
);

-- Sample data
INSERT INTO students (first_name, last_name, email, phone, address) VALUES
  ('Liam', 'Carter', 'liam.carter@example.com', '403-555-0101', '12 Maple St, Calgary, AB'),
  ('Sofia', 'Martinez', 'sofia.martinez@example.com', '403-555-0102', '88 River Rd, Calgary, AB'),
  ('Ethan', 'Wong', 'ethan.wong@example.com', '403-555-0103', '5 Pine Ave, Airdrie, AB'),
  ('Ava', 'Singh', 'ava.singh@example.com', '403-555-0104', '230 Oak Blvd, Calgary, AB'),
  ('Noah', 'Kim', 'noah.kim@example.com', '403-555-0105', '17 Birch Ln, Cochrane, AB');

INSERT INTO courses (course_code, course_name, credits) VALUES
  ('WEB201', 'Web Programming with React', 3),
  ('DBS110', 'Introduction to Databases', 3),
  ('OOP150', 'Object-Oriented Programming', 4),
  ('PMG120', 'Project Management Basics', 2);

INSERT INTO enrollments (student_id, course_id, enrollment_date) VALUES
  (1, 1, '2026-09-08'),
  (1, 2, '2026-09-08'),
  (2, 1, '2026-09-09'),
  (3, 3, '2026-09-10'),
  (4, 2, '2026-09-10'),
  (5, 4, '2026-09-11');