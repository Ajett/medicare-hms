import axios from "axios";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("accessToken");
    const isAuthEndpoint = config.url?.startsWith("/api/auth/") && !config.url?.includes("change-password");

    if (accessToken && !isAuthEndpoint) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.startsWith("/api/auth/") &&
      !originalRequest.url?.startsWith("/api/public/")
    ) {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(`${API_BASE_URL}/api/auth/refresh`, { refreshToken })
              .finally(() => {
                refreshPromise = null;
              });
          }

          const res = await refreshPromise;
          const { accessToken, refreshToken: nextRefresh } = res.data || {};
          if (accessToken) {
            localStorage.setItem("accessToken", accessToken);
            if (nextRefresh) {
              localStorage.setItem("refreshToken", nextRefresh);
            }
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);
          }
        } catch {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
