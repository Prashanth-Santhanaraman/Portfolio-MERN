import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { setAdminLogoutHandler } from "../utils/adminAxios";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem("admin_v2_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem("admin_v2_user");
      return null;
    }
  });
  const [isValidating, setIsValidating] = useState(true);

  const clearLocalAuth = () => {
    setAdminUser(null);
    localStorage.removeItem("admin_v2_user");
    localStorage.removeItem("admin_v2_token");
  };

  // Remove tokens persisted by older versions; authentication now uses the HttpOnly cookie.
  useEffect(() => {
    localStorage.removeItem("admin_v2_token");
    axios
      .get(`${import.meta.env.VITE_BACKENDLINK}/api/admin/verify`, {
        withCredentials: true,
      })
      .then((res) => {
        if (res.data.success) {
          setAdminUser(res.data.user);
          localStorage.setItem("admin_v2_user", JSON.stringify(res.data.user));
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
      let session;
      try {
        session = await axios.get(
          `${import.meta.env.VITE_BACKENDLINK}/api/admin/verify`,
          { withCredentials: true }
        );
      } catch (error) {
        if (error.response?.status === 401) {
          throw new Error(
            "Login succeeded, but the browser did not send the admin session cookie. Check the backend cookie settings and browser cookie storage."
          );
        }
        throw error;
      }

      if (!session.data.success || !session.data.user) {
        throw new Error("Login succeeded, but the admin session could not be verified.");
      }

      const user = { username: session.data.user.username || res.data.username };
      setAdminUser(user);
      localStorage.setItem("admin_v2_user", JSON.stringify(user));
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

