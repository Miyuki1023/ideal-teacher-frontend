"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GitCompareArrows, Star } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { TeacherAvatar } from "@/components/ui/TeacherAvatar";
import { extractApiError } from "@/config/axios";
import { getTeacherById, searchTeachers } from "@/services/teacher.service";
import type { Docente } from "@/types/api";

function ComparePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idParam = searchParams.get("ids") ?? "";
  const [selection, setSelection] = useState<[string, string]>(["", ""]);
  const [available, setAvailable] = useState<Docente[]>([]);
  const [teachers, setTeachers] = useState<Docente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ids = idParam.split(",").filter(Boolean).slice(0, 2);
    setSelection([ids[0] ?? "", ids[1] ?? ""]);
  }, [idParam]);

  useEffect(() => {
    searchTeachers({ limit: 50, sort: "rating" })
      .then((response) => setAvailable(response.data.items))
      .catch((requestError) =>
        setError(
          extractApiError(requestError, "No se pudo cargar el directorio."),
        ),
      );
  }, []);

  const selectionKey = selection.filter(Boolean).join(",");

  const loadSelected = useCallback(async () => {
    setLoading(true);
    const selectedIds = selectionKey ? selectionKey.split(",") : [];
    if (!selectedIds.length) {
      setTeachers([]);
      setLoading(false);
      return;
    }
    setError(null);

    try {
      const results = await Promise.all(
        selectedIds.map(async (id) => (await getTeacherById(id)).data),
      );
      setTeachers(results);
    } catch (requestError) {
      setError(
        extractApiError(requestError, "No se pudieron cargar los perfiles."),
      );
      setTeachers([]);
    } finally {
      setLoading(false);
    }
  }, [selectionKey]);

  useEffect(() => {
    void loadSelected();
  }, [loadSelected]);

  const updateSelection = (index: 0 | 1, id: string) => {
    const next: [string, string] = [...selection];
    next[index] = id;
    if (id && next[1 - index] === id) {
      next[1 - index] = "";
    }
    setSelection(next);
    const ids = next.filter(Boolean);
    router.replace(
      ids.length ? `/compare?ids=${ids.join(",")}` : "/compare",
      { scroll: false },
    );
  };

  const comparisonRows = [
    {
      label: "Calificación promedio",
      value: (teacher: Docente) => (
        <span className="inline-flex items-center gap-1 font-semibold">
          <Star
            className="h-4 w-4 fill-amber-400 text-amber-400"
            aria-hidden="true"
          />
          {teacher.totalReviews ? teacher.ratingPromedio.toFixed(1) : "Nuevo"}
        </span>
      ),
    },
    { label: "Reseñas", value: (teacher: Docente) => teacher.totalReviews },
    { label: "Puntualidad", value: (teacher: Docente) => teacher.etiquetas.puntual },
    { label: "Motivación", value: (teacher: Docente) => teacher.etiquetas.motivador },
    { label: "Exigencia", value: (teacher: Docente) => teacher.etiquetas.estricto },
    {
      label: "Recomendaciones positivas",
      value: (teacher: Docente) => teacher.positivosTotal,
    },
    {
      label: "Universidades",
      value: (teacher: Docente) => teacher.universidades.join(", ") || "Sin datos",
    },
    {
      label: "Cursos",
      value: (teacher: Docente) => teacher.cursos.join(", ") || "Sin datos",
    },
  ];

  return (
    <AppShell
      title="Comparar docentes"
      subtitle="Revisa lado a lado las calificaciones, cursos y características más valoradas."
    >
      <section className="mb-6 grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-4 shadow-xs md:grid-cols-2">
        {[0, 1].map((index) => (
          <label key={index} className="block">
            <span className="mb-1.5 block text-sm font-medium">
              {index === 0 ? "Primer docente" : "Segundo docente"}
            </span>
            <select
              aria-label={index === 0 ? "Primer docente" : "Segundo docente"}
              value={selection[index]}
              onChange={(event) =>
                updateSelection(index as 0 | 1, event.target.value)
              }
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
            >
              <option value="">Selecciona un docente</option>
              {available.map((teacher) => (
                <option
                  key={teacher._id}
                  value={teacher._id}
                  disabled={selection[1 - index] === teacher._id}
                >
                  {teacher.nombre} · {teacher.carrera}
                </option>
              ))}
            </select>
          </label>
        ))}
      </section>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : teachers.length === 0 ? (
        <EmptyState
          icon={GitCompareArrows}
          title="Elige docentes para empezar"
          description="Selecciona uno o dos perfiles. Puedes iniciar la comparación desde el ranking."
        />
      ) : (
        <section aria-label="Tabla comparativa" className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {teachers.map((teacher) => (
              <article
                key={teacher._id}
                className="rounded-2xl border border-border bg-surface p-5 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <TeacherAvatar
                    name={teacher.nombre}
                    src={teacher.foto}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold">
                      {teacher.nombre}
                    </h2>
                    <p className="truncate text-sm text-muted">
                      {teacher.carrera} · {teacher.nivel}
                    </p>
                  </div>
                </div>
                {teacher.biografia && (
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {teacher.biografia}
                  </p>
                )}
              </article>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-xs">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/50">
                  <th scope="col" className="px-4 py-3 text-xs font-semibold text-muted">
                    Característica
                  </th>
                  {teachers.map((teacher) => (
                    <th
                      scope="col"
                      key={teacher._id}
                      className="px-4 py-3 font-semibold"
                    >
                      {teacher.nombre}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {comparisonRows.map((row) => (
                  <tr key={row.label}>
                    <th
                      scope="row"
                      className="px-4 py-3 text-xs font-medium text-muted"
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
