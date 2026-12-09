import ForgotPasswordForm from "@/components/forms/ForgotPasswordForm";
import { AuthLayout } from "@/components/layout/AuthLayout";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Recuperar contraseña"
      subtitle="Sigue los pasos para verificar tu identidad y establecer una nueva clave."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
