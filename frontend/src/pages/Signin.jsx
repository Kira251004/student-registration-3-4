import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import API_URL from "../services/api.js";

export default function Signin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const { setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.message; // e.g. "You have been logged out."

  const handleSubmit = async (event) => {
    event.preventDefault(); // stop the page from reloading
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // lets the browser store the session cookie
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Signin failed");
        return;
      }

      setUser(data.user); // share the signed-in user with the whole app
      navigate("/students"); // go to a protected page
    } catch (error) {
      setMessage("Could not reach the server. Is the backend running?");
    }
  };

  return (
    <section className="card form-card">
      <h1>Sign In</h1>

      {notice && <p className="alert alert-success">{notice}</p>}

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <button type="submit" className="btn">
          Sign In
        </button>
      </form>

      {message && <p className="alert alert-error">{message}</p>}

      <p className="muted">
        No account yet? <Link to="/signup">Sign up</Link>
      </p>
    </section>
  );
}