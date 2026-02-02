// api/axios.js
import axios from "axios";
import API_CONFIG from "../config/api.config";

// Create axios instance without token interceptor for auth endpoints
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;