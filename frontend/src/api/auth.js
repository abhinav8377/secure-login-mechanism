import axios from "axios";

// Axios instance: relative base so Vite dev proxy forwards to the backend.
// withCredentials sends the httpOnly session cookie with every request.
const api = axios.create({
  baseURL: "/api",
  withCredentials: true
});

export const authApi = {
  register: (email, password) => api.post("/auth/register", { email, password }),
  login: (email, password) => api.post("/auth/login", { email, password }),
  logout: () => api.post("/auth/logout"),
  dashboard: () => api.get("/protected/dashboard")
};

export default api;
