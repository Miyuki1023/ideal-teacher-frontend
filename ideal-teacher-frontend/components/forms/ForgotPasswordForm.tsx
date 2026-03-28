"use client";

import { useState } from "react";
import {
  forgotPasswordRequest,
  verifyCodeRequest,
  resetPasswordRequest,
} from "@/services/auth.service";

export default function ForgotPasswordForm() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");

  const sendEmail = async () => {
    await forgotPasswordRequest(email);
    setStep(2);
  };

  const verifyCode = async () => {
    await verifyCodeRequest({ email, code });
    setStep(3);
  };

  const resetPassword = async () => {
    await resetPasswordRequest({ email, newPassword: password });
    alert("Contraseña actualizada");
  };

  return (
    <div className="space-y-4 w-full max-w-sm">
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <input 
            placeholder="Email" 
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            onChange={(e) => setEmail(e.target.value)} 
          />
          <button 
            className="w-full px-6 py-2 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors"
            onClick={sendEmail}
          >
            Enviar código
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <input 
            placeholder="Código" 
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            onChange={(e) => setCode(e.target.value)} 
          />
          <button 
            className="w-full px-6 py-2 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors"
            onClick={verifyCode}
          >
            Verificar
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4">
          <input
            type="password"
            placeholder="Nueva contraseña"
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button 
            className="w-full px-6 py-2 bg-black text-white rounded-xl hover:bg-gray-800 transition-colors"
            onClick={resetPassword}
          >
            Cambiar contraseña
          </button>
        </div>
      )}
    </div>
  );
}