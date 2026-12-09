"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2, MessageSquareText, Star, Trash2, User } from "lucide-react";
import { z } from "zod";
import { AppShell } from "@/components/layout/AppShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { StarRating } from "@/components/ui/StarRating";
import { extractApiError } from "@/config/axios";
import { deleteReview, getMyReviews } from "@/services/review.service";
import {
  changePassword,
  getProfile,
  updateProfile,
} from "@/services/user.service";
import { useAuthStore } from "@/store/auth.store";
import { useToastStore } from "@/store/toast.store";
import type { ReviewItem, UserProfile } from "@/types/api";
import { changePasswordSchema, profileSchema } from "@/utils/validators";

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof changePasswordSchema>;

export default function ProfilePage() {
  const router = useRouter();
  const { token, hasHydrated, setUser } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [myReviews, setMyReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteReviewId, setDeleteReviewId] = useState<string | null>(null);
  const [deletingReview, setDeletingReview] = useState(false);

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const loadAccount = useCallback(async () => {
    setLoading(true);
    try {
      const [profileRes, reviewsRes] = await Promise.all([
        getProfile(),
        getMyReviews(),
      ]);
      setProfile(profileRes.data);
      setUser(profileRes.data);
      setMyReviews(reviewsRes.data);
      profileForm.reset({
        nombre: profileRes.data.nombre,
        carrera: profileRes.data.carrera ?? "",
        universidad: profileRes.data.universidad ?? "",
        bio: profileRes.data.bio ?? "",
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Error al cargar el perfil",
        description: extractApiError(err),
      });
    } finally {
      setLoading(false);
    }
  }, [profileForm, pushToast, setUser]);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    void loadAccount();
  }, [hasHydrated, token, router, loadAccount]);

  const onSaveProfile = async (values: ProfileValues) => {
    try {
      const res = await updateProfile({
        nombre: values.nombre.trim(),
        carrera: values.carrera?.trim() ?? "",
        universidad: values.universidad?.trim() ?? "",
        bio: values.bio?.trim() ?? "",
      });
      setProfile(res.data);
      setUser(res.data);
      pushToast({
        variant: "success",
        title: "Perfil actualizado",
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "No se pudo actualizar el perfil",
        description: extractApiError(err),
      });
    }
  };

  const onChangePassword = async (values: PasswordValues) => {
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      pushToast({
        variant: "success",
        title: "Contraseña actualizada",
      });
    } catch (err) {
      pushToast({
        variant: "error",
        title: "Error al cambiar contraseña",
        description: extractApiError(err),
      });
    }
  };

  const handleConfirmDeleteReview = async () => {
    if (!deleteReviewId) return;
    setDeletingReview(true);
    try {
      await deleteReview(deleteReviewId);
      pushToast({ variant: "success", title: "Reseña eliminada" });
      await loadAccount();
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

  if (!hasHydrated || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Skeleton className="h-32 w-full max-w-md" />
      </div>
    );
  }

  return (
    <AppShell
      title="Mi Perfil"
      subtitle="Administra tu información académica, seguridad y reseñas publicadas."
    >
      {loading || !profile ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Banner */}
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-indigo-600 text-white font-bold text-lg flex items-center justify-center shrink-0">
                {profile.nombre.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-bold">{profile.nombre}</h2>
                <p className="text-sm text-muted">{profile.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <div>
                <p className="text-xs text-muted">Reseñas</p>
                <p className="text-xl font-bold tabular-nums">
                  {profile.stats?.reviewsCount ?? myReviews.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Favoritos</p>
                <p className="text-xl font-bold tabular-nums">
                  {profile.stats?.favoritesCount ?? 0}
                </p>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Profile Form */}
            <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
              <h2 className="text-base font-semibold flex items-center gap-2 mb-4">
                <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                Información personal
              </h2>
              <form
                onSubmit={profileForm.handleSubmit(onSaveProfile)}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="prof-nombre" className="block text-sm font-medium mb-1">
                    Nombre completo *
                  </label>
                  <input
                    id="prof-nombre"
                    {...profileForm.register("nombre")}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  {profileForm.formState.errors.nombre && (
                    <p className="text-xs text-rose-500 mt-1">
                      {profileForm.formState.errors.nombre.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="prof-carrera" className="block text-sm font-medium mb-1">
                      Carrera
                    </label>
                    <input
                      id="prof-carrera"
                      {...profileForm.register("carrera")}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-uni" className="block text-sm font-medium mb-1">
                      Universidad
                    </label>
                    <input
                      id="prof-uni"
                      {...profileForm.register("universidad")}
                      className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-bio" className="block text-sm font-medium mb-1">
                    Biografía
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={3}
                    {...profileForm.register("bio")}
                    placeholder="Cuéntanos sobre tus intereses académicos..."
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={profileForm.formState.isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {profileForm.formState.isSubmitting && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Guardar cambios
                </button>
              </form>
            </section>

            {/* Password Change Form */}
            <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
              <h2 className="text-base font-semibold flex items-center gap-2 mb-4">
                <KeyRound className="h-4 w-4 text-amber-500" aria-hidden="true" />
                Cambiar contraseña
              </h2>
              <form
                onSubmit={passwordForm.handleSubmit(onChangePassword)}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="pwd-current" className="block text-sm font-medium mb-1">
                    Contraseña actual
                  </label>
                  <input
                    id="pwd-current"
                    type="password"
                    {...passwordForm.register("currentPassword")}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="text-xs text-rose-500 mt-1">
                      {passwordForm.formState.errors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="pwd-new" className="block text-sm font-medium mb-1">
                    Nueva contraseña
                  </label>
                  <input
                    id="pwd-new"
                    type="password"
                    {...passwordForm.register("newPassword")}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-xs text-rose-500 mt-1">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="pwd-confirm" className="block text-sm font-medium mb-1">
                    Confirmar nueva contraseña
                  </label>
                  <input
                    id="pwd-confirm"
                    type="password"
                    {...passwordForm.register("confirmPassword")}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-xs text-rose-500 mt-1">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={passwordForm.formState.isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-semibold hover:bg-surface-muted disabled:opacity-50"
                >
                  {passwordForm.formState.isSubmitting && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Actualizar contraseña
                </button>
              </form>
            </section>
          </div>

          {/* My Reviews */}
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
            <h2 className="text-base font-semibold mb-1">
              Mis reseñas publicadas ({myReviews.length})
            </h2>
            <p className="text-xs text-muted mb-5">
              Historial completo de evaluaciones que has realizado
            </p>

            {myReviews.length === 0 ? (
              <EmptyState
                icon={MessageSquareText}
                title="Aún no has publicado reseñas"
                description="Ingresa al perfil de cualquier docente para dejar tu primera evaluación."
                action={
                  <Link
                    href="/teachers"
                    className="inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Explorar docentes
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {myReviews.map((rev) => {
                  const teacher =
                    typeof rev.docenteId === "object" ? rev.docenteId : null;
                  return (
                    <article
                      key={rev._id}
                      className="rounded-xl border border-border bg-background/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        {teacher ? (
                          <Link
                            href={`/teachers/${teacher._id}`}
                            className="font-semibold text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            {teacher.nombre}
                          </Link>
                        ) : (
                          <span className="font-semibold text-sm">Docente</span>
                        )}
                        <div className="flex items-center gap-2 text-xs text-muted">
                          <StarRating value={rev.rating} size="sm" />
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Star className="h-3 w-3" aria-hidden="true" />
                            {rev.rating}/5
                          </span>
                          {rev.curso && <span>· {rev.curso}</span>}
                        </div>
                        <p className="text-sm text-foreground/90">
                          {rev.comentario}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDeleteReviewId(rev._id)}
                        aria-label="Eliminar mi reseña"
                        className="self-start sm:self-center rounded-xl border border-border p-2 text-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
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
        open={Boolean(deleteReviewId)}
        onClose={() => setDeleteReviewId(null)}
        onConfirm={handleConfirmDeleteReview}
        title="Eliminar reseña"
        description="¿Seguro que deseas eliminar esta reseña? El promedio del docente se actualizará."
        confirmLabel="Eliminar"
        loading={deletingReview}
      />
    </AppShell>
  );
}
