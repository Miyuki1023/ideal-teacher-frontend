import axios from "@/config/axios";
import type { DocentesStats, ReviewItem, UserProfile } from "@/types/api";

export interface AdminUser extends UserProfile {
  carrera: string;
  universidad: string;
  stats: {
    reviewsCount: number;
    favoritesCount: number;
  };
}

export interface AdminDashboardData {
  stats: DocentesStats;
  users: AdminUser[];
  recentReviews: ReviewItem[];
}

export const getAdminDashboard = () =>
  axios.get<AdminDashboardData>("/admin/dashboard");

export const updateUserRole = (id: string, role: "student" | "admin") =>
  axios.patch<{ id: string; role: "student" | "admin" }>(
    `/admin/users/${id}/role`,
    { role },
  );
