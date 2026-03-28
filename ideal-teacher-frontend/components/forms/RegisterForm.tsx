"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@/utils/validators";
import { registerRequest } from "@/services/auth.service";

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setServerError(null);
    try {
      await registerRequest(data);
      alert("Cuenta creada");
    } catch (error: any) {
      setServerError(error.response?.data?.message || "Error al crear la cuenta.");
      console.error("Error register", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full max-w-sm">
      <div className="flex flex-col gap-1">
        <input 
          {...register("full_name")} 
          placeholder="Nombre completo" 
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
        />
        {errors.full_name && <p className="text-red-500 text-sm">{errors.full_name.message}</p>}
      </div>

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

      <div className="flex flex-col gap-1">
        <input 
          type="password" 
          {...register("confirmPassword")} 
          placeholder="Confirmar contraseña" 
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
        />
        {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword.message}</p>}
      </div>

      {serverError && <p className="text-red-500 text-sm text-center">{serverError}</p>}

      <button 
        type="submit" 
        disabled={isLoading}
        className="w-full px-6 py-2 bg-black text-white rounded-xl hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
      >
        {isLoading ? "Cargando..." : "Registrarse"}
      </button>
    </form>
  );
}