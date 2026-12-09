"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, Heart, MessageSquareText, ShieldCheck, Star, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { extractApiError } from "@/config/axios";
import { getAdminDashboard, updateUserRole } from "@/services/admin.service";
import { deleteReview } from "@/services/review.service";
import { useAuthStore } from "@/store/auth.store";
import { useToastStore } from "@/store/toast.store";
import type { AdminDashboardData } from "@/services/admin.service";
import type { ReviewItem } from "@/types/api";

export default function AdminPage() {
  const router = useRouter();
  const { user, token, hasHydrated } = useAuthStore();
  const pushToast = useToastStore((state) => state.push);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<ReviewItem | null>(null);
  const [deletingReview, setDeletingReview] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAdminDashboard();
      setDashboard(response.data);
    } catch (requestError) {
      setError(
        extractApiError(requestError, "No se pudo cargar el panel administrativo."),
      );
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
    if (user?.role !== "admin") {
      router.replace("/home");
      return;
    }
    void loadDashboard();
  }, [hasHydrated, loadDashboard, router, token, user?.role]);

  const handleRoleChange = async (
    userId: string,
    role: "student" | "admin",
  ) => {
    try {
      await updateUserRole(userId, role);
      pushToast({ variant: "success", title: "Rol actualizado" });
      await loadDashboard();
    } catch (requestError) {
      pushToast({
        variant: "error",
        title: "No se pudo actualizar el rol",
        description: extractApiError(requestError),
      });
    }
  };

  const handleDeleteReview = async () => {
    if (!reviewToDelete) return;
    setDeletingReview(true);
    try {
      await deleteReview(reviewToDelete._id);
      pushToast({ variant: "success", title: "Reseña eliminada" });
      setReviewToDelete(null);
      await loadDashboard();
    } catch (requestError) {
      pushToast({
        variant: "error",
        title: "No se pudo eliminar la reseña",
        description: extractApiError(requestError),
      });
    } finally {
      setDeletingReview(false);
    }
  };

  if (!hasHydrated || !token || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background p-6">
        <Skeleton className="mx-auto h-64 w-full max-w-5xl" />
      </div>
    );
  }

  const stats = dashboard?.stats.summary;

  return (
    <AppShell
      title="Administración"
      subtitle="Supervisa la actividad de la plataforma, las cuentas y las reseñas."
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {loading || !dashboard ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <div className="space-y-6">
          <section
            aria-label="Métricas de administración"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {[
              {
                label: "Usuarios",
                value: stats?.totalUsers ?? 0,
                icon: Users,
              },
              {
                label: "Docentes",
                value: stats?.totalDocentes ?? 0,
                icon: BarChart3,
              },
              {
                label: "Reseñas",
                value: stats?.totalReviews ?? 0,
                icon: MessageSquareText,
              },
              {
                label: "Favoritos",
                value: stats?.totalFavorites ?? 0,
                icon: Heart,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted">{item.label}</p>
                    <Icon
                      className="h-5 w-5 text-indigo-600 dark:text-indigo-400"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-3 text-3xl font-bold tabular-nums">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="rounded-2xl border border-border bg-surface shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
              <div>
                <h2 className="flex items-center gap-2 font-semibold">
                  <ShieldCheck
                    className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
                    aria-hidden="true"
                  />
                  Gestión de usuarios
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Hasta 100 cuentas recientes. Los cambios de rol se aplican al instante.
                </p>
              </div>
              <span className="rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-medium">
                {dashboard.users.length} usuarios
              </span>
            </div>
            {dashboard.users.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No hay usuarios registrados"
                description="Las cuentas creadas aparecerán aquí."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[42rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface-muted/40 text-xs text-muted">
                      <th className="px-5 py-3 font-medium">Usuario</th>
                      <th className="px-5 py-3 font-medium">Carrera</th>
                      <th className="px-5 py-3 font-medium">Actividad</th>
                      <th className="px-5 py-3 font-medium">Rol</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {dashboard.users.map((account) => (
                      <tr key={account.id}>
                        <td className="px-5 py-3">
                          <p className="font-medium">{account.nombre}</p>
                          <p className="text-xs text-muted">{account.email}</p>
                        </td>
                        <td className="px-5 py-3 text-muted">
                          {account.carrera || "—"}
                        </td>
                        <td className="px-5 py-3 text-xs text-muted">
                          {account.stats.reviewsCount} reseñas ·{" "}
                          {account.stats.favoritesCount} favoritos
                        </td>
                        <td className="px-5 py-3">
                          <select
                            aria-label={`Rol de ${account.nombre}`}
                            value={account.role}
                            disabled={account.id === user.id}
                            onChange={(event) =>
                              void handleRoleChange(
                                account.id,
                                event.target.value as "student" | "admin",
                              )
                            }
                            className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs disabled:opacity-50"
                          >
                            <option value="student">Estudiante</option>
                            <option value="admin">Administrador</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface shadow-xs">
            <div className="border-b border-border p-5">
              <h2 className="font-semibold">Reseñas recientes</h2>
              <p className="mt-1 text-xs text-muted">
                La eliminación actualiza los promedios del docente.
              </p>
            </div>
            {dashboard.recentReviews.length === 0 ? (
              <EmptyState
                icon={MessageSquareText}
                title="No hay reseñas para moderar"
                description="Las nuevas opiniones aparecerán en este panel."
              />
            ) : (
              <div className="divide-y divide-border">
                {dashboard.recentReviews.map((review) => {
                  const author =
                    typeof review.userId === "object"
                      ? review.userId.nombre
                      : "Usuario";
                  const teacher =
                    typeof review.docenteId === "object"
                      ? review.docenteId.nombre
                      : "Docente";
                  return (
                    <article
                      key={review._id}
                      className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-semibold">{author}</span>
                          <span className="text-muted">sobre</span>
                          <span className="font-medium">{teacher}</span>
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                            <Star
                              className="h-3.5 w-3.5 fill-current"
                              aria-hidden="true"
                            />
                            {review.rating}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {review.comentario}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReviewToDelete(review)}
                        className="self-start rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950"
                      >
                        Eliminar reseña
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(reviewToDelete)}
        onClose={() => setReviewToDelete(null)}
        onConfirm={handleDeleteReview}
        title="Eliminar reseña"
        description="¿Confirmas que quieres eliminar esta reseña? El promedio del docente se volverá a calcular."
        confirmLabel="Eliminar"
        loading={deletingReview}
      />
    </AppShell>
  );
}
