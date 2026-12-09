import axios from "@/config/axios";
import type { UserProfile } from "@/types/api";

export const getProfile = () => axios.get<UserProfile>("/users/me");

export const updateProfile = (payload: {
  nombre?: string;
  carrera?: string;
  universidad?: string;
  bio?: string;
}) => axios.patch<UserProfile>("/users/me", payload);

export const changePassword = (payload: {
  currentPassword: string;
  newPassword: string;
}) => axios.patch<{ message: string }>("/users/me/password", payload);
