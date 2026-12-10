import axiosInstance from "../../../api/axiosInstance";

export const employeeApi = {
  list: (params) => axiosInstance.get("/employees", { params }),
  getById: (id) => axiosInstance.get(`/employees/${id}`),
  create: (payload) => axiosInstance.post("/employees", payload),
  update: (id, payload) => axiosInstance.put(`/employees/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/employees/${id}`),
  getMyProfile: () => axiosInstance.get("/employees/profile"),
};
