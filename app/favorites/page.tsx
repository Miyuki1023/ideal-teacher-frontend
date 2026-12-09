"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TeacherCard } from "@/components/teachers/TeacherCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { extractApiError } from "@/config/axios";
import { getMyFavorites, toggleFavorite } from "@/services/favorite.service";
import { useAuthStore } from "@/store/auth.store";
import { useToastStore } from "@/store/toast.store";
import type { FavoriteItem } from "@/types/api";

export default function FavoritesPage() {
  const router = useRouter();
  const { token, hasHydrated } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyFavorites();
      setFavorites(res.data);
    } catch (err) {
      setError(extractApiError(err, "No se pudieron cargar tus favoritos."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    void loadFavorites();
  }, [hasHydrated, token, router, loadFavorites]);

  const handleRemoveFavorite = async (docenteId: string) => {
    setTogglingId(docenteId);
    try {
      await toggleFavorite(docenteId);
      setFavorites((prev) =>
        prev.filter((item) => item.docenteId._id !== docenteId),
      );
      pushToast({
        variant: "success",
        title: "Eliminado de favoritos",
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Error al quitar favorito",
        description: extractApiError(err),
      });
    } finally {
      setTogglingId(null);
    }
  };

  if (!hasHydrated || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Skeleton className="h-32 w-full max-w-md" />
      </div>
    );
  }

  return (
    <AppShell
      title="Mis Docentes Favoritos"
      subtitle="Acceso rápido a los profesores que guardaste para tus próximos cursos."
      headerActions={
        <Link
          href="/teachers"
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-surface-muted transition-colors"
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          Explorar directorio
        </Link>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-56 w-full" />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Todavía no tienes favoritos"
          description="Explora el directorio de docentes y pulsa el corazón para guardarlos aquí."
          action={
            <Link
              href="/teachers"
              className="inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Descubrir docentes
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((fav) => (
            <TeacherCard
              key={fav._id}
              teacher={fav.docenteId}
              isFavorite
              onToggleFavorite={handleRemoveFavorite}
              togglingFavorite={togglingId === fav.docenteId._id}
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}
