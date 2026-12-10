"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ExternalLink,
  GitCompareArrows,
  Plus,
  Star,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { TeacherAvatar } from "@/components/ui/TeacherAvatar";
import { extractApiError } from "@/config/axios";
import { getTeacherById, searchTeachers } from "@/services/teacher.service";
import type { Docente } from "@/types/api";
import { getTeacherLinkLabel } from "@/utils/teacher-links";

const MAX_COMPARE = 4;

function ComparePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idParam = searchParams.get("ids") ?? "";
  const [selection, setSelection] = useState<string[]>(() =>
    [...new Set(idParam.split(",").filter(Boolean))].slice(0, MAX_COMPARE),
  );
  const [slotCount, setSlotCount] = useState(() =>
    Math.max(
      2,
      Math.min(MAX_COMPARE, new Set(idParam.split(",").filter(Boolean)).size),
    ),
  );
  const lastWrittenIds = useRef(idParam);
  const [available, setAvailable] = useState<Docente[]>([]);
  const [teachers, setTeachers] = useState<Docente[]>([]);
  const [loadingAvailable, setLoadingAvailable] = useState(true);
  const [loadingSelected, setLoadingSelected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (idParam === lastWrittenIds.current) return;
    const ids = [...new Set(idParam.split(",").filter(Boolean))].slice(
      0,
      MAX_COMPARE,
    );
    setSelection(ids);
    setSlotCount(Math.max(2, ids.length));
    lastWrittenIds.current = idParam;
  }, [idParam]);

  useEffect(() => {
    const controller = new AbortController();
    setLoadingAvailable(true);
    searchTeachers({ limit: 50, sort: "rating" }, controller.signal)
      .then((response) => setAvailable(response.data.items))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            extractApiError(requestError, "No se pudo cargar el directorio."),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingAvailable(false);
      });
    return () => controller.abort();
  }, []);

  const selectedIds = useMemo(
    () => [...new Set(selection.filter(Boolean))],
    [selection],
  );
  const selectedKey = selectedIds.join(",");

  useEffect(() => {
    const controller = new AbortController();
    if (!selectedKey) {
      setTeachers([]);
      setLoadingSelected(false);
      return () => controller.abort();
    }

    setLoadingSelected(true);
    setError(null);
    Promise.all(
      selectedKey
        .split(",")
        .map(async (id) => (await getTeacherById(id, controller.signal)).data),
    )
      .then((results) => setTeachers(results))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(
            extractApiError(requestError, "No se pudieron cargar los perfiles."),
          );
          setTeachers([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingSelected(false);
      });

    return () => controller.abort();
  }, [selectedKey]);

  const updateSelection = (index: number, id: string) => {
    const next = [...selection];
    while (next.length <= index) next.push("");
    if (id && next.some((current, position) => position !== index && current === id)) {
      return;
    }
    next[index] = id;
    setSelection(next);
    const ids = [...new Set(next.filter(Boolean))];
    lastWrittenIds.current = ids.join(",");
    router.replace(
      ids.length ? `/compare?ids=${ids.join(",")}` : "/compare",
      { scroll: false },
    );
  };

  const addSlot = () => {
    if (slotCount >= MAX_COMPARE) return;
    setSlotCount((count) => count + 1);
    setSelection((current) => [...current, ""]);
  };

  const comparisonRows = [
    { label: "Especialidad", value: (teacher: Docente) => teacher.carrera },
    { label: "Nivel", value: (teacher: Docente) => teacher.nivel },
    {
      label: "Calificación promedio",
      value: (teacher: Docente) => (
        <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
          <Star
            className="h-4 w-4 fill-amber-400 text-amber-400"
            aria-hidden="true"
          />
          {teacher.totalReviews ? teacher.ratingPromedio.toFixed(1) : "Sin reseñas"}
        </span>
      ),
    },
    { label: "Reseñas", value: (teacher: Docente) => teacher.totalReviews },
    {
      label: "Recomendaciones positivas",
      value: (teacher: Docente) => teacher.positivosTotal,
    },
    {
      label: "Puntualidad reportada",
      value: (teacher: Docente) => teacher.etiquetas.puntual,
    },
    {
      label: "Motivación reportada",
      value: (teacher: Docente) => teacher.etiquetas.motivador,
    },
    {
      label: "Exigencia reportada",
      value: (teacher: Docente) => teacher.etiquetas.estricto,
    },
    {
      label: "Universidades",
      value: (teacher: Docente) => teacher.universidades.join(", ") || "Sin datos",
    },
    {
      label: "Cursos",
      value: (teacher: Docente) => teacher.cursos.join(", ") || "Sin datos",
    },
    {
      label: "Perfiles públicos",
      value: (teacher: Docente) =>
        (teacher.enlaces ?? []).length ? (
          <div className="flex flex-col gap-2">
            {(teacher.enlaces ?? []).map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {getTeacherLinkLabel(url)}
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        ) : (
          "Sin enlaces públicos"
        ),
    },
  ];

  const slotIndexes = Array.from({ length: slotCount }, (_, index) => index);

  return (
    <AppShell
      title="Compara docentes"
      subtitle="Contrasta experiencia, cursos y opiniones de la comunidad antes de elegir."
    >
      <section className="mb-6 overflow-hidden rounded-[1.75rem] border border-indigo-100 bg-gradient-to-br from-indigo-50 via-surface to-violet-50 p-5 dark:border-indigo-900 dark:from-indigo-950/50 dark:via-surface dark:to-violet-950/30 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-surface/80 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:text-indigo-300">
              <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
              Comparación lado a lado
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              Una decisión más clara empieza con contexto.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Compara entre dos y cuatro perfiles. Las calificaciones y
              características provienen de las reseñas publicadas; los perfiles
              sin opiniones se muestran como nuevos, no como una puntuación cero.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface/80 px-4 py-3 text-sm shadow-sm">
            <p className="font-semibold">{selectedIds.length} de {MAX_COMPARE} seleccionados</p>
            <p className="mt-1 text-xs text-muted">
              Se necesitan al menos 2 para comparar.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-label="Selecciona docentes para comparar"
        className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {slotIndexes.map((index) => (
          <label
            key={index}
            className="rounded-2xl border border-border bg-surface p-4 shadow-xs"
          >
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted">
              Perfil {index + 1}
            </span>
            <select
              aria-label={`Docente ${index + 1} para comparar`}
              value={selection[index] ?? ""}
              onChange={(event) => updateSelection(index, event.target.value)}
              disabled={loadingAvailable}
              className="w-full min-w-0 rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="">
                {loadingAvailable ? "Cargando docentes..." : "Selecciona un docente"}
              </option>
              {available.map((teacher) => (
                <option
                  key={teacher._id}
                  value={teacher._id}
                  disabled={
                    selection.some(
                      (selected, position) =>
                        position !== index && selected === teacher._id,
                    )
                  }
                >
                  {teacher.nombre} · {teacher.carrera}
                </option>
              ))}
            </select>
          </label>
        ))}
        {slotCount < MAX_COMPARE && (
          <button
            type="button"
            onClick={addSlot}
            className="flex min-h-24 items-center justify-center gap-2 rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/60 px-4 py-4 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-300 dark:hover:bg-indigo-950/60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Añadir otro perfil
          </button>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {loadingSelected ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {selectedIds.map((id) => (
            <Skeleton key={id} className="h-56 w-full" />
          ))}
        </div>
      ) : teachers.length === 0 ? (
        <EmptyState
          icon={GitCompareArrows}
          title="Elige docentes para empezar"
          description="Selecciona al menos dos perfiles. También puedes iniciar aquí desde una tarjeta o desde el ranking."
        />
      ) : (
        <section aria-label="Resultado de la comparación" className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {teachers.map((teacher) => (
              <article
                key={teacher._id}
                className="group rounded-2xl border border-border bg-surface p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md motion-reduce:transform-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <TeacherAvatar
                    name={teacher.nombre}
                    src={teacher.foto}
                    size="lg"
                  />
                  <button
                    type="button"
                    onClick={() => updateSelection(selection.indexOf(teacher._id), "")}
                    aria-label={`Quitar a ${teacher.nombre} de la comparación`}
                    className="rounded-lg p-2 text-muted transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <h3 className="mt-4 text-base font-bold leading-snug">
                  {teacher.nombre}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {teacher.carrera} · {teacher.nivel}
                </p>
                <p className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                  <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                  {teacher.totalReviews
                    ? `${teacher.ratingPromedio.toFixed(1)} / 5`
                    : "Nuevo"}
                  <span className="text-xs font-medium">
                    · {teacher.totalReviews} reseñas
                  </span>
                </p>
              </article>
            ))}
          </div>

          {teachers.length < 2 ? (
            <div className="rounded-2xl border border-dashed border-border bg-surface p-6 text-center">
              <p className="font-semibold">Agrega otro docente para ver las diferencias</p>
              <p className="mt-1 text-sm text-muted">
                Puedes seleccionar hasta {MAX_COMPARE} perfiles en una sola comparación.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-xs">
              <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-surface-muted">
                  <tr className="border-b border-border">
                    <th
                      scope="col"
                      className="sticky left-0 z-20 min-w-40 bg-surface-muted px-4 py-3 text-xs font-semibold text-muted"
                    >
                      Característica
                    </th>
                    {teachers.map((teacher) => (
                      <th
                        scope="col"
                        key={teacher._id}
                        className="min-w-52 px-4 py-3 font-semibold"
                      >
                        {teacher.nombre}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {comparisonRows.map((row) => (
                    <tr key={row.label} className="transition-colors hover:bg-surface-muted/40">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-surface px-4 py-3 text-xs font-medium text-muted"
                      >
                        {row.label}
                      </th>
                      {teachers.map((teacher) => (
                        <td key={teacher._id} className="px-4 py-3 align-top">
                          {row.value(teacher)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </AppShell>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-6">
          <Skeleton className="mx-auto h-80 w-full max-w-5xl" />
        </div>
      }
    >
      <ComparePageContent />
    </Suspense>
  );
}
