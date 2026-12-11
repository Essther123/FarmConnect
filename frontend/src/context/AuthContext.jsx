import React, { createContext, useContext, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (username, password) => {
    const { data } = await api.post("/auth/login/", { username, password });
    localStorage.setItem("access_token", data.access);
    localStorage.setItem("refresh_token", data.refresh);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const signup = async (payload) => {
    await api.post("/auth/signup/", payload);
    const username = payload instanceof FormData ? payload.get("username") : payload.username;
    const password = payload instanceof FormData ? payload.get("password") : payload.password;
    return login(username, password);
  };

  const refreshProfile = async () => {
    const { data } = await api.get("/auth/profile/");
    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const updateProfile = async (formData) => {
    const { data } = await api.patch("/auth/profile/", formData);
    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, refreshProfile, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
