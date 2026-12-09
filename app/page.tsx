"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  GraduationCap,
  Heart,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { TeacherCard } from "@/components/teachers/TeacherCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  getFeaturedTeachers,
  getTeacherStats,
} from "@/services/teacher.service";
import { useAuthStore } from "@/store/auth.store";
import type { Docente, DocentesStats } from "@/types/api";

export default function MainPage() {
  const { user } = useAuthStore();
  const [featured, setFeatured] = useState<Docente[]>([]);
  const [stats, setStats] = useState<DocentesStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([getFeaturedTeachers(3), getTeacherStats()])
      .then(([featRes, statsRes]) => {
        if (!active) return;
        setFeatured(featRes.data);
        setStats(statsRes.data);
      })
      .catch(() => {
        if (!active) return;
        setFeatured([]);
        setStats(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Ideal Teacher"
            className="flex shrink-0 items-center gap-2.5 font-bold text-lg"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="hidden min-[400px]:inline">Ideal Teacher</span>
          </Link>

          <nav
            aria-label="Navegación pública"
            className="flex shrink-0 items-center gap-1 sm:gap-3"
          >
            <Link
              href="/teachers"
              aria-label="Explorar docentes"
              className="whitespace-nowrap rounded-xl px-2 py-2 text-xs font-medium text-muted hover:text-foreground hover:bg-surface-muted transition-colors sm:px-3 sm:text-sm"
            >
              <span className="hidden min-[420px]:inline">Explorar docentes</span>
              <span className="min-[420px]:hidden">Explorar</span>
            </Link>
            {user ? (
              <Link
                href="/home"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
              >
                Ir al dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  aria-label="Iniciar sesión"
                  className="whitespace-nowrap rounded-xl border border-border px-2.5 py-2 text-xs font-semibold hover:bg-surface-muted transition-colors sm:px-3.5 sm:text-sm"
                >
                  <span className="hidden min-[420px]:inline">Iniciar sesión</span>
                  <span className="min-[420px]:hidden">Entrar</span>
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  Registrarse
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border bg-surface">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.08),transparent_65%)]"
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-300 mb-6">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Plataforma inteligente de evaluación docente
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
                Encuentra al docente ideal con métricas reales de estudiantes.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed max-w-2xl">
                Compara calificaciones verificadas, estilo pedagógico,
                puntualidad y cursos dictados en una interfaz diseñada para
                tomar mejores decisiones académicas.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={user ? "/home" : "/register"}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                >
                  {user ? "Abrir mi Dashboard" : "Comenzar gratis"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/teachers"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 text-sm font-semibold hover:bg-surface-muted transition-colors"
                >
                  Explorar directorio
                </Link>
              </div>
            </div>

            {/* Real Backend Summary Metrics */}
            <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))
              ) : (
                <>
                  <div className="rounded-2xl border border-border bg-background/70 p-4">
                    <p className="text-xs font-medium text-muted flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                      Docentes registrados
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums">
                      {stats ? stats.summary.totalDocentes : "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background/70 p-4">
                    <p className="text-xs font-medium text-muted flex items-center gap-1.5">
                      <MessageSquareText className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      Reseñas reales
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums">
                      {stats ? stats.summary.totalReviews : "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background/70 p-4">
                    <p className="text-xs font-medium text-muted flex items-center gap-1.5">
                      <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                      Promedio global
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums">
                      {stats && stats.summary.totalReviews > 0
                        ? `${stats.summary.averageRating.toFixed(2)} / 5`
                        : "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-background/70 p-4">
                    <p className="text-xs font-medium text-muted flex items-center gap-1.5">
                      <Heart className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                      Favoritos guardados
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums">
                      {stats ? stats.summary.totalFavorites : "—"}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Featured Teachers */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Docentes destacados
              </h2>
              <p className="text-sm text-muted mt-1">
                Perfiles mejor valorados según las reseñas activas en la base de datos.
              </p>
            </div>
            <Link
              href="/teachers"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Ver todos los docentes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-56 w-full" />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Aún no hay docentes registrados"
              description="Inicia sesión para registrar los primeros docentes o ejecuta el script de carga inicial."
              action={
                <Link
                  href="/teachers"
                  className="inline-flex items-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Ir al directorio
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((teacher) => (
                <TeacherCard key={teacher._id} teacher={teacher} />
              ))}
            </div>
          )}
        </section>

        {/* Value Pillars */}
        <section className="border-t border-border bg-surface py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-border bg-background p-6">
              <BarChart3 className="h-6 w-6 text-indigo-600 dark:text-indigo-400 mb-3" aria-hidden="true" />
              <h3 className="font-semibold text-base">Analítica en tiempo real</h3>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">
                Cada reseña recalcula automáticamente el promedio del docente y
                sus etiquetas de puntualidad, motivación y exigencia.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mb-3" aria-hidden="true" />
              <h3 className="font-semibold text-base">Autenticación con Supabase</h3>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">
                Autenticación protegida, prevención de reseñas duplicadas y
                recuperación de contraseña mediante código temporal por SMTP.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background p-6">
              <Heart className="h-6 w-6 text-rose-600 dark:text-rose-400 mb-3" aria-hidden="true" />
              <h3 className="font-semibold text-base">Favoritos y seguimiento</h3>
              <p className="text-sm text-muted mt-1.5 leading-relaxed">
                Guarda tus docentes preferidos para planificar tu próximo ciclo
                académico desde cualquier dispositivo.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-6 px-4 sm:px-6 lg:px-8 text-center text-xs text-muted">
        Ideal Teacher · Plataforma Académica Full Stack (Next.js + NestJS + Supabase)
      </footer>
    </div>
  );
}
