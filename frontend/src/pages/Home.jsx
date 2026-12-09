import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();

  return (
    <section className="card">
      <h1>Student Registration System</h1>
      <p>Keep track of students, courses and enrolments in one place.</p>

      {user ? (
        <p>
          You are signed in as <strong>{user.email}</strong>.{" "}
          <Link to="/students">Go to Students →</Link>
        </p>
      ) : (
        <p>
          <Link to="/signin">Sign in</Link> to view student records, or{" "}
          <Link to="/signup">create an account</Link> first.
        </p>
      )}
    </section>
  );
}