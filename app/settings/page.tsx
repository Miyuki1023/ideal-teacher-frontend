"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Moon, Sun } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuthStore } from "@/store/auth.store";
import { useToastStore } from "@/store/toast.store";

type Theme = "light" | "dark";
type NotificationPreferences = {
  reviewUpdates: boolean;
  productUpdates: boolean;
};

const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  reviewUpdates: true,
  productUpdates: false,
};

export default function SettingsPage() {
  const router = useRouter();
  const { user, token, hasHydrated } = useAuthStore();
  const pushToast = useToastStore((state) => state.push);
  const [theme, setTheme] = useState<Theme>("light");
  const [notifications, setNotifications] =
    useState<NotificationPreferences>(DEFAULT_NOTIFICATIONS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!token) {
      router.replace("/login");
      return;
    }

    const storedTheme = window.localStorage.getItem("ideal-teacher-theme");
    const nextTheme: Theme =
      storedTheme === "dark" ||
      (storedTheme === null &&
        document.documentElement.classList.contains("dark"))
        ? "dark"
        : "light";
    setTheme(nextTheme);

    const storedNotifications = window.localStorage.getItem(
      "ideal-teacher-notifications",
    );
    if (storedNotifications) {
      try {
        const parsed = JSON.parse(storedNotifications) as Partial<NotificationPreferences>;
        setNotifications({
          reviewUpdates: parsed.reviewUpdates ?? DEFAULT_NOTIFICATIONS.reviewUpdates,
          productUpdates: parsed.productUpdates ?? DEFAULT_NOTIFICATIONS.productUpdates,
        });
      } catch {
        window.localStorage.removeItem("ideal-teacher-notifications");
      }
    }
    setReady(true);
  }, [hasHydrated, router, token]);

  const saveTheme = (nextTheme: Theme) => {
    setTheme(nextTheme);
    window.localStorage.setItem("ideal-teacher-theme", nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  };

  const toggleNotification = (key: keyof NotificationPreferences) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    window.localStorage.setItem(
      "ideal-teacher-notifications",
      JSON.stringify(next),
    );
    pushToast({
      variant: "success",
      title: "Preferencias guardadas en este dispositivo",
    });
  };

  if (!hasHydrated || !token || !ready) {
    return (
      <div className="min-h-screen bg-background p-6">
        <Skeleton className="mx-auto h-72 w-full max-w-3xl" />
      </div>
    );
  }

  return (
    <AppShell
      title="Configuración"
      subtitle="Personaliza la experiencia de Ideal Teacher en este dispositivo."
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              {theme === "dark" ? (
                <Moon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Sun className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 className="font-semibold">Apariencia</h2>
              <p className="text-sm text-muted">
                El tema se guarda localmente y se aplica a todas las páginas.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(["light", "dark"] as const).map((choice) => (
              <button
                type="button"
                key={choice}
                onClick={() => saveTheme(choice)}
                aria-pressed={theme === choice}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  theme === choice
                    ? "border-indigo-500 bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200"
                    : "border-border hover:bg-surface-muted"
                }`}
              >
                <span className="font-medium">
                  {choice === "light" ? "Modo claro" : "Modo oscuro"}
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {choice === "light"
                    ? "Interfaz luminosa para el día."
                    : "Reduce el brillo en ambientes oscuros."}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-950 dark:text-amber-300">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold">Notificaciones</h2>
              <p className="text-sm text-muted">
                Preferencias guardadas solo en este navegador.
              </p>
            </div>
          </div>
          <div className="divide-y divide-border">
            {[
              {
                key: "reviewUpdates" as const,
                label: "Nuevas reseñas y actividad docente",
                description: "Avisos sobre la actividad reciente de docentes guardados.",
              },
              {
                key: "productUpdates" as const,
                label: "Novedades de la plataforma",
                description: "Información sobre nuevas funciones de Ideal Teacher.",
              },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="mt-1 text-xs text-muted">{item.description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={notifications[item.key]}
                  aria-label={item.label}
                  onClick={() => toggleNotification(item.key)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    notifications[item.key] ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      notifications[item.key] ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
          <h2 className="font-semibold">Cuenta activa</h2>
          <p className="mt-1 text-sm text-muted">
            Sesión iniciada como {user?.email ?? "usuario"}
          </p>
          <p className="mt-3 text-xs text-muted">
            Para actualizar tus datos personales o contraseña, visita{" "}
            <button
              type="button"
              onClick={() => router.push("/profile")}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Mi perfil
            </button>
            .
          </p>
        </section>
      </div>
    </AppShell>
  );
}
