import { useEffect, useState } from "react";
import API_URL, { authHeaders } from "../services/api.js";

const emptyStudent = { first_name: "", last_name: "", email: "", phone: "", address: "" };

export default function Students() {
  // All students
  const [students, setStudents] = useState([]);
  const [listMessage, setListMessage] = useState("");

  // Search by ID
  const [studentId, setStudentId] = useState("");
  const [student, setStudent] = useState(null);
  const [message, setMessage] = useState("");

  // Add a student
  const [newStudent, setNewStudent] = useState(emptyStudent);
  const [addMessage, setAddMessage] = useState("");

  const loadStudents = async () => {
    try {
      const response = await fetch(`${API_URL}/students`, {
        headers: authHeaders(), // Authorization: Bearer <token>
      });
      const data = await response.json();

      if (!response.ok) {
        setListMessage(data.message || "Could not load students");
        return;
      }
      setStudents(data);
    } catch (error) {
      setListMessage("Could not reach the server.");
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();
    setStudent(null);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/students/${encodeURIComponent(studentId.trim())}`, {
        headers: authHeaders(), // the backend's verifyToken checks this
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Search failed"); // e.g. "Student not found"
        return;
      }
      setStudent(data);
    } catch (error) {
      setMessage("Could not reach the server.");
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setNewStudent((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdd = async (event) => {
    event.preventDefault();
    setAddMessage("");

    try {
      const response = await fetch(`${API_URL}/students`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }), // JSON + token
        body: JSON.stringify(newStudent),
      });
      const data = await response.json();

      if (!response.ok) {
        setAddMessage(data.message || "Could not add the student");
        return;
      }

      setAddMessage(`Student added with ID ${data.studentId}`);
      setNewStudent(emptyStudent);
      loadStudents();
    } catch (error) {
      setAddMessage("Could not reach the server.");
    }
  };

  return (
    <>
      <section className="card">
        <h1>Students</h1>
        <h2>Search by Student ID</h2>

        <form className="form-row" onSubmit={handleSearch}>
          <label>
            Student ID
            <input
              type="number"
              min="1"
              placeholder="e.g. 3"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="btn">
            Search
          </button>
        </form>

        {message && <p className="alert alert-error">{message}</p>}

        {student && (
          <dl className="result">
            <dt>Student ID</dt>
            <dd>{student.student_id}</dd>
            <dt>Name</dt>
            <dd>
              {student.first_name} {student.last_name}
            </dd>
            <dt>Email</dt>
            <dd>{student.email}</dd>