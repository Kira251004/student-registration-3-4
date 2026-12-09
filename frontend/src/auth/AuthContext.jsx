import { createContext, useContext, useEffect, useState } from "react";
import API_URL from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = nobody signed in (yet)
  const [loading, setLoading] = useState(true); // true while we check the session

  // Runs once when the app loads: ask the backend if a session already exists
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`${API_URL}/profile`, {
          credentials: "include", // send the session cookie
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        }
      } catch (error) {
        console.error("Could not check the session:", error);
      } finally {
        setLoading(false); // done checking, whether it worked or not
      }
    };

    checkSession();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Shortcut so components can write useAuth() instead of useContext(AuthContext)
export function useAuth() {
  return useContext(AuthContext);
}