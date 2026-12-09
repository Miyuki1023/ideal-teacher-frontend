import axios from "@/config/axios";
import type {
  Docente,
  DocentesStats,
  PaginatedDocentes,
} from "@/types/api";

export interface TeacherQueryParams {
  q?: string;
  carrera?: string;
  nivel?: string;
  universidad?: string;
  curso?: string;
  sort?: "rating" | "reviews" | "recent" | "nombre";
  page?: number;
  limit?: number;
}

export interface UpsertTeacherPayload {
  nombre: string;
  carrera: string;
  nivel: string;
  foto?: string;
  universidades?: string[];
  cursos?: string[];
  biografia?: string;
}

export const getFeaturedTeachers = (limit = 6) =>
  axios.get<Docente[]>("/docentes/featured", { params: { limit } });

export const getTeacherStats = () =>
  axios.get<DocentesStats>("/docentes/stats");

export const searchTeachers = (params?: TeacherQueryParams) =>
  axios.get<PaginatedDocentes>("/docentes", { params });

export const getTeacherById = (id: string) =>
  axios.get<Docente>(`/docentes/${id}`);

export const createTeacher = (payload: UpsertTeacherPayload) =>
  axios.post<Docente>("/docentes", payload);

export const updateTeacher = (
  id: string,
  payload: Partial<UpsertTeacherPayload>,
) => axios.patch<Docente>(`/docentes/${id}`, payload);

export const deleteTeacher = (id: string) =>
  axios.delete<{ deleted: boolean; id: string }>(`/docentes/${id}`);
