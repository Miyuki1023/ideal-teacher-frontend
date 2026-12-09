"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { StarRating } from "@/components/ui/StarRating";
import { extractApiError } from "@/config/axios";
import { createReview, updateReview } from "@/services/review.service";
import { useToastStore } from "@/store/toast.store";
import type { ReviewItem } from "@/types/api";
import { reviewSchema } from "@/utils/validators";

type ReviewFormValues = z.infer<typeof reviewSchema>;

interface ReviewFormModalProps {
  open: boolean;
  onClose: () => void;
  docenteId: string;
  docenteNombre: string;
  cursos?: string[];
  existingReview?: ReviewItem | null;
  onSaved: () => void | Promise<void>;
}

export function ReviewFormModal({
  open,
  onClose,
  docenteId,
  docenteNombre,
  cursos = [],
  existingReview,
  onSaved,
}: ReviewFormModalProps) {
  const pushToast = useToastStore((s) => s.push);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 5,
      curso: "",
      comentario: "",
      recomendado: true,
      puntual: true,
      estricto: false,
      motivador: true,
    },
  });

  const rating = watch("rating");
  const recomendado = watch("recomendado");

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (existingReview) {
      reset({
        rating: existingReview.rating,
        curso: existingReview.curso ?? "",
        comentario: existingReview.comentario,
        recomendado: existingReview.positivo === 1,
        puntual: existingReview.etiquetas.puntual,
        estricto: existingReview.etiquetas.estricto,
        motivador: existingReview.etiquetas.motivador,
      });
    } else {
      reset({
        rating: 5,
        curso: cursos[0] ?? "",
        comentario: "",
        recomendado: true,
        puntual: false,
        estricto: false,
        motivador: false,
      });
    }
  }, [open, existingReview, cursos, reset]);

  const onSubmit = async (values: ReviewFormValues) => {
    setServerError(null);
    const payload = {
      rating: values.rating,
      curso: values.curso?.trim() || undefined,
      comentario: values.comentario.trim(),
      recomendado: values.recomendado,
      etiquetas: {
        puntual: values.puntual,
        estricto: values.estricto,
        motivador: values.motivador,
      },
    };

    try {
      if (existingReview) {
        await updateReview(existingReview._id, payload);
      } else {
        await createReview({ docenteId, ...payload });
      }
      pushToast({
        variant: "success",
        title: existingReview ? "Reseña actualizada" : "Reseña publicada",
        description: "Las métricas del docente se actualizaron.",
      });
      await onSaved();
      onClose();
    } catch (error) {
      setServerError(extractApiError(error, "No se pudo guardar tu reseña."));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={existingReview ? "Editar mi reseña" : `Evaluar a ${docenteNombre}`}
      description="Comparte una evaluación constructiva basada en tu experiencia en clase."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <span className="block text-sm font-medium mb-1.5">
            Calificación general *
          </span>
          <div className="flex items-center gap-3">
            <StarRating
              value={rating}
              size="lg"
              interactive
              onChange={(val) => {
                setValue("rating", val, { shouldValidate: true });
                setValue("recomendado", val >= 4);
              }}
            />
            <span className="text-sm font-semibold tabular-nums">
              {rating} / 5
            </span>
          </div>
          {errors.rating && (
            <p className="text-xs text-rose-500 mt-1">{errors.rating.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="review-curso" className="block text-sm font-medium mb-1">
            Curso llevado (opcional)
          </label>
          <input
            id="review-curso"
            list="teacher-cursos-datalist"
            {...register("curso")}
            placeholder="Ej. Arquitectura de Software"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {cursos.length > 0 && (
            <datalist id="teacher-cursos-datalist">
              {cursos.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          )}
        </div>

        <div>
          <span className="block text-sm font-medium mb-2">
            ¿Cómo describirías al docente?
          </span>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["puntual", "Puntual"],
                ["motivador", "Motivador"],
                ["estricto", "Estricto"],
              ] as const
            ).map(([field, label]) => {
              const checked = watch(field);
              return (
                <label
                  key={field}
                  className={`cursor-pointer inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    checked
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                      : "border-border text-muted hover:bg-surface-muted"
                  }`}
                >
                  <input
                    type="checkbox"
                    {...register(field)}
                    className="sr-only"
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5">
          <span className="text-sm font-medium">
            ¿Recomendarías cursar con este docente?
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={recomendado}
            onClick={() => setValue("recomendado", !recomendado)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
              recomendado
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {recomendado ? "Sí, recomendado" : "No recomendado"}
          </button>
        </div>

        <div>
          <label htmlFor="review-comentario" className="block text-sm font-medium mb-1">
            Tu reseña *
          </label>
          <textarea
            id="review-comentario"
            rows={4}
            {...register("comentario")}
            placeholder="Describe su claridad al explicar, evaluaciones, retroalimentación..."
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.comentario && (
            <p className="text-xs text-rose-500 mt-1">
              {errors.comentario.message}
            </p>
          )}
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
          >
            {serverError}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-surface-muted"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSubmitting
              ? "Publicando..."
              : existingReview
                ? "Actualizar reseña"
                : "Publicar reseña"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
