"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  GitCompareArrows,
  Heart,
  MessageSquareText,
  Star,
} from "lucide-react";
import { TeacherAvatar } from "@/components/ui/TeacherAvatar";
import type { Docente } from "@/types/api";

interface TeacherCardProps {
  teacher: Docente;
  isFavorite?: boolean;
  onToggleFavorite?: (docenteId: string) => void;
  togglingFavorite?: boolean;
}

export function TeacherCard({
  teacher,
  isFavorite = false,
  onToggleFavorite,
  togglingFavorite = false,
}: TeacherCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <TeacherAvatar name={teacher.nombre} src={teacher.foto} size="md" />
            <div className="min-w-0">
              <Link
                href={`/teachers/${teacher._id}`}
                className="text-base font-semibold text-foreground hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-1"
              >
                {teacher.nombre}
              </Link>
              <p className="text-xs text-muted truncate mt-0.5">
                {teacher.carrera}
              </p>
            </div>
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              disabled={togglingFavorite}
              onClick={() => onToggleFavorite(teacher._id)}
              aria-label={
                isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"
              }
              aria-pressed={isFavorite}
              className={`rounded-xl p-2 border transition-colors shrink-0 ${
                isFavorite
                  ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-400"
                  : "border-border text-muted hover:text-rose-600 hover:bg-surface-muted"
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-medium text-foreground">
            {teacher.nivel}
          </span>
          {teacher.universidades.slice(0, 2).map((uni) => (
            <span
              key={uni}
              className="inline-flex items-center rounded-lg border border-border px-2.5 py-1 text-xs text-muted"
            >
              {uni}
            </span>
          ))}
        </div>

        {teacher.cursos.length > 0 && (
          <p className="mt-3 text-xs text-muted line-clamp-2">
            <span className="font-medium text-foreground">Cursos:</span>{" "}
            {teacher.cursos.join(" · ")}
          </p>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
            <Star
              className="h-4 w-4 fill-amber-400 text-amber-400"
              aria-hidden="true"
            />
            {teacher.totalReviews > 0
              ? teacher.ratingPromedio.toFixed(1)
              : "Nuevo"}
          </span>
          <span className="inline-flex items-center gap-1 text-muted tabular-nums">
            <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
            {teacher.totalReviews}{" "}
            {teacher.totalReviews === 1 ? "reseña" : "reseñas"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/compare?ids=${encodeURIComponent(teacher._id)}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
            Comparar
          </Link>
          <Link
            href={`/teachers/${teacher._id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Ver perfil
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
