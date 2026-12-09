import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import API_URL from "../services/api.js";

export default function Logout() {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Backend destroys the session and clears the cookie
      await fetch(`${API_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout request failed:", error);
    }

    setUser(null); // React forgets the user
    navigate("/signin", { state: { message: "You have been logged out." } });
  };

  return (
    <button type="button" className="btn btn-outline" onClick={handleLogout}>
      Logout
    </button>
  );
}