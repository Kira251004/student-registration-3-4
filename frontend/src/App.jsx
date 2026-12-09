import { Link, NavLink, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import Logout from "./components/Logout.jsx";
import Home from "./pages/Home.jsx";
import Signup from "./pages/Signup.jsx";
import Signin from "./pages/Signin.jsx";
import Students from "./pages/Students.jsx";
import Courses from "./pages/Courses.jsx";
import Enrolments from "./pages/Enrolments.jsx";
import "./App.css";

export default function App() {
  const { user } = useAuth();

  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="brand">
          Student Registration
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>
            Home
          </NavLink>

          {user ? (
            <>
              <NavLink to="/students">Students</NavLink>
              <NavLink to="/courses">Courses</NavLink>
              <NavLink to="/enrollments">Enrolments</NavLink>
              <span className="user-email">{user.email}</span>
              <Logout />
            </>
          ) : (
            <>
              <NavLink to="/signin">Sign In</NavLink>
              <NavLink to="/signup">Sign Up</NavLink>
            </>
          )}
        </nav>
      </header>

      <main className="page">
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/signin" element={<Signin />} />

          {/* Protected pages: only for signed-in users */}
          <Route
            path="/students"
            element={
              <ProtectedRoute>
                <Students />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses"
            element={
              <ProtectedRoute>
                <Courses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/enrollments"
            element={
              <ProtectedRoute>
                <Enrolments />
              </ProtectedRoute>
            }
          />

          {/* Any other address */}
          <Route path="*" element={<p className="status">Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}