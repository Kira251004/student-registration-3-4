import { useEffect, useState } from "react";
import API_URL, { authHeaders } from "../services/api.js";

const emptyCourse = { course_code: "", course_name: "", credits: 3 };

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [newCourse, setNewCourse] = useState(emptyCourse);
  const [message, setMessage] = useState("");

  const loadCourses = async () => {
    try {
      const response = await fetch(`${API_URL}/courses`, {
        headers: authHeaders(), // Authorization: Bearer <token>
      });
      const data = await response.json();

      if (response.ok) setCourses(data);
      else setMessage(data.message || "Could not load courses");
    } catch (error) {
      setMessage("Could not reach the server.");
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setNewCourse((prev) => ({ ...prev, [name]: value }));
  };

  const handleAdd = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/courses`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }), // JSON + token
        body: JSON.stringify(newCourse),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not add the course");
        return;
      }

      setMessage("Course added");
      setNewCourse(emptyCourse);
      loadCourses();
    } catch (error) {
      setMessage("Could not reach the server.");
    }
  };

  return (
    <>
      <section className="card">
        <h1>Courses</h1>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Course name</th>
                <th>Credits</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.course_id}>
                  <td>{c.course_code}</td>
                  <td>{c.course_name}</td>
                  <td>{c.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Add a Course</h2>
        <form className="form-grid" onSubmit={handleAdd}>
          <label>
            Course code
            <input name="course_code" value={newCourse.course_code} onChange={handleChange} required />
          </label>
          <label>
            Course name
            <input name="course_name" value={newCourse.course_name} onChange={handleChange} required />
          </label>
          <label>
            Credits
            <input
              type="number"
              min="1"
              max="6"
              name="credits"
              value={newCourse.credits}
              onChange={handleChange}
            />
          </label>
          <button type="submit" className="btn">
            Add Course
          </button>
        </form>
        {message && <p className="alert alert-success">{message}</p>}
      </section>
    </>
  );
}