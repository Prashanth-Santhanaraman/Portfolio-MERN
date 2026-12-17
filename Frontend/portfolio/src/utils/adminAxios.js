import axios from "axios";

const adminAxios = axios.create();

let logoutHandler = null;

/**
 * Registers the logout callback from AdminAuthContext so 401 responses
 * automatically clear auth state and redirect via protected routes.
 */
export function setAdminLogoutHandler(fn) {
  logoutHandler = fn;
}

adminAxios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_v2_token");
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

adminAxios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (logoutHandler) {
        logoutHandler();
      } else {
        localStorage.removeItem("admin_v2_token");
        localStorage.removeItem("admin_v2_user");
      }
    }
    return Promise.reject(error);
  }
);

export default adminAxios;
