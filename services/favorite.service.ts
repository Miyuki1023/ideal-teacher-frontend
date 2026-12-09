import axios from "@/config/axios";
import type { FavoriteItem } from "@/types/api";

export const getMyFavorites = () => axios.get<FavoriteItem[]>("/favorites");

export const toggleFavorite = (docenteId: string) =>
  axios.post<{ isFavorite: boolean; docenteId: string }>("/favorites/toggle", {
    docenteId,
  });

export const removeFavorite = (docenteId: string) =>
  axios.delete<{ removed: boolean; docenteId: string }>(
    `/favorites/${docenteId}`,
  );
