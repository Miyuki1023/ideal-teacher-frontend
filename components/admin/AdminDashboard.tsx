"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { extractApiError } from "@/config/axios";
import { getAdminDashboard, updateUserRole } from "@/services/admin.service";
import {
  createTeacher,
  deleteTeacher,
  searchTeachers,
  updateTeacher,
  type UpsertTeacherPayload,
} from "@/services/teacher.service";
import { deleteReview, getRecentReviews } from "@/services/review.service";
import { useAuthStore } from "@/store/auth.store";
import { useToastStore } from "@/store/toast.store";
import type {
  Docente,
  DocentesStats,
  PaginatedDocentes,
  ReviewItem,
  UserProfile,
} from "@/types/api";
import type { AdminDashboardData, AdminUser } from "@/services/admin.service";

type AdminSection =
  | "overview"
  | "users"
  | "teachers"
  | "reports"
  | "reviews"
  | "settings";

type TeacherDraft = {
  nombre: string;
  carrera: string;
  nivel: string;
  universidades: string;
  cursos: string;
  biografia: string;
};

type ConfirmAction =
  | { kind: "role"; account: AdminUser; role: "student" | "admin" }
  | { kind: "review"; review: ReviewItem }
  | { kind: "teacher"; teacher: Docente };

const NAV_ITEMS: {
  id: AdminSection;
  label: string;
  icon: typeof Home;
}[] = [
  { id: "overview", label: "Inicio", icon: LayoutDashboard },
  { id: "users", label: "Usuarios", icon: Users },
  { id: "teachers", label: "Docentes", icon: GraduationCap },
  { id: "reports", label: "Reportes", icon: BarChart3 },
  { id: "reviews", label: "Comentarios", icon: MessageSquareText },
  { id: "settings", label: "Configuración", icon: Settings },
];

const SECTION_COPY: Record<
  AdminSection,
  { title: string; description: string }
> = {
  overview: {
    title: "Resumen de la plataforma",
    description:
      "Indicadores y actividad recientes calculados con datos de ProfeIdeal.",
  },
  users: {
    title: "Gestión de usuarios",
    description:
      "Consulta las cuentas recientes y administra sus permisos.",
  },
  teachers: {
    title: "Directorio de docentes",
    description:
      "Administra perfiles académicos publicados en el directorio.",
  },
  reports: {
    title: "Reportes y analítica",
    description:
      "Tendencias de reseñas, calificaciones y docentes con actividad.",
  },
  reviews: {
    title: "Moderación de comentarios",
    description:
      "Revisa las opiniones recientes y elimina contenido cuando sea necesario.",
  },
  settings: {
    title: "Configuración",
    description:
      "Información de la cuenta y criterios actualmente disponibles en la plataforma.",
  },
};

const EMPTY_TEACHER_DRAFT: TeacherDraft = {
  nombre: "",
  carrera: "",
  nivel: "",
  universidades: "",
  cursos: "",
  biografia: "",
};

const numberFormatter = new Intl.NumberFormat("es-PE");

function splitList(value: string) {
  return [...new Set(value.split(",").map((item) => item.trim()).filter(Boolean))];
}

