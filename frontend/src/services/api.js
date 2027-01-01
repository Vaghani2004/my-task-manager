import axios from "axios";
import { tokenStorage } from "./tokenStorage";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

let onUnauthorizedCallback = null;

export function registerUnauthorizedHandler(callback) {
  onUnauthorizedCallback = callback;
}

api.interceptors.request.use(
  async (config) => {
    const token = await tokenStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await tokenStorage.removeToken();
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }
    return Promise.reject(error);
  },
);

export function getApiErrorMessage(
  error,
  fallback = "Something went wrong. Please try again.",
) {
  if (!error.response) {
    return "Unable to reach the server. Please check your internet connection.";
  }

  const data = error.response.data;
  if (data?.errors) {
    const firstKey = Object.keys(data.errors)[0];
    if (
      firstKey &&
      Array.isArray(data.errors[firstKey]) &&
      data.errors[firstKey][0]
    ) {
      return data.errors[firstKey][0];
    }
  }

  return data?.message || fallback;
}

export default api;
