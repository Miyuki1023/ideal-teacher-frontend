import axios from "@/config/axios";
import type { ReviewItem } from "@/types/api";

export interface CreateReviewPayload {
  docenteId: string;
  comentario: string;
  rating: number;
  curso?: string;
  recomendado?: boolean;
  etiquetas?: {
    puntual?: boolean;
    estricto?: boolean;
    motivador?: boolean;
  };
}

export interface UpdateReviewPayload {
  comentario?: string;
  rating?: number;
  curso?: string;
  recomendado?: boolean;
  etiquetas?: {
    puntual?: boolean;
    estricto?: boolean;
    motivador?: boolean;
  };
}

export const getReviewsByTeacher = (docenteId: string) =>
  axios.get<ReviewItem[]>(`/reviews/docente/${docenteId}`);

export const getMyReviews = () => axios.get<ReviewItem[]>("/reviews/me");

export const getRecentReviews = (limit = 6, signal?: AbortSignal) =>
  axios.get<ReviewItem[]>("/reviews/recent", { params: { limit }, signal });

export const createReview = (payload: CreateReviewPayload) =>
  axios.post<ReviewItem>("/reviews", payload);

export const updateReview = (id: string, payload: UpdateReviewPayload) =>
  axios.patch<ReviewItem>(`/reviews/${id}`, payload);

export const deleteReview = (id: string) =>
  axios.delete<{ deleted: boolean; id: string }>(`/reviews/${id}`);