function formatMonth(period: string) {
  const [year, month] = period.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return Number.isNaN(date.getTime())
    ? period
    : new Intl.DateTimeFormat("es-PE", {
        month: "short",
        year: "2-digit",
      }).format(date);
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Fecha no disponible"
    : new Intl.DateTimeFormat("es-PE", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

function getReviewAuthor(review: ReviewItem) {
  return typeof review.userId === "object" ? review.userId.nombre : "Usuario";
}

function getReviewTeacher(review: ReviewItem) {
  return typeof review.docenteId === "object"
    ? review.docenteId.nombre
    : "Docente";
}

function getInitials(user: UserProfile | null) {
  return (
    user?.nombre
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "AD"
  );
}

function parseTeacherDraft(draft: TeacherDraft): UpsertTeacherPayload {
  return {
    nombre: draft.nombre.trim(),
    carrera: draft.carrera.trim(),
    nivel: draft.nivel.trim(),
    universidades: splitList(draft.universidades),
    cursos: splitList(draft.cursos),
    biografia: draft.biografia.trim(),
  };
}

function SectionCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      {children}
    </section>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: number | string;
  detail: string;
  icon: typeof Home;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {typeof value === "number" ? numberFormatter.format(value) : value}
          </p>
        </div>
        <span className="rounded-xl bg-blue-50 p-2.5 text-blue-800">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

function PanelHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <div>
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {description && (
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-500 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
      <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">{placeholder}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
      />
    </label>
  );
}

function PageControls({
  page,
  totalPages,
  total,
  onChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onChange: (page: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
      <span>
        Página {page} de {totalPages} · {numberFormatter.format(total)} registros
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Anterior
        </button>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Siguiente
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const router = useRouter();
  const { user, token, hasHydrated, logout } = useAuthStore();
  const pushToast = useToastStore((state) => state.push);
  const [section, setSection] = useState<AdminSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [teacherFilters, setTeacherFilters] =
    useState<PaginatedDocentes["filters"] | null>(null);
  const [teacherPageData, setTeacherPageData] =
    useState<PaginatedDocentes | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [teacherError, setTeacherError] = useState<string | null>(null);
  const [teacherLoading, setTeacherLoading] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherPage, setTeacherPage] = useState(1);
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<
    "all" | "student" | "admin"
  >("all");
  const [userPage, setUserPage] = useState(1);
  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewPage, setReviewPage] = useState(1);
  const [teacherModal, setTeacherModal] = useState<{
    mode: "create" | "edit";
    teacher?: Docente;
  } | null>(null);
  const [teacherDraft, setTeacherDraft] =
    useState<TeacherDraft>(EMPTY_TEACHER_DRAFT);
  const [savingTeacher, setSavingTeacher] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setPageError(null);
    try {
      const [dashboardResponse, teacherResponse, reviewsResponse] =
        await Promise.all([
          getAdminDashboard(),
          searchTeachers({ page: 1, limit: 1 }),
          getRecentReviews(20),
        ]);
      setDashboard(dashboardResponse.data);
      setTeacherFilters(teacherResponse.data.filters);
      setReviews(reviewsResponse.data);
    } catch (requestError) {
      setPageError(
        extractApiError(
          requestError,
          "No se pudo cargar la información administrativa.",
        ),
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

  useEffect(() => {
    if (section !== "teachers" || !token || user?.role !== "admin") return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setTeacherLoading(true);
      setTeacherError(null);
      searchTeachers(
        {
          q: teacherSearch.trim() || undefined,
          page: teacherPage,
          limit: 10,
          sort: "nombre",
        },
        controller.signal,
      )
        .then((response) => setTeacherPageData(response.data))
        .catch((requestError) => {
          if (!controller.signal.aborted) {
            setTeacherError(
              extractApiError(
                requestError,
                "No se pudo cargar el directorio de docentes.",
              ),
            );
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setTeacherLoading(false);
        });
    }, 200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [section, teacherPage, teacherSearch, token, user?.role]);

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLocaleLowerCase();
    return (dashboard?.users ?? []).filter((account) => {
      const matchesQuery =
        !query ||
        account.nombre.toLocaleLowerCase().includes(query) ||
        account.email.toLocaleLowerCase().includes(query) ||
        account.carrera.toLocaleLowerCase().includes(query);
      return (
        matchesQuery &&
        (userRoleFilter === "all" || account.role === userRoleFilter)
      );
    });
  }, [dashboard?.users, userRoleFilter, userSearch]);

  const filteredReviews = useMemo(() => {
    const query = reviewSearch.trim().toLocaleLowerCase();
    return reviews.filter(
      (review) =>
        !query ||
        review.comentario.toLocaleLowerCase().includes(query) ||
        getReviewAuthor(review).toLocaleLowerCase().includes(query) ||
        getReviewTeacher(review).toLocaleLowerCase().includes(query),
    );
  }, [reviewSearch, reviews]);

  const userTotalPages = Math.max(1, Math.ceil(filteredUsers.length / 8));
  const pagedUsers = filteredUsers.slice((userPage - 1) * 8, userPage * 8);
  const reviewTotalPages = Math.max(1, Math.ceil(filteredReviews.length / 6));
  const pagedReviews = filteredReviews.slice(
    (reviewPage - 1) * 6,
    reviewPage * 6,
  );

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const openTeacherEditor = (teacher?: Docente) => {
    setTeacherDraft(
      teacher
        ? {
            nombre: teacher.nombre,
            carrera: teacher.carrera,
            nivel: teacher.nivel,
            universidades: teacher.universidades.join(", "),
            cursos: teacher.cursos.join(", "),
            biografia: teacher.biografia ?? "",
          }
        : EMPTY_TEACHER_DRAFT,
    );
    setTeacherModal(teacher ? { mode: "edit", teacher } : { mode: "create" });
  };

  const handleTeacherSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = parseTeacherDraft(teacherDraft);
    setSavingTeacher(true);
    try {
      if (teacherModal?.mode === "edit" && teacherModal.teacher) {
        await updateTeacher(teacherModal.teacher._id, payload);
        pushToast({ variant: "success", title: "Docente actualizado" });
      } else {
        await createTeacher(payload);
        pushToast({ variant: "success", title: "Docente creado" });
        setTeacherPage(1);
      }
      setTeacherModal(null);
      await loadDashboard();
      if (section === "teachers") {
        const response = await searchTeachers({
          q: teacherSearch.trim() || undefined,
          page: teacherPage,
          limit: 10,
          sort: "nombre",
        });
        setTeacherPageData(response.data);
      }
    } catch (requestError) {
      pushToast({
        variant: "error",
        title: "No se pudo guardar el docente",
        description: extractApiError(requestError),
      });
    } finally {
      setSavingTeacher(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setConfirmLoading(true);
    try {
      if (confirmAction.kind === "role") {
        await updateUserRole(confirmAction.account.id, confirmAction.role);
        pushToast({ variant: "success", title: "Permisos actualizados" });
      } else if (confirmAction.kind === "review") {
        await deleteReview(confirmAction.review._id);
        pushToast({ variant: "success", title: "Comentario eliminado" });
      } else {
        await deleteTeacher(confirmAction.teacher._id);
        pushToast({ variant: "success", title: "Docente eliminado" });
      }
      setConfirmAction(null);
      await loadDashboard();
      if (section === "teachers") {
        const response = await searchTeachers({
          q: teacherSearch.trim() || undefined,
          page: teacherPage,
          limit: 10,
          sort: "nombre",
        });
        setTeacherPageData(response.data);
      }
    } catch (requestError) {
      pushToast({
        variant: "error",
        title: "No se pudo completar la acción",
        description: extractApiError(requestError),
      });
    } finally {
      setConfirmLoading(false);
    }
  };

  if (!hasHydrated || !token || user?.role !== "admin") {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto h-64 max-w-5xl animate-pulse rounded-2xl bg-slate-200" />
      </main>
    );
  }

  const sectionCopy = SECTION_COPY[section];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Cerrar navegación"
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#203b82] text-white shadow-xl transition-transform lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-semibold tracking-tight">ProfeIdeal</p>
              <p className="text-xs text-blue-100/75">Panel administrativo</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-lg p-2 text-blue-100 hover:bg-white/10 lg:hidden"
            aria-label="Cerrar menú"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navegación administrativa" className="flex-1 space-y-1 px-3 py-5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-100/60">
            Administración
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                type="button"
                key={item.id}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  active
                    ? "bg-white text-[#203b82] shadow-sm"
                    : "text-blue-50/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex min-w-0 items-center gap-3 rounded-xl bg-white/8 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#203b82]">
              {getInitials(user)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {user?.nombre ?? "Administrador"}
              </span>
              <span className="block truncate text-[11px] text-blue-100/70">
                {user?.email}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-blue-50/85 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Abrir navegación"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="hidden items-center gap-2 text-sm text-slate-400 sm:flex">
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>/</span>
              <span className="truncate font-medium text-slate-700">
                {sectionCopy.title}
              </span>
            </div>
            <span className="truncate text-sm font-semibold text-slate-800 sm:hidden">
              {sectionCopy.title}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 md:inline-flex">
              <ShieldCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Acceso administrador
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#203b82] text-xs font-bold text-white">
              {getInitials(user)}
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-800">
                ProfeIdeal · Administración
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                {sectionCopy.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
                {sectionCopy.description}
              </p>
            </div>
            {section === "teachers" && (
              <button
                type="button"
                onClick={() => openTeacherEditor()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#203b82] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#172e69]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Agregar docente
              </button>
            )}
          </div>

          {pageError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <span>{pageError}</span>
              <button
                type="button"
                onClick={() => void loadDashboard()}
                className="font-semibold underline underline-offset-2"
              >
                Reintentar
              </button>
            </div>
          )}

          {loading && !dashboard ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-32 animate-pulse rounded-2xl bg-white shadow-sm"
                />
              ))}
            </div>
          ) : dashboard ? (
            <>
              {section === "overview" && (
                <OverviewSection
                  dashboard={dashboard}
                  reviews={reviews}
                  universityCount={teacherFilters?.universidades.length ?? 0}
                  onGoToReviews={() => setSection("reviews")}
                />
              )}
              {section === "users" && (
                <UsersSection
                  users={dashboard.users}
                  search={userSearch}
                  onSearch={(value) => {
                    setUserSearch(value);
                    setUserPage(1);
                  }}
                  roleFilter={userRoleFilter}
                  onRoleFilterChange={(value) => {
                    setUserRoleFilter(value);
                    setUserPage(1);
                  }}
                  page={userPage}
                  totalPages={userTotalPages}
                  filteredUsers={filteredUsers}
                  pagedUsers={pagedUsers}
                  currentUserId={user.id}
                  onPageChange={setUserPage}
                  onRoleChange={(account, role) =>
                    setConfirmAction({ kind: "role", account, role })
                  }
                />
              )}
              {section === "teachers" && (
                <TeachersSection
                  data={teacherPageData}
                  loading={teacherLoading}
                  error={teacherError}
                  search={teacherSearch}
                  onSearch={(value) => {
                    setTeacherSearch(value);
                    setTeacherPage(1);
                  }}
                  page={teacherPage}
                  onPageChange={setTeacherPage}
                  onEdit={openTeacherEditor}
                  onDelete={(teacher) =>
                    setConfirmAction({ kind: "teacher", teacher })
                  }
                />
              )}
              {section === "reports" && <ReportsSection stats={dashboard.stats} />}
              {section === "reviews" && (
                <ReviewsSection
                  reviews={reviews}
                  search={reviewSearch}
                  onSearch={(value) => {
                    setReviewSearch(value);
                    setReviewPage(1);
                  }}
                  page={reviewPage}
                  totalPages={reviewTotalPages}
                  filteredReviews={filteredReviews}
                  pagedReviews={pagedReviews}
                  onPageChange={setReviewPage}
                  onDelete={(review) =>
                    setConfirmAction({ kind: "review", review })
                  }
                />
              )}
              {section === "settings" && (
                <SettingsSection user={user} />
              )}
            </>
          ) : (
            !pageError && (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No hay datos administrativos disponibles.
              </div>
            )
          )}
        </main>
      </div>

      <Modal
        open={Boolean(teacherModal)}
        onClose={() => {
          if (!savingTeacher) setTeacherModal(null);
        }}
        title={
          teacherModal?.mode === "edit"
            ? "Editar docente"
            : "Agregar docente"
        }
        description="Los cambios se guardarán en el directorio de la plataforma."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleTeacherSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Nombre completo"
              value={teacherDraft.nombre}
              onChange={(value) =>
                setTeacherDraft((draft) => ({ ...draft, nombre: value }))
              }
              required
            />
            <FormField
              label="Carrera"
              value={teacherDraft.carrera}
              onChange={(value) =>
                setTeacherDraft((draft) => ({ ...draft, carrera: value }))
              }
              required
            />
            <FormField
              label="Nivel"
              value={teacherDraft.nivel}
              onChange={(value) =>
                setTeacherDraft((draft) => ({ ...draft, nivel: value }))
              }
              required
            />
            <FormField
              label="Universidades"
              hint="Separadas por coma"
              value={teacherDraft.universidades}
              onChange={(value) =>
                setTeacherDraft((draft) => ({
                  ...draft,
                  universidades: value,
                }))
              }
            />
            <FormField
              label="Cursos"
              hint="Separados por coma"
              value={teacherDraft.cursos}
              onChange={(value) =>
                setTeacherDraft((draft) => ({ ...draft, cursos: value }))
              }
            />
          </div>
          <label className="block text-sm font-medium text-slate-700">
            Biografía
            <textarea
              value={teacherDraft.biografia}
              onChange={(event) =>
                setTeacherDraft((draft) => ({
                  ...draft,
                  biografia: event.target.value,
                }))
              }
              maxLength={600}
              rows={4}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setTeacherModal(null)}
              disabled={savingTeacher}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={
                savingTeacher ||
                !teacherDraft.nombre.trim() ||
                !teacherDraft.carrera.trim() ||
                !teacherDraft.nivel.trim()
              }
              className="rounded-xl bg-[#203b82] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172e69] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingTeacher ? "Guardando..." : "Guardar docente"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => {
          if (!confirmLoading) setConfirmAction(null);
        }}
        onConfirm={handleConfirmAction}
        title={
          confirmAction?.kind === "role"
            ? "Confirmar cambio de permisos"
            : confirmAction?.kind === "teacher"
              ? "Eliminar docente"
              : "Eliminar comentario"
        }
        description={
          confirmAction?.kind === "role"
            ? `¿Cambiar el rol de ${confirmAction.account.nombre} a ${
                confirmAction.role === "admin" ? "Administrador" : "Estudiante"
              }? El cambio se aplicará a sus próximos accesos.`
            : confirmAction?.kind === "teacher"
              ? `¿Eliminar el perfil de ${confirmAction.teacher.nombre}? La acción también puede eliminar sus reseñas y favoritos asociados.`
              : confirmAction
                ? `¿Eliminar permanentemente el comentario de ${getReviewAuthor(
                    confirmAction.review,
                  )} sobre ${getReviewTeacher(confirmAction.review)}?`
                : ""
        }
        confirmLabel={
          confirmAction?.kind === "role"
            ? "Cambiar permisos"
            : "Eliminar"
        }
        loading={confirmLoading}
      />
    </div>
  );
}

