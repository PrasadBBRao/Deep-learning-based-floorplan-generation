import axios from "axios";

const API = "http://localhost:8000"; // backend URL

const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const register = (data) => api.post(`/register/`, data);
export const getToken = (username, password) => {
  const form = new URLSearchParams();
  form.append("username", username);
  form.append("password", password);
  return api.post(`/token`, form, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
};
export const previewFloorplan = (data) => api.post(`/floorplan/preview`, data);
export const confirmFloorplan = (data) => api.post(`/floorplan/confirm`, data);
export const regenerateFloorplan = (data) => api.post(`/floorplan/regenerate`, data);
export const fetchChats = () => api.get(`/admin/chats/`);
export const fetchUsers = () => api.get(`/admin/users/`);
export const fetchUserChats = (userId) => api.get(`/admin/users/${userId}/chats`);
