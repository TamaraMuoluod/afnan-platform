import { createContext, useContext, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext();
const KEY = "afnan_auth";

function readStored() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStored);

  const login = async (email, password) => {
    const data = await api("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    const next = { token: data.token, user: data.user };
    localStorage.setItem(KEY, JSON.stringify(next));
    setAuth(next);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem(KEY);
    setAuth(null);
  };

  return (
    <AuthContext.Provider
      value={{ user: auth?.user ?? null, token: auth?.token ?? null, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}