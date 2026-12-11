"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  Heart,
  MessageSquareText,
  Plus,
  Star,
  Users,
} from "lucide-react";
import { DashboardCharts } from "@/components/charts/DashboardCharts";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { TeacherAvatar } from "@/components/ui/TeacherAvatar";
import { extractApiError } from "@/config/axios";
import { getMyFavorites } from "@/services/favorite.service";
import { getRecentReviews } from "@/services/review.service";
import { getTeacherStats } from "@/services/teacher.service";
import { useAuthStore } from "@/store/auth.store";
import type { DocentesStats, ReviewItem } from "@/types/api";

export default function DashboardHomePage() {
  const router = useRouter();
  const { user, token, hasHydrated } = useAuthStore();

  const [stats, setStats] = useState<DocentesStats | null>(null);
  const [recentReviews, setRecentReviews] = useState<ReviewItem[]>([]);
  const [favoritesCount, setFavoritesCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    if (user?.role === "admin") {
      router.replace("/admin");
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([getTeacherStats(), getRecentReviews(5), getMyFavorites()])
      .then(([statsRes, reviewsRes, favRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setRecentReviews(reviewsRes.data);
        setFavoritesCount(favRes.data.length);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, "No se pudieron cargar las métricas."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasHydrated, token, user?.role, router]);

  if (!hasHydrated || !token || user?.role === "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Skeleton className="h-32 w-full max-w-md" />
      </div>
    );
  }

  return (
    <AppShell
      title={`Hola, ${user?.nombre ?? "Estudiante"}`}
      subtitle="Resumen general y métricas en tiempo real de Ideal Teacher."
      headerActions={
        <Link
          href="/teachers"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Explorar docentes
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

      {loading || !stats ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-72 w-full" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <section aria-label="Indicadores principales" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">
                  Total de docentes
                </span>
                <span className="rounded-xl bg-indigo-50 dark:bg-indigo-950 p-2 text-indigo-600 dark:text-indigo-400">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tabular-nums">
                {stats.summary.totalDocentes}
              </p>
              <p className="mt-1 text-xs text-muted">
                En {stats.byCarrera.length} especialidades registradas
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">
                  Reseñas publicadas
                </span>
                <span className="rounded-xl bg-emerald-50 dark:bg-emerald-950 p-2 text-emerald-600 dark:text-emerald-400">
                  <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tabular-nums">
                {stats.summary.totalReviews}
              </p>
              <p className="mt-1 text-xs text-muted">
                Reseñas registradas en la comunidad
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">
                  Calificación promedio
                </span>
                <span className="rounded-xl bg-amber-50 dark:bg-amber-950 p-2 text-amber-600 dark:text-amber-400">
                  <Star className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tabular-nums">
                {stats.summary.totalReviews > 0
                  ? stats.summary.averageRating.toFixed(2)
                  : "0.00"}
              </p>
              <p className="mt-1 text-xs text-muted">Escala sobre 5.00 puntos</p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">
                  Mis favoritos
                </span>
                <span className="rounded-xl bg-rose-50 dark:bg-rose-950 p-2 text-rose-600 dark:text-rose-400">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tabular-nums">
                {favoritesCount}
              </p>
              <Link
                href="/favorites"
                className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Ver guardados
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Dynamic Charts */}
          <DashboardCharts stats={stats} />

          {/* Bottom Grid: Top Teachers & Recent Activity */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <section className="xl:col-span-2 rounded-2xl border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold flex items-center gap-2">
                    <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
                    Top docentes mejor calificados
                  </h2>
                  <p className="text-xs text-muted">
                    Ranking real ordenado por calificación promedio y cantidad de reseñas
                  </p>
                </div>
                <Link
                  href="/teachers"
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Ver directorio
                </Link>
              </div>

              {stats.topDocentes.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No hay docentes aún"
                  description="Agrega docentes desde el directorio para ver el ranking aquí."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted">
                        <th className="py-2.5 pr-4 font-medium">Docente</th>
                        <th className="py-2.5 px-3 font-medium hidden sm:table-cell">
                          Nivel
                        </th>
                        <th className="py-2.5 px-3 font-medium text-right">
                          Reseñas
                        </th>
                        <th className="py-2.5 pl-3 font-medium text-right">
                          Rating
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {stats.topDocentes.map((doc) => (
                        <tr
                          key={doc._id}
                          className="hover:bg-surface-muted/50 transition-colors"
                        >
                          <td className="py-3 pr-4">
                            <Link
                              href={`/teachers/${doc._id}`}
                              className="flex items-center gap-3 group"
                            >
                              <TeacherAvatar
                                name={doc.nombre}
                                src={doc.foto}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                                  {doc.nombre}
                                </p>
                                <p className="text-xs text-muted truncate">
                                  {doc.carrera}
                                </p>
                              </div>
                            </Link>
                          </td>
                          <td className="py-3 px-3 hidden sm:table-cell text-xs text-muted">
                            {doc.nivel}
                          </td>
                          <td className="py-3 px-3 text-right tabular-nums">
                            {doc.totalReviews}
                          </td>
                          <td className="py-3 pl-3 text-right font-semibold tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Star
                                className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                                aria-hidden="true"
                              />
                              {doc.totalReviews > 0
                                ? doc.ratingPromedio.toFixed(1)
                                : "—"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
              <h2 className="text-base font-semibold mb-1">
                Últimas reseñas
              </h2>
              <p className="text-xs text-muted mb-4">
                Opiniones recientes de la comunidad
              </p>

              {recentReviews.length === 0 ? (
                <EmptyState
                  icon={MessageSquareText}
                  title="Sin reseñas todavía"
                  description="Sé el primero en calificar a un profesor desde su perfil."
                />
              ) : (
                <ul className="space-y-3">
                  {recentReviews.map((rev) => {
                    const author =
                      typeof rev.userId === "object"
                        ? rev.userId.nombre
                        : "Estudiante";
                    const teacher =
                      typeof rev.docenteId === "object" ? rev.docenteId : null;
                    return (
                      <li
                        key={rev._id}
                        className="rounded-xl border border-border bg-background/60 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold truncate">{author}</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 shrink-0">
                            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            {rev.rating}
                          </span>
                        </div>
                        {teacher && (
                          <Link
                            href={`/teachers/${teacher._id}`}
                            className="block text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline truncate"
                          >
                            {teacher.nombre}
                          </Link>
                        )}
                        <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                          {rev.comentario}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}
