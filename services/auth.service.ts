import axios from "@/config/axios";
import type {
  AuthResponse,
  RegisterResponse,
  UserProfile,
} from "@/types/api";

export const loginRequest = (data: { email: string; password: string }) =>
  axios.post<AuthResponse>("/auth/login", data);

export const registerRequest = (data: {
  nombre: string;
  email: string;
  password: string;
  carrera?: string;
  universidad?: string;
}) => axios.post<RegisterResponse>("/auth/register", data);

export const getMeRequest = () => axios.get<UserProfile>("/auth/me");

export const forgotPasswordRequest = (email: string) =>
  axios.post<{ message: string }>("/auth/forgot-password", { email });

export const verifyCodeRequest = (data: { email: string; code: string }) =>
  axios.post<{ verified: boolean; message: string }>("/auth/verify-code", data);

export const resetPasswordRequest = (data: {
  email: string;
  code: string;
  newPassword: string;
}) => axios.post<{ message: string }>("/auth/reset-password", data);
