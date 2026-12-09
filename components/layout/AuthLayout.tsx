"use client";

import Link from "next/link";
import { ArrowLeft, GraduationCap, ShieldCheck, Sparkles, Star } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background text-foreground">
      {/* Left Brand Panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-slate-950 text-white p-12 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.28),transparent_55%)]"
        />
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 font-bold text-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>Ideal Teacher</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <h2 className="text-3xl font-bold leading-tight tracking-tight">
            Decisiones académicas respaldadas por experiencias reales.
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Consulta métricas objetivas de puntualidad, exigencia y motivación,
            guarda a tus docentes favoritos y comparte reseñas verificadas con la
            comunidad estudiantil.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-slate-200">
            <li className="flex items-center gap-3">
              <Star className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>Calificaciones calculadas directamente desde reseñas reales</span>
            </li>
            <li className="flex items-center gap-3">
              <Sparkles className="h-4 w-4 text-indigo-400 shrink-0" aria-hidden="true" />
              <span>Analítica interactiva por carrera, nivel y periodo</span>
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Sesiones protegidas con Supabase Auth y recuperación vía SMTP</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} Ideal Teacher · Plataforma Educativa
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-col justify-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-md mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Volver al inicio
          </Link>

          <div className="mb-7">
            <div className="flex lg:hidden items-center gap-2.5 mb-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-bold text-lg">Ideal Teacher</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-muted mt-1.5">{subtitle}</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7 shadow-xs">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
