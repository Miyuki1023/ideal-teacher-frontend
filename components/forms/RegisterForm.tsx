"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { z } from "zod";
import { extractApiError } from "@/config/axios";
import { registerRequest } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { useToastStore } from "@/store/toast.store";
import { registerSchema } from "@/utils/validators";

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const pushToast = useToastStore((s) => s.push);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setServerError(null);
    try {
      const res = await registerRequest({
        nombre: data.nombre.trim(),
        email: data.email.trim(),
        password: data.password,
        carrera: data.carrera?.trim() || undefined,
        universidad: data.universidad?.trim() || undefined,
      });
      if (res.data.confirmationRequired || !res.data.access_token) {
        pushToast({
          variant: "success",
          title: "Confirma tu correo",
          description:
            res.data.message ??
            "Revisa tu correo y confirma la dirección antes de iniciar sesión.",
        });
        router.push("/login");
        return;
      }
      setAuth(res.data.user, res.data.access_token);
      pushToast({
        variant: "success",
        title: "Cuenta creada con éxito",
        description: "Ya puedes explorar y evaluar docentes.",
      });
      router.push("/home");
    } catch (error) {
      setServerError(extractApiError(error, "No se pudo crear la cuenta."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div>
        <label htmlFor="reg-nombre" className="block text-sm font-medium mb-1">
          Nombre completo *
        </label>
        <input
          id="reg-nombre"
          autoComplete="name"
          {...register("nombre")}
          placeholder="Ej. María Fernanda López"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
        />
        {errors.nombre && (
          <p className="text-xs text-rose-500 mt-1">{errors.nombre.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-email" className="block text-sm font-medium mb-1">
          Correo electrónico *
        </label>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          {...register("email")}
          placeholder="tu@correo.edu"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
        />
        {errors.email && (
          <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="reg-carrera" className="block text-sm font-medium mb-1">
            Carrera (opcional)
          </label>
          <input
            id="reg-carrera"
            {...register("carrera")}
            placeholder="Ej. Ing. de Software"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="reg-uni" className="block text-sm font-medium mb-1">
            Universidad (opcional)
          </label>
          <input
            id="reg-uni"
            {...register("universidad")}
            placeholder="Ej. UTEC"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="reg-password" className="block text-sm font-medium mb-1">
          Contraseña *
        </label>
        <div className="relative">
          <input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            {...register("password")}
            placeholder="Mínimo 6 caracteres"
            className="w-full rounded-xl border border-border bg-background pl-3.5 pr-10 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-confirm" className="block text-sm font-medium mb-1">
          Confirmar contraseña *
        </label>
        <input
          id="reg-confirm"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          {...register("confirmPassword")}
          placeholder="Repite tu contraseña"
          className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
        />
        {errors.confirmPassword && (
          <p className="text-xs text-rose-500 mt-1">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
        >
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
      >
        {isSubmitting && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {isSubmitting ? "Creando cuenta..." : "Crear cuenta"}
      </button>

      <p className="text-center text-xs text-muted pt-2">
        ¿Ya tienes una cuenta?{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
