import axios from "../config/axios";

export const getFeaturedTeachers = async () => {
  return axios.get("/teachers/featured");
};

export const searchTeachers = async (params: any) => {
  return axios.get("/teachers", { params });
};