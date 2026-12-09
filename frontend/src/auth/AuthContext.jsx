import { createContext, useContext, useEffect, useState } from "react";
import API_URL, { TOKEN_KEY, authHeaders } from "../services/api.js";

const USER_KEY = "user";
const AuthContext = createContext(null);

// Read the saved user safely (null if missing or broken)
const loadSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(loadSavedUser);
  const [loading, setLoading] = useState(true);

  // Called by Signin after a successful response
  const login = (newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  // Called by Logout, or when the token turns out to be expired/invalid
  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  // When the app loads: if a token is saved, check it's still valid
  useEffect(() => {
    const checkToken = async () => {
      if (!localStorage.getItem(TOKEN_KEY)) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/profile`, { headers: authHeaders() });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else {
          logout(); // 401: expired or invalid, so clear it
        }
      } catch (error) {
        console.error("Could not check the token:", error);
      } finally {
        setLoading(false);
      }
    };

    checkToken();
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}