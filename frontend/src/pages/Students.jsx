import { useEffect, useState } from "react";
import API_URL from "../services/api.js";

const emptyStudent = { first_name: "", last_name: "", email: "", phone: "", address: "" };

export default function Students() {
  // All students
  const [students, setStudents] = useState([]);
  const [listMessage, setListMessage] = useState("");

  // Search by ID (3.4, Part 3)
  const [studentId, setStudentId] = useState("");
  const [student, setStudent] = useState(null);
  const [message, setMessage] = useState("");

  // Add a student
  const [newStudent, setNewStudent] = useState(emptyStudent);
  const [addMessage, setAddMessage] = useState("");

  const loadStudents = async () => {
    try {
      const response = await fetch(`${API_URL}/students`, { credentials: "include" });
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
    event.preventDefault(); // stop the page from reloading
    setStudent(null);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/students/${encodeURIComponent(studentId.trim())}`, {
        credentials: "include", // send the session cookie so requireAuth lets us in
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
        headers: { "Content-Type": "application/json" },
        credentials: "include", // POST requests to protected routes need the cookie too
        body: JSON.stringify(newStudent),
      });
      const data = await response.json();

      if (!response.ok) {
        setAddMessage(data.message || "Could not add the student");
        return;
      }

      setAddMessage(`Student added with ID ${data.studentId}`);
      setNewStudent(emptyStudent);
      loadStudents(); // refresh the table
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
            <dt>Phone</dt>
            <dd>{student.phone || "—"}</dd>
            <dt>Address</dt>
            <dd>{student.address || "—"}</dd>
          </dl>
        )}
      </section>

      <section className="card">
        <h2>All Students</h2>
        {listMessage && <p className="alert alert-error">{listMessage}</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.student_id}>
                  <td>{s.student_id}</td>
                  <td>
                    {s.first_name} {s.last_name}
                  </td>
                  <td>{s.email}</td>
                  <td>{s.phone}</td>
                  <td>{s.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Add a Student</h2>
        <form className="form-grid" onSubmit={handleAdd}>
          <label>
            First name
            <input name="first_name" value={newStudent.first_name} onChange={handleChange} required />
          </label>
          <label>
            Last name
            <input name="last_name" value={newStudent.last_name} onChange={handleChange} required />
          </label>
          <label>
            Email
            <input type="email" name="email" value={newStudent.email} onChange={handleChange} required />
          </label>
          <label>
            Phone
            <input name="phone" value={newStudent.phone} onChange={handleChange} />
          </label>
          <label>
            Address
            <input name="address" value={newStudent.address} onChange={handleChange} />
          </label>
          <button type="submit" className="btn">
            Add Student
          </button>
        </form>
        {addMessage && <p className="alert alert-success">{addMessage}</p>}
      </section>
    </>
  );
}