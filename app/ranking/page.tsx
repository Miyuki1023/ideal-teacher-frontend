"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownUp, GitCompareArrows, Trophy } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TeacherCard } from "@/components/teachers/TeacherCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { extractApiError } from "@/config/axios";
import { searchTeachers } from "@/services/teacher.service";
import { useToastStore } from "@/store/toast.store";
import type { Docente, PaginatedDocentes } from "@/types/api";

type RankingSort = "rating" | "reviews";
const MAX_COMPARE = 4;

export default function RankingPage() {
  const router = useRouter();
  const pushToast = useToastStore((state) => state.push);
  const [data, setData] = useState<PaginatedDocentes | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [universidad, setUniversidad] = useState("");
  const [carrera, setCarrera] = useState("");
  const [curso, setCurso] = useState("");
  const [nivel, setNivel] = useState("");
  const [sort, setSort] = useState<RankingSort>("rating");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRanking = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await searchTeachers({
        universidad: universidad || undefined,
        carrera: carrera || undefined,
        curso: curso || undefined,
        nivel: nivel || undefined,
        sort,
        page,
        limit: 12,
      });
      setData(response.data);
    } catch (requestError) {
      setError(extractApiError(requestError, "No se pudo cargar el ranking."));
    } finally {
      setLoading(false);
    }
  }, [carrera, curso, nivel, page, sort, universidad]);

  useEffect(() => {
    void loadRanking();
  }, [loadRanking]);

  const toggleCompare = (teacher: Docente) => {
    setSelectedIds((current) => {
      if (current.includes(teacher._id)) {
        return current.filter((id) => id !== teacher._id);
      }
      if (current.length === MAX_COMPARE) {
        pushToast({
          variant: "info",
          title: `Puedes comparar hasta ${MAX_COMPARE} docentes`,
        });
        return current;
      }
      return [...current, teacher._id];
    });
  };

  const openCompare = () => {
    router.push(`/compare?ids=${selectedIds.join(",")}`);
  };

  const resetPage = () => setPage(1);

  return (
    <AppShell
      title="Ranking de docentes"
      subtitle="Encuentra a los docentes mejor valorados y filtra por universidad, carrera, curso o nivel."
      headerActions={
        selectedIds.length > 0 ? (
          <button
            type="button"
            onClick={openCompare}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
            Comparar seleccionados ({selectedIds.length}/{MAX_COMPARE})
          </button>
        ) : undefined
      }
    >
      <section
        aria-label="Filtros del ranking"
        className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:grid-cols-2 xl:grid-cols-5"
      >
        <select
          aria-label="Filtrar por universidad"
          value={universidad}
          onChange={(event) => {
            setUniversidad(event.target.value);
            resetPage();
          }}
          className="min-w-0 rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
        >
          <option value="">Todas las universidades</option>
          {data?.filters.universidades.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por carrera"
          value={carrera}
          onChange={(event) => {
            setCarrera(event.target.value);
            resetPage();
          }}
          className="min-w-0 rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
        >
          <option value="">Todas las carreras</option>
          {data?.filters.carreras.map((item) => (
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
            resetPage();
          }}
          className="min-w-0 rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
        >
          <option value="">Todos los cursos</option>
          {data?.filters.cursos?.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          aria-label="Filtrar por nivel"
          value={nivel}
          onChange={(event) => {
            setNivel(event.target.value);
            resetPage();
          }}
          className="min-w-0 rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
        >
          <option value="">Todos los niveles</option>
          {data?.filters.niveles.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <label className="relative">
          <ArrowDownUp
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <select
            aria-label="Ordenar ranking"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as RankingSort);
              resetPage();
            }}
            className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-3 text-sm"
          >
            <option value="rating">Mejor calificados</option>
            <option value="reviews">Más reseñados</option>
          </select>
        </label>
      </section>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-64 w-full" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="Aún no hay docentes para estos filtros"
          description="Prueba con otros criterios o vuelve a consultar el directorio."
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <p>{data.total} docentes encontrados</p>
            <p>
              Página {data.page} de {data.totalPages}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {data.items.map((teacher, index) => {
              const isSelected = selectedIds.includes(teacher._id);
              const rank = (page - 1) * 12 + index + 1;
              return (
                <div
                  key={teacher._id}
                  className={`rounded-2xl border p-2 ${
                    isSelected
                      ? "border-indigo-500 ring-2 ring-indigo-100 dark:ring-indigo-950"
                      : "border-border"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 px-3 pb-2 pt-1">
                    {teacher.totalReviews > 0 ? (
                      <span className="inline-flex items-center gap-2 text-sm font-semibold">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {rank}
                        </span>
                        Puesto en el ranking
                      </span>
                    ) : (
                      <span className="text-sm font-medium text-muted">
                        Sin reseñas publicadas
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleCompare(teacher)}
                      aria-pressed={isSelected}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "border border-border text-muted hover:bg-surface-muted"
                      }`}
                    >
                      {isSelected
                        ? "En comparación"
                        : selectedIds.length >= MAX_COMPARE
                          ? "Límite alcanzado"
                          : "Comparar"}
                    </button>
                  </div>
                  <TeacherCard teacher={teacher} />
                </div>
              );
            })}
          </div>
          {data.totalPages > 1 && (
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-xl border border-border px-4 py-2 text-sm disabled:opacity-40"
              >
                Anterior
              </button>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() =>
                  setPage((current) => Math.min(data.totalPages, current + 1))
                }
                className="rounded-xl border border-border px-4 py-2 text-sm disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
