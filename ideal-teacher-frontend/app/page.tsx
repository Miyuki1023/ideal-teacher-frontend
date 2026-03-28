"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";

export default function MainPage() {
  const { user } = useAuthStore();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      
      {/* Título */}
      <h1 className="text-4xl font-bold text-center">
        Ideal Teacher 🎓
      </h1>

      <p className="text-gray-500 text-center max-w-md">
        Encuentra los mejores profesores según experiencias reales de estudiantes.
      </p>

      {/* Si NO está logueado */}
      {!user && (
        <div className="flex gap-4">
          <Link
            href="/login"
            className="px-6 py-2 bg-black text-white rounded-xl"
          >
            Iniciar sesión
          </Link>

          <Link
            href="/register"
            className="px-6 py-2 border rounded-xl"
          >
            Registrarse
          </Link>
        </div>
      )}

      {/* Si está logueado */}
      {user && (
        <div className="flex gap-4">
          <Link
            href="/home"
            className="px-6 py-2 bg-green-600 text-white rounded-xl"
          >
            Ir al inicio
          </Link>

          <Link
            href="/teachers"
            className="px-6 py-2 border rounded-xl"
          >
            Explorar profesores
          </Link>
        </div>
      )}

    </main>
  );
}