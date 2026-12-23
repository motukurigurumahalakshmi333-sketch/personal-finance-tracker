import { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fintrack_user") || "null"); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("fintrack_token")));

  useEffect(() => {
    const token = localStorage.getItem("fintrack_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me")
      .then(({ data }) => { setUser(data.user); localStorage.setItem("fintrack_user", JSON.stringify(data.user)); })
      .catch(() => { setUser(null); localStorage.removeItem("fintrack_user"); localStorage.removeItem("fintrack_token"); })
      .finally(() => setLoading(false));
  }, []);

  const authenticate = (data) => {
    localStorage.setItem("fintrack_token", data.token);
    localStorage.setItem("fintrack_user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem("fintrack_token");
    localStorage.removeItem("fintrack_user");
    setUser(null);
  };
  return <AuthContext.Provider value={{ user, loading, authenticate, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
