"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "@/utils/validators";
import { loginRequest } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const { setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const res = await loginRequest(data);
      setUser(res.data.user);
    } catch (error: any) {
      setServerError(error.response?.data?.message || "Credenciales inválidas o error de conexión.");
      console.error("Error login", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full max-w-sm">
      <div className="flex flex-col gap-1">
        <input 
          {...register("email")} 
          placeholder="Email" 
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
        />
        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <input 
          type="password" 
          {...register("password")} 
          placeholder="Contraseña" 
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
        />
        {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
      </div>

      {serverError && <p className="text-red-500 text-sm text-center font-medium">{serverError}</p>}

      <button 
        type="submit" 
        disabled={isLoading}
        className="w-full px-6 py-2 bg-black text-white rounded-xl hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
      >
        {isLoading ? "Cargando..." : "Iniciar sesión"}
      </button>
    </form>
  );
}