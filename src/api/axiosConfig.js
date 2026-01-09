// frontend/src/api/axiosConfig.js
import axios from "axios";

/**
 * API base URL - points to Render backend
 */
const baseURL = "https://repository-9v5a.onrender.com";

const instance = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  }
});

// Interceptor to attach JWT token to every request
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Better handling for common API errors
    if (error.message === "Network Error" && !error.response) {
      console.error(
        "Network Error: Backend server is likely not running or the proxy is misconfigured."
      );
    }
    
    // Log unauthorized errors (401) for easier debugging
    if (error.response?.status === 401) {
      console.warn("Unauthorized request - token may be expired or missing.");
      // Optional: localStorage.removeItem("token");
    }

    return Promise.reject(error);
  }
);

export default instance;