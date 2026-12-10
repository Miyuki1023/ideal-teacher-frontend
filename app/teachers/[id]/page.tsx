"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Edit3,
  ExternalLink,
  Heart,
  GitCompareArrows,
  Link2,
  MessageSquarePlus,
  MessageSquareText,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { ReviewFormModal } from "@/components/teachers/ReviewFormModal";
import { TeacherFormModal } from "@/components/teachers/TeacherFormModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { StarRating } from "@/components/ui/StarRating";
import { TeacherAvatar } from "@/components/ui/TeacherAvatar";
import { extractApiError } from "@/config/axios";
import { getMyFavorites, toggleFavorite } from "@/services/favorite.service";
import { deleteReview, getReviewsByTeacher } from "@/services/review.service";
import { deleteTeacher, getTeacherById } from "@/services/teacher.service";
import { useAuthStore } from "@/store/auth.store";
import { useToastStore } from "@/store/toast.store";
import type { Docente, ReviewItem } from "@/types/api";
import { getTeacherLinkLabel } from "@/utils/teacher-links";

export default function TeacherDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const docenteId = params.id;

  const { user, token } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [teacher, setTeacher] = useState<Docente | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editTeacherOpen, setEditTeacherOpen] = useState(false);
  const [deleteTeacherOpen, setDeleteTeacherOpen] = useState(false);
  const [deletingTeacher, setDeletingTeacher] = useState(false);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewItem | null>(null);
  const [deleteReviewId, setDeleteReviewId] = useState<string | null>(null);
  const [deletingReview, setDeletingReview] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [teacherRes, reviewsRes] = await Promise.all([
        getTeacherById(docenteId),
        getReviewsByTeacher(docenteId),
      ]);
      setTeacher(teacherRes.data);
      setReviews(reviewsRes.data);
    } catch (err) {
      setError(extractApiError(err, "No se pudo cargar el perfil del docente."));
    } finally {
      setLoading(false);
    }
  }, [docenteId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    if (!token) {
      setIsFavorite(false);
      return;
    }
    getMyFavorites()
      .then((res) => {
        setIsFavorite(res.data.some((fav) => fav.docenteId._id === docenteId));
      })
      .catch(() => setIsFavorite(false));
  }, [token, docenteId]);

  const myExistingReview = useMemo(() => {
    if (!user) return null;
    return (
      reviews.find((r) => {
        const authorId =
          typeof r.userId === "object" ? r.userId._id : r.userId;
        return authorId === user.id;
      }) ?? null
    );
  }, [reviews, user]);

  const ratingChartData = useMemo(() => {
    const counts = new Map<number, number>([
      [5, 0],
      [4, 0],
      [3, 0],
      [2, 0],
      [1, 0],
    ]);
    for (const r of reviews) {
      counts.set(r.rating, (counts.get(r.rating) ?? 0) + 1);
    }
    return [5, 4, 3, 2, 1].map((star) => ({
      label: `${star} ★`,
      count: counts.get(star) ?? 0,
    }));
  }, [reviews]);

  const canManageTeacher = Boolean(
    user &&
      teacher &&
      (user.role === "admin" ||
        (teacher.createdBy && teacher.createdBy === user.id)),
  );

  const handleToggleFavorite = async () => {
    if (!user) {
      pushToast({ variant: "info", title: "Inicia sesión para guardar favoritos" });
      return;
    }
    try {
      const res = await toggleFavorite(docenteId);
      setIsFavorite(res.data.isFavorite);
      pushToast({
        variant: "success",
        title: res.data.isFavorite
          ? "Guardado en favoritos"
          : "Eliminado de favoritos",
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Error al actualizar favorito",
        description: extractApiError(err),
      });
    }
  };

  const handleConfirmDeleteTeacher = async () => {
    setDeletingTeacher(true);
    try {
      await deleteTeacher(docenteId);
      pushToast({
        variant: "success",
        title: "Docente eliminado",
      });
      router.push("/teachers");
    } catch (err) {
      pushToast({
        variant: "error",
        title: "No se pudo eliminar",
        description: extractApiError(err),
      });
    } finally {
      setDeletingTeacher(false);
      setDeleteTeacherOpen(false);
    }
  };

  const handleConfirmDeleteReview = async () => {
    if (!deleteReviewId) return;
    setDeletingReview(true);
    try {
      await deleteReview(deleteReviewId);
      pushToast({ variant: "success", title: "Reseña eliminada" });
      await loadDetail();
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Error al eliminar reseña",
        description: extractApiError(err),
      });
    } finally {
      setDeletingReview(false);
      setDeleteReviewId(null);
    }
  };

  const recommendationRate =
    teacher && teacher.totalReviews > 0
      ? Math.round((teacher.positivosTotal / teacher.totalReviews) * 100)
      : null;
  const compareTeacher = () => {
    if (!teacher) return;
    router.push(`/compare?ids=${encodeURIComponent(teacher._id)}`);
  };

  return (
    <AppShell>
      <div className="mb-5">
        <Link
          href="/teachers"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Volver al directorio
        </Link>
      </div>

      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-48 w-full" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      ) : error || !teacher ? (
        <EmptyState
          icon={MessageSquareText}
          title="No pudimos encontrar este docente"
          description={error ?? "El perfil solicitado no existe o fue eliminado."}
          action={
            <Link
              href="/teachers"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Ir al directorio
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Teacher Profile Header */}
          <section className="relative overflow-hidden rounded-[1.75rem] border border-indigo-100 bg-gradient-to-br from-indigo-50 via-surface to-violet-50 p-5 shadow-sm dark:border-indigo-900 dark:from-indigo-950/60 dark:via-surface dark:to-violet-950/40 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-400/10 blur-3xl"
            />
            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-start">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <TeacherAvatar
                  name={teacher.nombre}
                  src={teacher.foto}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                      {teacher.nombre}
                    </h1>
                    <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950/70 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      {teacher.nivel}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-muted mt-1">
                    {teacher.carrera}
                  </p>

                  {teacher.universidades.length > 0 && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
                      <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {teacher.universidades.join(" · ")}
                    </p>
                  )}

                  {teacher.biografia && (
                    <p className="mt-3 text-sm text-muted max-w-2xl leading-relaxed">
                      {teacher.biografia}
                    </p>
                  )}

                  {teacher.cursos.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {teacher.cursos.map((curso) => (
                        <span
                          key={curso}
                          className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium"
                        >
                          {curso}
                        </span>
                      ))}
                    </div>
                  )}
                  {(teacher.enlaces ?? []).length > 0 && (
                    <div className="mt-5">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted">
                        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Perfiles y recursos públicos
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(teacher.enlaces ?? []).map((url) => {
                          const label = getTeacherLinkLabel(url);
                          return (
                            <a
                              key={url}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-border bg-surface/80 px-3 py-2 text-xs font-medium text-indigo-700 transition-colors hover:border-indigo-300 hover:bg-surface dark:text-indigo-300"
                            >
                              <span className="truncate">{label}</span>
                              <ExternalLink
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={compareTeacher}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface/80 px-4 py-2 text-sm font-semibold transition-colors hover:border-indigo-300 hover:text-indigo-700 dark:hover:text-indigo-300"
                >
                  <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                  Comparar
                </button>
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  aria-pressed={isFavorite}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                    isFavorite
                      ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
                      : "border-border hover:bg-surface-muted"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                  {isFavorite ? "Favorito" : "Guardar"}
                </button>

                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingReview(myExistingReview);
                      setReviewModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                  >
                    <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                    {myExistingReview ? "Editar mi reseña" : "Escribir reseña"}
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Inicia sesión para reseñar
                  </Link>
                )}

                {canManageTeacher && (
                  <>
                    <button
                      type="button"
                      onClick={() => setEditTeacherOpen(true)}
                      aria-label="Editar docente"
                      className="rounded-xl border border-border p-2 text-muted hover:text-foreground hover:bg-surface-muted"
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTeacherOpen(true)}
                      aria-label="Eliminar docente"
                      className="rounded-xl border border-border p-2 text-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Summary KPI Strip */}
            <div className="mt-6 pt-6 border-t border-border grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-muted">Calificación promedio</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-2xl font-bold tabular-nums">
                    {teacher.totalReviews > 0
                      ? teacher.ratingPromedio.toFixed(2)
                      : "—"}
                  </span>
                  <StarRating value={teacher.ratingPromedio} size="sm" />
                </div>
              </div>
              <div>
                <p className="text-xs text-muted">Total de reseñas</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {teacher.totalReviews}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Recomendación</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {recommendationRate !== null ? `${recommendationRate}%` : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Votos positivos / negativos</p>
                <p className="mt-1 text-sm font-semibold flex items-center gap-3 pt-1 tabular-nums">
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                    {teacher.positivosTotal}
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                    <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                    {teacher.negativosTotal}
                  </span>
                </p>
              </div>
            </div>
          </section>

          {/* Metrics & Rating Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
              <h2 className="text-base font-semibold mb-1">
                Rasgos pedagógicos reportados
              </h2>
              <p className="text-xs text-muted mb-5">
                Proporción de estudiantes que destacaron cada característica
              </p>

              {teacher.totalReviews === 0 ? (
                <EmptyState
                  icon={Star}
                  title="Sin métricas pedagógicas aún"
                  description="Las barras de progreso se calcularán al recibir la primera reseña."
                />
              ) : (
                <div className="space-y-4">
                  {(
                    [
                      {
                        label: "Puntualidad en clases y entregas",
                        count: teacher.etiquetas.puntual,
                        color: "bg-indigo-600",
                      },
                      {
                        label: "Motivador y claro al enseñar",
                        count: teacher.etiquetas.motivador,
                        color: "bg-emerald-500",
                      },
                      {
                        label: "Estricto en evaluaciones",
                        count: teacher.etiquetas.estricto,
                        color: "bg-amber-500",
                      },
                    ] as const
                  ).map((item) => {
                    const pct = Math.round(
                      (item.count / teacher.totalReviews) * 100,
                    );
                    return (
                      <div key={item.label}>
                        <div className="flex justify-between text-xs font-medium mb-1.5">
                          <span>{item.label}</span>
                          <span className="tabular-nums text-muted">
                            {item.count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full ${item.color} transition-all duration-300`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs">
              <h2 className="text-base font-semibold mb-1">
                Distribución de calificaciones
              </h2>
              <p className="text-xs text-muted mb-4">
                Desglose real de las reseñas de este docente
              </p>

              {reviews.length === 0 ? (
                <EmptyState
                  icon={MessageSquareText}
                  title="Sin reseñas registradas"
                  description="Sé el primero en compartir tu experiencia con este docente."
                />
              ) : (
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={ratingChartData}
                      margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="var(--border)"
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: "var(--muted)", fontSize: 12 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: "var(--muted)", fontSize: 12 }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--surface)",
                          borderColor: "var(--border)",
                          borderRadius: "12px",
                          color: "var(--foreground)",
                        }}
                      />
                      <Bar
                        dataKey="count"
                        name="Reseñas"
                        fill="#4f46e5"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>

          {/* Student Reviews List */}
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-semibold">
                  Reseñas de estudiantes ({reviews.length})
                </h2>
                <p className="text-xs text-muted">
                  Experiencias de la comunidad, de la más reciente a la más antigua
                </p>
              </div>
            </div>

            {reviews.length === 0 ? (
              <EmptyState
                icon={MessageSquareText}
                title="Todavía no hay reseñas"
                description="Ayuda a otros estudiantes compartiendo tu experiencia con este profesor."
              />
            ) : (
              <div className="columns-1 gap-4 sm:columns-2 xl:columns-3">
                {reviews.map((rev) => {
                  const authorObj =
                    typeof rev.userId === "object" ? rev.userId : null;
                  const authorId = authorObj ? authorObj._id : String(rev.userId);
                  const canEdit = Boolean(
                    user && (user.id === authorId || user.role === "admin"),
                  );

                  return (
                    <article
                      key={rev._id}
                      className="mb-4 break-inside-avoid rounded-2xl border border-border bg-background/60 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-semibold text-sm">
                              {authorObj?.nombre ?? "Estudiante"}
                            </span>
                            {authorObj?.carrera && (
                              <span className="text-xs text-muted">
                                · {authorObj.carrera}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-muted">
                            <StarRating value={rev.rating} size="sm" />
                            {rev.curso && (
                              <span className="rounded-md bg-surface-muted px-2 py-0.5 font-medium text-foreground">
                                {rev.curso}
                              </span>
                            )}
                            <span>
                              {new Date(rev.createdAt).toLocaleDateString("es-ES", {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              rev.positivo === 1
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            }`}
                          >
                            {rev.positivo === 1
                              ? "Recomendado"
                              : "No recomendado"}
                          </span>

                          {canEdit && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingReview(rev);
                                  setReviewModalOpen(true);
                                }}
                                aria-label="Editar reseña"
                                className="rounded-lg p-1.5 text-muted hover:text-foreground hover:bg-surface-muted"
                              >
                                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteReviewId(rev._id)}
                                aria-label="Eliminar reseña"
                                className="rounded-lg p-1.5 text-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-foreground/90">
                        {rev.comentario}
                      </p>

                      {(rev.etiquetas.puntual ||
                        rev.etiquetas.motivador ||
                        rev.etiquetas.estricto) && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {rev.etiquetas.puntual && (
                            <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                              Puntual
                            </span>
                          )}
                          {rev.etiquetas.motivador && (
                            <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                              Motivador
                            </span>
                          )}
                          {rev.etiquetas.estricto && (
                            <span className="rounded-lg bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                              Estricto
                            </span>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {teacher && (
        <>
          <TeacherFormModal
            open={editTeacherOpen}
            onClose={() => setEditTeacherOpen(false)}
            teacher={teacher}
            onSaved={(updated) => setTeacher(updated)}
          />

          <ReviewFormModal
            open={reviewModalOpen}
            onClose={() => {
              setReviewModalOpen(false);
              setEditingReview(null);
            }}
            docenteId={teacher._id}
            docenteNombre={teacher.nombre}
            cursos={teacher.cursos}
            existingReview={editingReview}
            onSaved={loadDetail}
          />
        </>
      )}

      <ConfirmDialog
        open={deleteTeacherOpen}
        onClose={() => setDeleteTeacherOpen(false)}
        onConfirm={handleConfirmDeleteTeacher}
        title="Eliminar docente"
        description="Esta acción eliminará el perfil del docente junto con todas sus reseñas y favoritos asociados."
        confirmLabel="Eliminar docente"
        loading={deletingTeacher}
      />

      <ConfirmDialog
        open={Boolean(deleteReviewId)}
        onClose={() => setDeleteReviewId(null)}
        onConfirm={handleConfirmDeleteReview}
        title="Eliminar reseña"
        description="¿Seguro que deseas eliminar esta reseña? El promedio del docente se recalculará automáticamente."
        confirmLabel="Eliminar reseña"
        loading={deletingReview}
      />
    </AppShell>
  );
}
