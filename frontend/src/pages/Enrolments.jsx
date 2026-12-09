import { useEffect, useState } from "react";
import API_URL, { authHeaders } from "../services/api.js";

export default function Enrolments() {
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ student_id: "", course_id: "" });
  const [message, setMessage] = useState("");

  const loadAll = async () => {
    const options = { headers: authHeaders() }; // Authorization: Bearer <token>

    try {
      // Three requests at the same time
      const [enrRes, stuRes, couRes] = await Promise.all([
        fetch(`${API_URL}/enrollments`, options),
        fetch(`${API_URL}/students`, options),
        fetch(`${API_URL}/courses`, options),
      ]);

      if (enrRes.ok) setEnrollments(await enrRes.json());
      if (stuRes.ok) setStudents(await stuRes.json());
      if (couRes.ok) setCourses(await couRes.json());
    } catch (error) {
      setMessage("Could not reach the server.");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdd = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/enrollments`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }), // JSON + token
        body: JSON.stringify({
          student_id: Number(form.student_id),
          course_id: Number(form.course_id),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not add the enrolment");
        return;
      }

      setMessage("Enrolment added");
      setForm({ student_id: "", course_id: "" });
      loadAll();
    } catch (error) {
      setMessage("Could not reach the server.");
    }
  };

  return (
    <>
      <section className="card">
        <h1>Enrolments</h1>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Course</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((e) => (
                <tr key={e.enrollment_id}>
                  <td>{e.enrollment_id}</td>
                  <td>{e.student_name}</td>
                  <td>
                    {e.course_code} – {e.course_name}
                  </td>
                  <td>{e.enrollment_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Enrol a Student</h2>
        <form className="form-grid" onSubmit={handleAdd}>
          <label>
            Student
            <select name="student_id" value={form.student_id} onChange={handleChange} required>
              <option value="">Choose a student</option>
              {students.map((s) => (
                <option key={s.student_id} value={s.student_id}>
                  {s.student_id} – {s.first_name} {s.last_name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Course
            <select name="course_id" value={form.course_id} onChange={handleChange} required>
              <option value="">Choose a course</option>
              {courses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.course_code} – {c.course_name}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn">
            Enrol
          </button>
        </form>
        {message && <p className="alert alert-success">{message}</p>}
      </section>
    </>
  );
}