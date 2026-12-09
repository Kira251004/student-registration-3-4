import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Still asking the backend: don't redirect yet
  if (loading) {
    return <p className="status">Checking your session...</p>;
  }

  // Not signed in: send them to the signin page
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  // Signed in: show the protected page
  return children;
}