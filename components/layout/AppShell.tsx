"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CheckCheck,
  Clock3,
  GraduationCap,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Star,
  Sun,
  Trophy,
  GitCompareArrows,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import { getRecentReviews } from "@/services/review.service";
import { extractApiError } from "@/config/axios";
import { useAuthStore } from "@/store/auth.store";
import type { ReviewItem } from "@/types/api";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/home", label: "Dashboard", icon: LayoutDashboard, authOnly: true, adminOnly: false },
  { href: "/teachers", label: "Docentes", icon: Users, authOnly: false, adminOnly: false },
  { href: "/ranking", label: "Ranking", icon: Trophy, authOnly: false, adminOnly: false },
  { href: "/compare", label: "Comparar", icon: GitCompareArrows, authOnly: false, adminOnly: false },
  { href: "/favorites", label: "Favoritos", icon: Heart, authOnly: true, adminOnly: false },
  { href: "/profile", label: "Mi Perfil", icon: User, authOnly: true, adminOnly: false },
  { href: "/settings", label: "Configuración", icon: Settings, authOnly: true, adminOnly: false },
  { href: "/admin", label: "Administración", icon: ShieldCheck, authOnly: true, adminOnly: true },
];

export function AppShell({
  children,
  title,
  subtitle,
  headerActions,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [recentReviews, setRecentReviews] = useState<ReviewItem[]>([]);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState<string | null>(null);
  const [lastActivityRead, setLastActivityRead] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("ideal-teacher-theme");
    const dark =
      savedTheme === "dark" ||
      (savedTheme === null &&
        document.documentElement.classList.contains("dark"));
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);
  }, []);

  useEffect(() => {
    const savedReadAt = window.localStorage.getItem(
      "ideal-teacher-last-activity-read",
    );
    setLastActivityRead(savedReadAt ?? new Date().toISOString());
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    const controller = new AbortController();
    setNotificationLoading(true);
    setNotificationError(null);
    getRecentReviews(8, controller.signal)
      .then((res) => setRecentReviews(res.data))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setNotificationError(
            extractApiError(
              requestError,
              "No pudimos actualizar la actividad reciente.",
            ),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setNotificationLoading(false);
      });

    return () => controller.abort();
  }, [notifOpen]);

  const unreadActivityCount = recentReviews.filter(
    (review) =>
      lastActivityRead !== null &&
      new Date(review.createdAt).getTime() >
        new Date(lastActivityRead).getTime(),
  ).length;

  const markActivityRead = () => {
    const readAt = new Date().toISOString();
    window.localStorage.setItem("ideal-teacher-last-activity-read", readAt);
    setLastActivityRead(readAt);
  };

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem(
      "ideal-teacher-theme",
      nextDark ? "dark" : "light",
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(
      trimmed ? `/teachers?q=${encodeURIComponent(trimmed)}` : "/teachers",
    );
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const visibleNav = NAV_ITEMS.filter(
    (item) =>
      (!item.authOnly || Boolean(user)) &&
      (!item.adminOnly || user?.role === "admin"),
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-surface z-30">
        <div className="flex h-16 items-center gap-3 px-6 border-b border-border">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>Ideal Teacher</span>
          </Link>
        </div>

        <nav aria-label="Navegación principal" className="flex-1 px-3 py-5 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/home" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                    : "text-muted hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-border">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted hover:bg-surface-muted hover:text-foreground transition-colors"
            >
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Página de inicio</span>
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-border">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3 px-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white text-xs font-bold shrink-0">
                  {user.nombre.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{user.nombre}</p>
                  <p className="text-xs text-muted truncate">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Cerrar sesión
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                href="/login"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Iniciar sesión
              </Link>
              <Link
                href="/register"
                className="w-full flex items-center justify-center rounded-xl border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                Crear cuenta
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] bg-surface h-full flex flex-col border-r border-border shadow-2xl">
            <div className="flex h-16 items-center justify-between px-5 border-b border-border">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 font-bold text-base"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>Ideal Teacher</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Cerrar menú"
                className="rounded-lg p-1.5 text-muted hover:bg-surface-muted"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Navegación móvil" className="flex-1 p-4 space-y-1.5">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/home" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                        : "text-muted hover:bg-surface-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-border">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Cerrar sesión
                </button>
              ) : (
                <div className="space-y-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full text-center rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    Iniciar sesión
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full text-center rounded-xl border border-border px-3 py-2.5 text-sm font-semibold"
                  >
                    Registrarse
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="sticky top-0 z-20 h-16 border-b border-border bg-surface/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú de navegación"
              className="lg:hidden rounded-xl border border-border p-2 text-muted hover:bg-surface-muted hover:text-foreground"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => router.push("/teachers")}
              aria-label="Buscar docentes"
              className="rounded-xl border border-border p-2 text-muted hover:bg-surface-muted hover:text-foreground sm:hidden"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <form
              onSubmit={handleSearchSubmit}
              className="relative w-full max-w-md hidden sm:block"
              role="search"
            >
              <Search
                className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar docente, curso o carrera..."
                aria-label="Buscar docente, curso o carrera"
                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted focus:border-indigo-500 focus:outline-none"
              />
            </form>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              className="rounded-xl border border-border p-2 text-muted hover:bg-surface-muted hover:text-foreground transition-colors"
            >
              {isDark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label={`Actividad reciente${unreadActivityCount ? `, ${unreadActivityCount} nuevas` : ""}`}
                aria-expanded={notifOpen}
                className="rounded-xl border border-border p-2 text-muted hover:bg-surface-muted hover:text-foreground transition-colors relative"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadActivityCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white"
                  >
                    {unreadActivityCount > 9 ? "9+" : unreadActivityCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-40 mt-2 max-h-[calc(100dvh-5rem)] w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-border bg-surface p-4 shadow-xl">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold">Actividad reciente</h3>
                      <p className="mt-0.5 text-[11px] text-muted">
                        Nuevas experiencias de la comunidad
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={markActivityRead}
                        disabled={unreadActivityCount === 0}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40 dark:text-indigo-400"
                      >
                        <CheckCheck className="h-3 w-3" aria-hidden="true" />
                        Leídas
                      </button>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label="Cerrar actividad reciente"
                        className="rounded-md p-1 text-xs text-muted hover:bg-surface-muted hover:text-foreground"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  {notificationLoading ? (
                    <div className="space-y-2" aria-label="Cargando actividad">
                      <div className="h-14 animate-pulse rounded-xl bg-surface-muted" />
                      <div className="h-14 animate-pulse rounded-xl bg-surface-muted" />
                    </div>
                  ) : notificationError ? (
                    <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                      {notificationError}
                    </p>
                  ) : recentReviews.length === 0 ? (
                    <p className="text-xs text-muted py-4 text-center">
                      Aún no hay reseñas recientes. Cuando alguien comparta una
                      experiencia, aparecerá aquí.
                    </p>
                  ) : (
                    <ul className="max-h-80 space-y-2.5 overflow-y-auto">
                      {recentReviews.map((rev) => {
                        const author =
                          typeof rev.userId === "object"
                            ? rev.userId.nombre
                            : "Estudiante";
                        const teacher =
                          typeof rev.docenteId === "object"
                            ? rev.docenteId
                            : null;
                        const isUnread =
                          lastActivityRead !== null &&
                          new Date(rev.createdAt).getTime() >
                            new Date(lastActivityRead).getTime();
                        return (
                          <li
                            key={rev._id}
                            className={`rounded-xl border p-3 text-xs ${
                              isUnread
                                ? "border-indigo-200 bg-indigo-50/70 dark:border-indigo-900 dark:bg-indigo-950/40"
                                : "border-border bg-surface-muted/40"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-foreground">
                                {author} compartió una experiencia
                              </p>
                              {isUnread && (
                                <span className="shrink-0 rounded-full bg-indigo-600 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                                  Nueva
                                </span>
                              )}
                            </div>
                            <p className="mt-1 inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                              {rev.rating} de 5
                              {rev.curso ? ` · ${rev.curso}` : ""}
                            </p>
                            {teacher ? (
                              <Link
                                href={`/teachers/${teacher._id}`}
                                onClick={() => setNotifOpen(false)}
                                className="mt-1 block font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                              >
                                {teacher.nombre}
                              </Link>
                            ) : (
                              <p className="mt-1 font-semibold">Perfil docente actualizado</p>
                            )}
                            <p className="mt-1 flex items-center gap-1 text-[10px] text-muted">
                              <Clock3 className="h-3 w-3" aria-hidden="true" />
                              {new Date(rev.createdAt).toLocaleDateString("es-PE", {
                                day: "numeric",
                                month: "short",
                              })}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {user && (
              <Link
                href="/profile"
                className="hidden sm:flex items-center gap-2 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold hover:bg-surface-muted transition-colors"
              >
                <span className="h-6 w-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px]">
                  {user.nombre.slice(0, 2).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{user.nombre}</span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {(title || headerActions) && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                {title && (
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-sm text-muted mt-1">{subtitle}</p>
                )}
              </div>
              {headerActions && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {headerActions}
                </div>
              )}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
