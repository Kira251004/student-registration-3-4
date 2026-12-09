import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_URL from "../services/api.js";

export default function Signup() {
  const [form, setForm] = useState({ email: "", password: "", role: "student" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // One handler for every field: the input's name matches a key in form
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Signup failed");
        return;
      }

      navigate("/signin", { state: { message: "Account created. You can sign in now." } });
    } catch (error) {
      setMessage("Could not reach the server. Is the backend running?");
    }
  };

  return (
    <section className="card form-card">
      <h1>Create an Account</h1>

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>

        <label>
          Password (at least 6 characters)
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            minLength={6}
            required
          />
        </label>

        <label>
          Role
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        <button type="submit" className="btn">
          Sign Up
        </button>
      </form>

      {message && <p className="alert alert-error">{message}</p>}

      <p className="muted">
        Already have an account? <Link to="/signin">Sign in</Link>
      </p>
    </section>
  );
}