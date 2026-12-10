import axiosInstance from "../../../api/axiosInstance";

export const authApi = {
  login: (payload) => axiosInstance.post("/auth/login", payload),
  logout: () => axiosInstance.post("/auth/logout"),
  getMe: () => axiosInstance.get("/auth/getMe"),
};
