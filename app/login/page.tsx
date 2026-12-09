import LoginForm from "@/components/forms/LoginForm";
import { AuthLayout } from "@/components/layout/AuthLayout";

export default function LoginPage() {
  return (
    <AuthLayout
      title="Bienvenido de vuelta"
      subtitle="Inicia sesión para acceder a tu panel académico, favoritos y reseñas."
    >
      <LoginForm />
    </AuthLayout>
  );
}
