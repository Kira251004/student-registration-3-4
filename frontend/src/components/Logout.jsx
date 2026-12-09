import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Logout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // remove the token and user from this browser
    navigate("/signin", { state: { message: "You have been logged out." } });
  };

  return (
    <button type="button" className="btn btn-outline" onClick={handleLogout}>
      Logout
    </button>
  );
}