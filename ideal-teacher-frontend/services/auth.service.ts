import axios from "@/config/axios";

export const loginRequest = (data: {
  email: string;
  password: string;
}) => axios.post("/auth/login", data);

export const registerRequest = (data: {
  full_name: string;
  email: string;
  password: string;
}) => axios.post("/auth/register", data);

export const forgotPasswordRequest = (email: string) =>
  axios.post("/auth/forgot-password", { email });

export const verifyCodeRequest = (data: {
  email: string;
  code: string;
}) => axios.post("/auth/verify-code", data);

export const resetPasswordRequest = (data: {
  email: string;
  newPassword: string;
}) => axios.post("/auth/reset-password", data);