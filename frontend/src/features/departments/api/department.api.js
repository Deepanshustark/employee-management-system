import axiosInstance from "../../../api/axiosInstance";

export const departmentApi = {
  list: () => axiosInstance.get("/departments"),
  create: (payload) => axiosInstance.post("/departments", payload),
  update: (id, payload) => axiosInstance.put(`/departments/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/departments/${id}`),
};
