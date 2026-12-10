"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Plus,
  Search,
  Star,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TeacherCard } from "@/components/teachers/TeacherCard";
import { TeacherFormModal } from "@/components/teachers/TeacherFormModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { TeacherAvatar } from "@/components/ui/TeacherAvatar";
import { extractApiError } from "@/config/axios";
import { getMyFavorites, toggleFavorite } from "@/services/favorite.service";
import { searchTeachers } from "@/services/teacher.service";
import { useAuthStore } from "@/store/auth.store";
import { useToastStore } from "@/store/toast.store";
import type { PaginatedDocentes } from "@/types/api";

function TeachersDirectoryContent() {
  const searchParams = useSearchParams();
  const { user, token } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [carrera, setCarrera] = useState("");
  const [nivel, setNivel] = useState("");
  const [universidad, setUniversidad] = useState("");
  const [curso, setCurso] = useState("");
  const [sort, setSort] = useState<"rating" | "reviews" | "recent" | "nombre">(
    "rating",
  );
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const [data, setData] = useState<PaginatedDocentes | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      searchTeachers(
        {
          q: q.trim() || undefined,
          carrera: carrera || undefined,
          nivel: nivel || undefined,
          universidad: universidad || undefined,
          curso: curso || undefined,
          sort,
          page,
          limit: 9,
        },
        controller.signal,
      )
        .then((response) => setData(response.data))
        .catch((requestError) => {
          if (!controller.signal.aborted) {
            setError(
              extractApiError(
                requestError,
                "No se pudo cargar el directorio.",
              ),
            );
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, q.trim() ? 320 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [carrera, curso, nivel, page, q, refreshKey, sort, universidad]);

  useEffect(() => {
    if (!token) {
      setFavoriteIds(new Set());
      return;
    }
    getMyFavorites()
      .then((res) => {
        setFavoriteIds(new Set(res.data.map((fav) => fav.docenteId._id)));
      })
      .catch(() => {
        setFavoriteIds(new Set());
      });
  }, [token]);

  const handleToggleFavorite = async (docenteId: string) => {
    if (!user) {
      pushToast({
        variant: "info",
        title: "Inicia sesión para guardar favoritos",
      });
      return;
    }
    setTogglingId(docenteId);
    try {
      const res = await toggleFavorite(docenteId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (res.data.isFavorite) next.add(docenteId);
        else next.delete(docenteId);
        return next;
      });
      pushToast({
        variant: "success",
        title: res.data.isFavorite
          ? "Agregado a favoritos"
          : "Eliminado de favoritos",
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Error al actualizar favorito",
        description: extractApiError(err),
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreated = () => {
    setPage(1);
    setRefreshKey((current) => current + 1);
  };

  return (
    <AppShell
      title="Directorio de Docentes"
      subtitle="Explora perfiles académicos, filtra por especialidad y consulta las calificaciones registradas."
      headerActions={
        user ? (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Registrar docente
          </button>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            Inicia sesión para evaluar
          </Link>
        )
      }
    >
      {/* Filters Bar */}
      <section
        aria-label="Filtros de búsqueda"
        className="mb-6 rounded-2xl border border-border bg-surface p-4 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-7">
          <div className="relative xl:col-span-2">
            <Search
              className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por nombre, curso o universidad..."
              aria-label="Buscar docentes"
              className="w-full rounded-xl border border-border bg-background pl-10 pr-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filtrar por carrera"
            value={carrera}
            onChange={(e) => {
              setCarrera(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Todas las carreras</option>
            {data?.filters.carreras.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por nivel"
            value={nivel}
            onChange={(e) => {
              setNivel(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Todos los niveles</option>
            {data?.filters.niveles.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por universidad"
            value={universidad}
            onChange={(event) => {
              setUniversidad(event.target.value);
              setPage(1);
            }}
            className="min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Todas las universidades</option>
            {data?.filters.universidades.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por curso"
            value={curso}
            onChange={(event) => {
              setCurso(event.target.value);
              setPage(1);
            }}
            className="min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Todos los cursos</option>
            {data?.filters.cursos?.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <select
              aria-label="Ordenar docentes"
              value={sort}
              onChange={(e) =>
                setSort(
                  e.target.value as "rating" | "reviews" | "recent" | "nombre",
                )
              }
              className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="rating">Mejor calificados</option>
              <option value="reviews">Más reseñados</option>
              <option value="recent">Más recientes</option>
              <option value="nombre">Orden alfabético</option>
            </select>

            <div
              className="hidden sm:inline-flex rounded-xl border border-border bg-background p-0.5"
              role="group"
              aria-label="Cambiar vista"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Vista en tarjetas"
                aria-pressed={viewMode === "grid"}
                className={`rounded-lg p-1.5 ${
                  viewMode === "grid"
                    ? "bg-indigo-600 text-white"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Vista en tabla"
                aria-pressed={viewMode === "table"}
                className={`rounded-lg p-1.5 ${
                  viewMode === "table"
                    ? "bg-indigo-600 text-white"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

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
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 w-full" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No se encontraron docentes"
          description="Prueba ajustando los filtros de búsqueda o registra un nuevo docente."
          action={
            user && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Registrar docente
              </button>
            )
          }
        />
      ) : (
        <>
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.items.map((teacher) => (
                <TeacherCard
                  key={teacher._id}
                  teacher={teacher}
                  isFavorite={favoriteIds.has(teacher._id)}
                  onToggleFavorite={handleToggleFavorite}
                  togglingFavorite={togglingId === teacher._id}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-surface overflow-x-auto shadow-xs">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted bg-surface-muted/40">
                    <th className="py-3 px-4 font-medium">Docente</th>
                    <th className="py-3 px-4 font-medium">Carrera</th>
                    <th className="py-3 px-4 font-medium">Nivel</th>
                    <th className="py-3 px-4 font-medium">Cursos</th>
                    <th className="py-3 px-4 font-medium text-right">Reseñas</th>
                    <th className="py-3 px-4 font-medium text-right">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((teacher) => (
                    <tr
                      key={teacher._id}
                      className="hover:bg-surface-muted/40 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <Link
                          href={`/teachers/${teacher._id}`}
                          className="flex items-center gap-3 font-semibold hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          <TeacherAvatar
                            name={teacher.nombre}
                            src={teacher.foto}
                            size="sm"
                          />
                          <span>{teacher.nombre}</span>
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-muted">{teacher.carrera}</td>
                      <td className="py-3 px-4">
                        <span className="rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-medium">
                          {teacher.nivel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-muted max-w-xs truncate">
                        {teacher.cursos.join(", ") || "—"}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums">
                        {teacher.totalReviews}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Star
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                          {teacher.totalReviews > 0
                            ? teacher.ratingPromedio.toFixed(1)
                            : "Nuevo"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {data.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between border-t border-border pt-4 text-sm">
              <p className="text-xs text-muted">
                Página {data.page} de {data.totalPages} ({data.total} docentes)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-muted disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={page >= data.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(data.totalPages, p + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-muted disabled:opacity-40"
                >
                  Siguiente
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <TeacherFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={handleCreated}
      />
    </AppShell>
  );
}

export default function TeachersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen p-8 bg-background">
          <Skeleton className="h-64 w-full max-w-6xl mx-auto" />
        </div>
      }
    >
      <TeachersDirectoryContent />
    </Suspense>
  );
}
