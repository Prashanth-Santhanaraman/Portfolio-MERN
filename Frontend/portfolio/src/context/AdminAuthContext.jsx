import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { setAdminLogoutHandler } from "../utils/adminAxios";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [isValidating, setIsValidating] = useState(true);

  const clearLocalAuth = () => {
    setAdminUser(null);
    localStorage.removeItem("admin_v2_user");
    localStorage.removeItem("admin_v2_token");
  };

  // Remove legacy localStorage credentials and validate the HttpOnly session cookie.
  useEffect(() => {
    clearLocalAuth();
    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/api/admin/verify`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.data.success) {
          setAdminUser(res.data.user);
        } else {
          clearLocalAuth();
        }
      })
      .catch(() => {
        clearLocalAuth();
      })
      .finally(() => {
        setIsValidating(false);
      });
  }, []);

  const login = async (username, password) => {
    const res = await axios.post(
      `${import.meta.env.VITE_BACKENDLINK}/api/admin/login`,
      { username, password },
      { withCredentials: true }
    );

    if (res.data.success) {
      const user = { username: res.data.username };
      setAdminUser(user);
      return res.data;
    }
    throw new Error(res.data.message || "Login failed");
  };

  const logout = () => {
    clearLocalAuth();
    axios
      .post(`${import.meta.env.VITE_BACKENDLINK}/api/admin/logout`, {}, { withCredentials: true })
      .catch(() => {});
  };

  useEffect(() => {
    setAdminLogoutHandler(logout);
    return () => setAdminLogoutHandler(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAuthenticated: !!adminUser,
        isValidating,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}

