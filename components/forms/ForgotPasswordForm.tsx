"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { extractApiError } from "@/config/axios";
import {
  forgotPasswordRequest,
  resetPasswordRequest,
  verifyCodeRequest,
} from "@/services/auth.service";
import { useToastStore } from "@/store/toast.store";
import {
  forgotEmailSchema,
  resetPasswordSchema,
  verifyCodeSchema,
} from "@/utils/validators";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const pushToast = useToastStore((s) => s.push);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = forgotEmailSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Correo inválido");
      return;
    }

    setLoading(true);
    try {
      const res = await forgotPasswordRequest(parsed.data.email);
      setEmail(parsed.data.email);
      setInfoMessage(res.data.message);
      setStep(2);
    } catch (err) {
      setError(extractApiError(err, "No se pudo enviar el código."));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = verifyCodeSchema.safeParse({ code });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Código inválido");
      return;
    }

    setLoading(true);
    try {
      await verifyCodeRequest({ email, code: parsed.data.code });
      setCode(parsed.data.code);
      setStep(3);
    } catch (err) {
      setError(extractApiError(err, "Código inválido o expirado."));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = resetPasswordSchema.safeParse({
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Contraseña inválida");
      return;
    }

    setLoading(true);
    try {
      await resetPasswordRequest({
        email,
        code,
        newPassword: parsed.data.newPassword,
      });
      pushToast({
        variant: "success",
        title: "Contraseña actualizada",
        description: "Ya puedes iniciar sesión con tu nueva clave.",
      });
      router.push("/login");
    } catch (err) {
      setError(extractApiError(err, "No se pudo restablecer la contraseña."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Step indicator */}
      <ol className="flex items-center justify-between text-xs font-medium text-muted pb-2 border-b border-border">
        {[
          { num: 1, label: "Correo" },
          { num: 2, label: "Código" },
          { num: 3, label: "Nueva clave" },
        ].map((item) => {
          const done = step > item.num;
          const active = step === item.num;
          return (
            <li
              key={item.num}
              className={`flex items-center gap-1.5 ${
                active
                  ? "text-indigo-600 dark:text-indigo-400 font-semibold"
                  : done
                    ? "text-emerald-600 dark:text-emerald-400"
                    : ""
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <span className="h-5 w-5 rounded-full border border-current flex items-center justify-center text-[11px]">
                  {item.num}
                </span>
              )}
              <span>{item.label}</span>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <form onSubmit={handleSendCode} className="space-y-4" noValidate>
          <div>
            <label htmlFor="fp-email" className="block text-sm font-medium mb-1.5">
              Correo electrónico registrado
            </label>
            <input
              id="fp-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.edu"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-500 font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {loading ? "Enviando código..." : "Enviar código de verificación"}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerifyCode} className="space-y-4" noValidate>
          {infoMessage && (
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900 p-3 text-xs text-indigo-800 dark:text-indigo-200">
              {infoMessage}
            </div>
          )}

          <div>
            <label htmlFor="fp-code" className="block text-sm font-medium mb-1.5">
              Código de 6 dígitos
            </label>
            <input
              id="fp-code"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-center text-lg font-mono tracking-[0.4em] focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-500 font-medium">
              {error}
            </p>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep(1);
              }}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-surface-muted"
            >
              Cambiar correo
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {loading ? "Verificando..." : "Verificar código"}
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
          <div>
            <label htmlFor="fp-pass" className="block text-sm font-medium mb-1.5">
              Nueva contraseña
            </label>
            <input
              id="fp-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="fp-confirm" className="block text-sm font-medium mb-1.5">
              Confirmar nueva contraseña
            </label>
            <input
              id="fp-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la contraseña"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-500 font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {loading ? "Actualizando..." : "Guardar nueva contraseña"}
          </button>
        </form>
      )}

      <p className="text-center text-xs text-muted pt-1">
        <Link
          href="/login"
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}
