"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  GraduationCap,
  Heart,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { TeacherCard } from "@/components/teachers/TeacherCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { TeacherAvatar } from "@/components/ui/TeacherAvatar";
import {
  getFeaturedTeachers,
  getTeacherStats,
} from "@/services/teacher.service";
import { useAuthStore } from "@/store/auth.store";
import type { Docente, DocentesStats } from "@/types/api";

export default function MainPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [featured, setFeatured] = useState<Docente[]>([]);
  const [stats, setStats] = useState<DocentesStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    router.push(query ? `/teachers?q=${encodeURIComponent(query)}` : "/teachers");
  };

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
        <section className="relative isolate overflow-hidden bg-[#10101b] text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(99,102,241,0.34),transparent_42%),radial-gradient(ellipse_at_90%_80%,rgba(124,58,237,0.22),transparent_34%)]"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="animate-rise-in max-w-3xl">
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-100 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Una comunidad para elegir con confianza
              </span>
              <h1 className="max-w-3xl text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
                Elige tu próximo curso con mejores referencias.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Explora perfiles académicos, contrasta docentes y comparte
                experiencias reales para que la información importante no se
                pierda entre grupos y chats.
              </p>

              <form
                onSubmit={submitSearch}
                role="search"
                className="mt-8 flex max-w-2xl items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur"
              >
                <Search className="ml-2 h-5 w-5 shrink-0 text-indigo-200" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  aria-label="Buscar docentes, cursos o universidades"
                  placeholder="Busca un docente, curso o universidad"
                  className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-white outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-400 focus-visible:outline-white"
                >
                  Buscar
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={user ? "/home" : "/register"}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-indigo-50"
                >
                  {user ? "Abrir mi Dashboard" : "Comenzar gratis"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/compare"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Compara perfiles
                </Link>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl animate-rise-in [animation-delay:120ms]">
              <div
                aria-hidden="true"
                className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-indigo-500/30 to-fuchsia-500/10 blur-2xl"
              />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/[0.08] p-5 shadow-2xl backdrop-blur-xl sm:p-7">
                <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-indigo-400/20 blur-3xl" />
                <div className="relative flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200">
                      Descubrimiento académico
                    </p>
                    <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                      Información en un solo lugar
                    </h2>
                  </div>
                  <span className="rounded-2xl border border-white/10 bg-white/10 p-3 text-indigo-100">
                    <GraduationCap className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
                <div className="relative mt-7 grid grid-cols-2 gap-3">
                  <div className="col-span-2 flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                    {featured[0] ? (
                      <>
                        <TeacherAvatar
                          name={featured[0].nombre}
                          src={featured[0].foto}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-300">Perfil destacado</p>
                          <p className="mt-1 truncate font-semibold">
                            {featured[0].nombre}
                          </p>
                          <p className="truncate text-xs text-slate-300">
                            {featured[0].carrera}
                          </p>
                        </div>
                        <div className="ml-auto shrink-0 text-right">
                          <p className="inline-flex items-center gap-1 font-bold">
                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                            {featured[0].totalReviews
                              ? featured[0].ratingPromedio.toFixed(1)
                              : "Nuevo"}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {featured[0].totalReviews} reseñas
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="py-2">
                        <p className="font-semibold">Perfiles con contexto</p>
                        <p className="mt-1 text-xs text-slate-300">
                          Cursos, instituciones, experiencia y enlaces públicos.
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-indigo-500/15 p-4">
                    <p className="text-xs text-indigo-100">Reseñas compartidas</p>
                    <p className="mt-2 text-2xl font-bold tabular-nums">
                      {loading ? "…" : stats?.summary.totalReviews ?? "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-fuchsia-500/15 p-4">
                    <p className="text-xs text-fuchsia-100">Perfiles docentes</p>
                    <p className="mt-2 text-2xl font-bold tabular-nums">
                      {loading ? "…" : stats?.summary.totalDocentes ?? "—"}
                    </p>
                  </div>
                </div>
                <p className="relative mt-4 text-[11px] leading-relaxed text-slate-400">
                  Indicadores conectados a los datos disponibles; las reseñas no
                  se generan automáticamente.
                </p>
              </div>
            </div>
            </div>

            {/* Live metrics from the API */}
            <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full bg-white/10" />
                ))
              ) : (
                <>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Users className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
                      Docentes registrados
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-white">
                      {stats ? stats.summary.totalDocentes : "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <MessageSquareText className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      Reseñas compartidas
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-white">
                      {stats ? stats.summary.totalReviews : "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                      Promedio global
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-white">
                      {stats && stats.summary.totalReviews > 0
                        ? `${stats.summary.averageRating.toFixed(2)} / 5`
                        : "—"}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                      <Heart className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                      Favoritos guardados
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-white">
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