function OverviewSection({
  dashboard,
  reviews,
  universityCount,
  onGoToReviews,
}: {
  dashboard: AdminDashboardData;
  reviews: ReviewItem[];
  universityCount: number;
  onGoToReviews: () => void;
}) {
  const { summary } = dashboard.stats;
  const recentReviews = reviews.slice(0, 5);
  const activeTeachers = dashboard.stats.topDocentes.filter(
    (teacher) => teacher.totalReviews > 0,
  );

  return (
    <div className="space-y-5">
      <section
        aria-label="Indicadores de la plataforma"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          label="Usuarios registrados"
          value={summary.totalUsers}
          detail="Perfiles existentes en la base de datos"
          icon={Users}
        />
        <MetricCard
          label="Docentes"
          value={summary.totalDocentes}
          detail="Perfiles publicados en el directorio"
          icon={GraduationCap}
        />
        <MetricCard
          label="Universidades"
          value={universityCount}
          detail="Instituciones asociadas a docentes"
          icon={Building2}
        />
        <MetricCard
          label="Reseñas"
          value={summary.totalReviews}
          detail={`Promedio general: ${summary.averageRating.toFixed(1)} / 5`}
          icon={MessageSquareText}
        />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <SectionCard>
          <PanelHeading
            title="Actividad de reseñas"
            description="Publicaciones por mes, últimos 12 meses con actividad."
          />
          <div className="p-5">
            {dashboard.stats.reviewsTimeline.length ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dashboard.stats.reviewsTimeline}
                    margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
                  >
                    <CartesianGrid stroke="#e9eef5" strokeDasharray="4 4" vertical={false} />
                    <XAxis
                      dataKey="period"
                      tickFormatter={formatMonth}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 11 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 11 }}
                    />
                    <Tooltip
                      labelFormatter={(label) => formatMonth(String(label))}
                      formatter={(value) => [value, "Reseñas"]}
                    />
                    <Bar dataKey="count" fill="#2f4d9a" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={BarChart3}
                title="Aún no hay actividad"
                description="La evolución aparecerá cuando se publiquen reseñas."
              />
            )}
          </div>
        </SectionCard>

        <SectionCard>
          <PanelHeading
            title="Distribución de calificaciones"
            description="Cantidad real de reseñas por puntuación."
          />
          <div className="p-5">
            {summary.totalReviews > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dashboard.stats.ratingDistribution}
                    layout="vertical"
                    margin={{ top: 4, right: 16, bottom: 4, left: 0 }}
                  >
                    <CartesianGrid stroke="#e9eef5" strokeDasharray="4 4" horizontal={false} />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={44}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 11 }}
                    />
                    <Tooltip formatter={(value) => [value, "Reseñas"]} />
                    <Bar dataKey="count" fill="#5b7bd5" radius={[0, 5, 5, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={Star}
                title="Sin calificaciones todavía"
                description="Las puntuaciones se mostrarán al recibir reseñas."
              />
            )}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <SectionCard>
          <PanelHeading
            title="Docentes con reseñas"
            description="Ordenados por valoración y volumen de reseñas."
          />
          {activeTeachers.length ? (
            <ol className="divide-y divide-slate-100">
              {activeTeachers.map((teacher, index) => (
                <li
                  key={teacher._id}
                  className="flex items-center gap-3 px-5 py-3.5"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-800">
                      {teacher.nombre}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {teacher.carrera}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    {teacher.ratingPromedio.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-500">
                    {teacher.totalReviews} reseñas
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState
              icon={GraduationCap}
              title="Sin docentes reseñados"
              description="No hay suficientes datos para mostrar un ranking."
            />
          )}
        </SectionCard>

        <SectionCard>
          <PanelHeading
            title="Comentarios recientes"
            description="Actividad más reciente guardada en la plataforma."
            action={
              reviews.length > 0 ? (
                <button
                  type="button"
                  onClick={onGoToReviews}
                  className="text-xs font-semibold text-blue-800 hover:underline"
                >
                  Ver comentarios
                </button>
              ) : undefined
            }
          />
          {recentReviews.length ? (
            <div className="divide-y divide-slate-100">
              {recentReviews.map((review) => (
                <article key={review._id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800">
                      {getReviewAuthor(review)}
                      <span className="font-normal text-slate-500"> · sobre </span>
                      {getReviewTeacher(review)}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      {review.rating}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {review.comentario}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    {formatDate(review.createdAt)}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Clock3}
              title="Sin actividad reciente"
              description="Las reseñas nuevas aparecerán en este resumen."
            />
          )}
        </SectionCard>
      </div>
    </div>
  );
}

function UsersSection({
  users,
  search,
  onSearch,
  roleFilter,
  onRoleFilterChange,
  page,
  totalPages,
  filteredUsers,
  pagedUsers,
  currentUserId,
  onPageChange,
  onRoleChange,
}: {
  users: AdminUser[];
  search: string;
  onSearch: (value: string) => void;
  roleFilter: "all" | "student" | "admin";
  onRoleFilterChange: (value: "all" | "student" | "admin") => void;
  page: number;
  totalPages: number;
  filteredUsers: AdminUser[];
  pagedUsers: AdminUser[];
  currentUserId: string;
  onPageChange: (page: number) => void;
  onRoleChange: (account: AdminUser, role: "student" | "admin") => void;
}) {
  return (
    <SectionCard>
      <PanelHeading
        title="Cuentas registradas"
        description={`Mostrando hasta ${users.length} cuentas recientes; busca por nombre, correo o carrera.`}
        action={<span className="text-xs text-slate-500">{filteredUsers.length} resultados</span>}
      />
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
        <SearchField
          value={search}
          onChange={onSearch}
          placeholder="Buscar usuario..."
        />
        <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
          Rol
          <select
            value={roleFilter}
            onChange={(event) =>
              onRoleFilterChange(
                event.target.value as "all" | "student" | "admin",
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="all">Todos</option>
            <option value="student">Estudiante</option>
            <option value="admin">Administrador</option>
          </select>
        </label>
      </div>
      {pagedUsers.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[690px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Usuario</th>
                <th className="px-5 py-3 font-semibold">Carrera</th>
                <th className="px-5 py-3 font-semibold">Actividad</th>
                <th className="px-5 py-3 font-semibold">Permiso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedUsers.map((account) => (
                <tr key={account.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-900">{account.nombre}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{account.email}</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {account.carrera || "—"}
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-600">
                    {account.stats.reviewsCount} reseñas ·{" "}
                    {account.stats.favoritesCount} favoritos
                  </td>
                  <td className="px-5 py-4">
                    <select
                      aria-label={`Rol de ${account.nombre}`}
                      value={account.role}
                      disabled={account.id === currentUserId}
                      onChange={(event) =>
                        onRoleChange(
                          account,
                          event.target.value as "student" | "admin",
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 disabled:bg-slate-100 disabled:text-slate-500"
                    >
                      <option value="student">Estudiante</option>
                      <option value="admin">Administrador</option>
                    </select>
                    {account.id === currentUserId && (
                      <span className="ml-2 text-[10px] text-slate-400">
                        Cuenta actual
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title={users.length ? "No hay coincidencias" : "No hay usuarios registrados"}
          description={
            users.length
              ? "Prueba con otro término o filtro."
              : "Las cuentas nuevas aparecerán aquí."
          }
        />
      )}
      {filteredUsers.length > 8 && (
        <PageControls
          page={page}
          totalPages={totalPages}
          total={filteredUsers.length}
          onChange={onPageChange}
        />
      )}
      {users.length === 100 && (
        <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          El servicio entrega las 100 cuentas más recientes; la búsqueda se aplica a esta lista.
        </p>
      )}
    </SectionCard>
  );
}

function TeachersSection({
  data,
  loading,
  error,
  search,
  onSearch,
  page,
  onPageChange,
  onEdit,
  onDelete,
}: {
  data: PaginatedDocentes | null;
  loading: boolean;
  error: string | null;
  search: string;
  onSearch: (value: string) => void;
  page: number;
  onPageChange: (page: number) => void;
  onEdit: (teacher: Docente) => void;
  onDelete: (teacher: Docente) => void;
}) {
  return (
    <SectionCard>
      <PanelHeading
        title="Directorio de docentes"
        description="Los cambios se guardan en el mismo directorio que consultan los estudiantes."
        action={
          <span className="text-xs text-slate-500">
            {data ? `${numberFormatter.format(data.total)} docentes` : "Cargando…"}
          </span>
        }
      />
      <div className="border-b border-slate-100 p-4">
        <SearchField
          value={search}
          onChange={onSearch}
          placeholder="Buscar nombre, carrera, curso..."
        />
      </div>
      {error && (
        <p role="alert" className="m-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      {loading && !data ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-12 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      ) : data?.items.length ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Docente</th>
                  <th className="px-5 py-3 font-semibold">Instituciones</th>
                  <th className="px-5 py-3 font-semibold">Cursos</th>
                  <th className="px-5 py-3 font-semibold">Valoración</th>
                  <th className="px-5 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((teacher) => (
                  <tr key={teacher._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">{teacher.nombre}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {teacher.carrera} · {teacher.nivel}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {teacher.universidades.length
                        ? teacher.universidades.join(", ")
                        : "Sin institución"}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {teacher.cursos.length
                        ? teacher.cursos.join(", ")
                        : "Sin cursos"}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        {teacher.ratingPromedio.toFixed(1)}
                      </span>
                      <span className="ml-1 text-xs text-slate-500">
                        ({teacher.totalReviews})
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Editar ${teacher.nombre}`}
                          onClick={() => onEdit(teacher)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-800"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Eliminar ${teacher.nombre}`}
                          onClick={() => onDelete(teacher)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.totalPages > 1 && (
            <PageControls
              page={page}
              totalPages={data.totalPages}
              total={data.total}
              onChange={onPageChange}
            />
          )}
        </>
      ) : (
        <EmptyState
          icon={GraduationCap}
          title={search ? "No hay docentes coincidentes" : "No hay docentes"}
          description={
            search
              ? "Cambia el término de búsqueda e inténtalo de nuevo."
              : "Agrega un perfil para que aparezca en el directorio."
          }
        />
      )}
    </SectionCard>
  );
}

function ReportsSection({ stats }: { stats: DocentesStats }) {
  const reviewedTeachers = stats.topDocentes.filter(
    (teacher) => teacher.totalReviews > 0,
  );
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Reseñas"
          value={stats.summary.totalReviews}
          detail="Total publicado"
          icon={MessageSquareText}
        />
        <MetricCard
          label="Valoración promedio"
          value={`${stats.summary.averageRating.toFixed(1)} / 5`}
          detail="Promedio de reseñas registradas"
          icon={Star}
        />
        <MetricCard
          label="Usuarios"
          value={stats.summary.totalUsers}
          detail="Perfiles en la plataforma"
          icon={Users}
        />
        <MetricCard
          label="Favoritos"
          value={stats.summary.totalFavorites}
          detail="Relaciones guardadas"
          icon={BookOpen}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard>
          <PanelHeading
            title="Reseñas por mes"
            description="Conteo de registros reales en los últimos 12 meses."
          />
          <div className="p-5">
            {stats.reviewsTimeline.length ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.reviewsTimeline}>
                    <CartesianGrid stroke="#e9eef5" strokeDasharray="4 4" vertical={false} />
                    <XAxis
                      dataKey="period"
                      tickFormatter={formatMonth}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip
                      labelFormatter={(label) => formatMonth(String(label))}
                      formatter={(value) => [value, "Reseñas"]}
                    />
                    <Bar dataKey="count" fill="#2f4d9a" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={BarChart3}
                title="Sin datos para graficar"
                description="Aún no hay reseñas en el periodo consultado."
              />
            )}
          </div>
        </SectionCard>

        <SectionCard>
          <PanelHeading
            title="Calificaciones"
            description="Distribución según las puntuaciones de reseñas."
          />
          <div className="p-5">
            {stats.summary.totalReviews ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.ratingDistribution}
                    layout="vertical"
                    margin={{ left: 0, right: 16 }}
                  >
                    <CartesianGrid stroke="#e9eef5" strokeDasharray="4 4" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="label" width={48} tickLine={false} axisLine={false} />
                    <Tooltip formatter={(value) => [value, "Reseñas"]} />
                    <Bar dataKey="count" fill="#5b7bd5" radius={[0, 5, 5, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={Star}
                title="Sin calificaciones"
                description="La distribución se calculará al publicarse reseñas."
              />
            )}
          </div>
        </SectionCard>
      </div>

      <SectionCard>
        <PanelHeading
          title="Docentes con más reseñas"
          description="Ranking basado en valoraciones y reseñas existentes."
        />
        {reviewedTeachers.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Docente</th>
                  <th className="px-5 py-3 font-medium">Carrera</th>
                  <th className="px-5 py-3 font-medium">Reseñas</th>
                  <th className="px-5 py-3 font-medium">Promedio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reviewedTeachers.map((teacher) => (
                  <tr key={teacher._id}>
                    <td className="px-5 py-3 font-medium text-slate-800">
                      {teacher.nombre}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{teacher.carrera}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {teacher.totalReviews}
                    </td>
                    <td className="px-5 py-3 font-semibold text-amber-700">
                      {teacher.ratingPromedio.toFixed(1)} / 5
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={GraduationCap}
            title="Sin docentes reseñados"
            description="El ranking aparecerá cuando existan reseñas publicadas."
          />
        )}
      </SectionCard>
    </div>
  );
}

function ReviewsSection({
  reviews,
  search,
  onSearch,
  page,
  totalPages,
  filteredReviews,
  pagedReviews,
  onPageChange,
  onDelete,
}: {
  reviews: ReviewItem[];
  search: string;
  onSearch: (value: string) => void;
  page: number;
  totalPages: number;
  filteredReviews: ReviewItem[];
  pagedReviews: ReviewItem[];
  onPageChange: (page: number) => void;
  onDelete: (review: ReviewItem) => void;
}) {
  return (
    <SectionCard>
      <PanelHeading
        title="Reseñas recientes"
        description="La base de datos no registra estados de aprobación o reportes; aquí se muestran las últimas 20 opiniones."
        action={<span className="text-xs text-slate-500">{filteredReviews.length} resultados</span>}
      />
      <div className="border-b border-slate-100 p-4">
        <SearchField
          value={search}
          onChange={onSearch}
          placeholder="Buscar comentario, estudiante o docente..."
        />
      </div>
      {pagedReviews.length ? (
        <div className="divide-y divide-slate-100">
          {pagedReviews.map((review) => (
            <article
              key={review._id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-slate-900">
                    {getReviewAuthor(review)}
                  </span>
                  <span className="text-slate-400">sobre</span>
                  <span className="font-medium text-slate-700">
                    {getReviewTeacher(review)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                    <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                    {review.rating}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {review.comentario}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  {formatDate(review.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDelete(review)}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Eliminar
              </button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={MessageSquareText}
          title={reviews.length ? "No hay coincidencias" : "No hay reseñas"}
          description={
            reviews.length
              ? "Prueba con otro término."
              : "Las nuevas opiniones aparecerán para moderación."
          }
        />
      )}
      {filteredReviews.length > 6 && (
        <PageControls
          page={page}
          totalPages={totalPages}
          total={filteredReviews.length}
          onChange={onPageChange}
        />
      )}
    </SectionCard>
  );
}

function SettingsSection({ user }: { user: UserProfile | null }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <SectionCard>
        <PanelHeading
          title="Cuenta administradora"
          description="Identidad y permisos de la sesión actual."
        />
        <dl className="divide-y divide-slate-100 px-5">
          <SettingsRow label="Nombre" value={user?.nombre ?? "—"} />
          <SettingsRow label="Correo" value={user?.email ?? "—"} />
          <SettingsRow label="Rol" value="Administrador" />
        </dl>
      </SectionCard>
      <SectionCard>
        <PanelHeading
          title="Criterios de evaluación"
          description="Criterios que ya utiliza el sistema en las reseñas."
        />
        <div className="space-y-3 p-5">
          {[
            ["Puntualidad", "Valoración sobre organización y puntualidad."],
            ["Exigencia", "Percepción del nivel de exigencia del curso."],
            ["Motivación", "Percepción de apoyo y motivación docente."],
          ].map(([label, description]) => (
            <div
              key={label}
              className="flex items-start gap-3 rounded-xl border border-slate-100 p-3"
            >
              <span className="mt-0.5 rounded-lg bg-blue-50 p-2 text-blue-800">
                <Star className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-800">
                  {label}
                </span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  {description}
                </span>
              </span>
            </div>
          ))}
          <div className="flex gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-xs leading-relaxed text-blue-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            La configuración global, estados de cuenta y flujo de reportes no están modelados en la base de datos actual; por eso esta vista no ofrece controles ficticios para modificarlos.
          </div>
        </div>
      </SectionCard>
    </div>
  );
}

function SettingsRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  required = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      <span className="flex flex-wrap items-baseline justify-between gap-2">
        <span>
          {label}
          {required && <span className="text-rose-600"> *</span>}
        </span>
        {hint && <span className="text-[11px] font-normal text-slate-400">{hint}</span>}
      </span>
      <input
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}
