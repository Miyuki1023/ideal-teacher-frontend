"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { extractApiError } from "@/config/axios";
import { createTeacher, updateTeacher } from "@/services/teacher.service";
import { useToastStore } from "@/store/toast.store";
import type { Docente } from "@/types/api";
import { teacherSchema } from "@/utils/validators";

type TeacherFormValues = z.infer<typeof teacherSchema>;

interface TeacherFormModalProps {
  open: boolean;
  onClose: () => void;
  teacher?: Docente | null;
  onSaved: (teacher: Docente) => void;
}

export function TeacherFormModal({
  open,
  onClose,
  teacher,
  onSaved,
}: TeacherFormModalProps) {
  const pushToast = useToastStore((s) => s.push);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      nombre: "",
      carrera: "",
      nivel: "Pregrado",
      foto: "",
      universidadesText: "",
      cursosText: "",
      enlacesText: "",
      biografia: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (teacher) {
      reset({
        nombre: teacher.nombre,
        carrera: teacher.carrera,
        nivel: teacher.nivel,
        foto: teacher.foto ?? "",
        universidadesText: teacher.universidades.join(", "),
        cursosText: teacher.cursos.join(", "),
        enlacesText: (teacher.enlaces ?? []).join("\n"),
        biografia: teacher.biografia ?? "",
      });
    } else {
      reset({
        nombre: "",
        carrera: "",
        nivel: "Pregrado",
        foto: "",
        universidadesText: "",
        cursosText: "",
        enlacesText: "",
        biografia: "",
      });
    }
  }, [open, teacher, reset]);

  const onSubmit = async (values: TeacherFormValues) => {
    setServerError(null);
    const parseList = (raw?: string) =>
      (raw ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    const parseLinks = (raw?: string) =>
      (raw ?? "")
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean);

    const payload = {
      nombre: values.nombre.trim(),
      carrera: values.carrera.trim(),
      nivel: values.nivel.trim(),
      foto: values.foto?.trim() || undefined,
      universidades: parseList(values.universidadesText),
      cursos: parseList(values.cursosText),
      enlaces: parseLinks(values.enlacesText),
      biografia: values.biografia?.trim() || undefined,
    };

    try {
      const res = teacher
        ? await updateTeacher(teacher._id, payload)
        : await createTeacher(payload);

      pushToast({
        variant: "success",
        title: teacher ? "Docente actualizado" : "Docente registrado",
        description: `${res.data.nombre} se guardó correctamente.`,
      });
      onSaved(res.data);
      onClose();
    } catch (error) {
      setServerError(extractApiError(error, "No se pudo guardar el docente."));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={teacher ? "Editar docente" : "Registrar nuevo docente"}
      description="Completa la información académica verificable del profesor."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="teacher-nombre" className="block text-sm font-medium mb-1">
              Nombre completo *
            </label>
            <input
              id="teacher-nombre"
              {...register("nombre")}
              placeholder="Ej. Dra. Elena Mendoza Ríos"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {errors.nombre && (
              <p className="text-xs text-rose-500 mt-1">{errors.nombre.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="teacher-carrera" className="block text-sm font-medium mb-1">
              Carrera / Especialidad *
            </label>
            <input
              id="teacher-carrera"
              {...register("carrera")}
              placeholder="Ej. Ingeniería de Software"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {errors.carrera && (
              <p className="text-xs text-rose-500 mt-1">{errors.carrera.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="teacher-nivel" className="block text-sm font-medium mb-1">
              Nivel académico *
            </label>
            <select
              id="teacher-nivel"
              {...register("nivel")}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="Pregrado">Pregrado</option>
              <option value="Posgrado">Posgrado</option>
              <option value="Técnico">Técnico</option>
              <option value="Secundaria">Secundaria</option>
            </select>
            {errors.nivel && (
              <p className="text-xs text-rose-500 mt-1">{errors.nivel.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="teacher-universidades" className="block text-sm font-medium mb-1">
              Universidades / Instituciones (separadas por coma)
            </label>
            <input
              id="teacher-universidades"
              {...register("universidadesText")}
              placeholder="Ej. UTEC, PUCP, UNMSM"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="teacher-cursos" className="block text-sm font-medium mb-1">
              Cursos que dicta (separados por coma)
            </label>
            <input
              id="teacher-cursos"
              {...register("cursosText")}
              placeholder="Ej. Arquitectura de Software, Bases de Datos"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="teacher-foto" className="block text-sm font-medium mb-1">
              URL de fotografía (WebP o AVIF recomendado)
            </label>
            <input
              id="teacher-foto"
              {...register("foto")}
              placeholder="https://..."
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {errors.foto && (
              <p className="text-xs text-rose-500 mt-1">{errors.foto.message}</p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="teacher-links" className="block text-sm font-medium mb-1">
              LinkedIn, web y redes públicas
            </label>
            <textarea
              id="teacher-links"
              rows={3}
              {...register("enlacesText")}
              placeholder={"Un enlace por línea\nhttps://www.linkedin.com/in/..."}
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <p className="mt-1 text-xs text-muted">
              Añade solo perfiles públicos que correspondan al docente. Máximo 12.
            </p>
            {errors.enlacesText && (
              <p className="mt-1 text-xs text-rose-500">
                {errors.enlacesText.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="teacher-bio" className="block text-sm font-medium mb-1">
              Biografía o resumen docente
            </label>
            <textarea
              id="teacher-bio"
              rows={3}
              {...register("biografia")}
              placeholder="Trayectoria académica, enfoque metodológico..."
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
            {errors.biografia && (
              <p className="text-xs text-rose-500 mt-1">
                {errors.biografia.message}
              </p>
            )}
          </div>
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
            className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-surface-muted transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {isSubmitting
              ? "Guardando..."
              : teacher
                ? "Guardar cambios"
                : "Crear docente"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
