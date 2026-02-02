import axios from "axios";
import API_CONFIG from "../config/api.config";

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// 🔐 Authentication APIs (NO AUTH REQUIRED)
export const registerApi = (data) => {
  return api.post("/auth/register", data);
};

export const loginApi = (data) => {
  return api.post("/auth/login", data);
};

// 🔑 Password APIs (NO AUTH REQUIRED)
export const forgotPasswordApi = (data) => {
  return api.post("/auth/forgot-password", data);
};

export const resetPasswordApi = (data) => {
  return api.post("/auth/reset-password", data);
};


